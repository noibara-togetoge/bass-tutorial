import type { PitchReading } from '../types/bass';
import {
  findNearestOpenBassString,
  frequencyToMidiFloat,
  getCentsOffset,
  midiToNoteName,
} from '../utils/music';
import { ensureAudioReady } from './AudioManager';

/**
 * ベース低音（35Hz〜350Hz）に特化したリアルタイムマイク音程検出器（YINアルゴリズム）
 * 4096サンプルのバッファを使うことで、4弦開放E1(41.2Hz)も安定して捉えます。
 */
export class BassPitchDetector {
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private sampleRate = 48000;
  private active = false;

  public async start(): Promise<void> {
    if (this.active) return;
    const ctx = await ensureAudioReady();
    this.sampleRate = ctx.sampleRate;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });

    const source = ctx.createMediaStreamSource(stream);

    // ベース帯域に集中するためのローパスフィルター（余計な高音ノイズを除去）
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, ctx.currentTime);
    lp.Q.setValueAtTime(0.7, ctx.currentTime);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    analyser.smoothingTimeConstant = 0.0;

    source.connect(lp);
    lp.connect(analyser);

    this.stream = stream;
    this.source = source;
    this.filter = lp;
    this.analyser = analyser;
    this.buffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
    this.active = true;
  }

  public stop(): void {
    this.active = false;
    if (this.source) {
      try {
        this.source.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.filter) {
      try {
        this.filter.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
    }
    this.stream = null;
    this.source = null;
    this.filter = null;
    this.analyser = null;
    this.buffer = null;
  }

  public isActive(): boolean {
    return this.active;
  }

  public read(rmsThreshold = 0.015): PitchReading {
    if (!this.active || !this.analyser || !this.buffer) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms: 0,
        clarity: 0,
        matchedString: null,
      };
    }

    this.analyser.getFloatTimeDomainData(this.buffer);

    // RMS（音量レベル）計算
    let sumSq = 0;
    for (let i = 0; i < this.buffer.length; i++) {
      const v = this.buffer[i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / this.buffer.length);

    if (rms < rmsThreshold) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms,
        clarity: 0,
        matchedString: null,
      };
    }

    const result = this.detectYin(this.buffer, this.sampleRate);
    if (!result || result.frequency < 34 || result.frequency > 380) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms,
        clarity: 0,
        matchedString: null,
      };
    }

    const midiFloat = frequencyToMidiFloat(result.frequency);
    const nearestMidi = Math.round(midiFloat);
    const cents = getCentsOffset(result.frequency, nearestMidi);
    const noteName = midiToNoteName(nearestMidi);
    const nearestString = findNearestOpenBassString(result.frequency);

    return {
      frequency: result.frequency,
      midi: nearestMidi,
      noteName,
      cents,
      rms,
      clarity: result.clarity,
      matchedString: nearestString.string,
    };
  }

  /**
   * YINピッチ検出（低音域 35Hz〜350Hz に最適化）
   */
  private detectYin(
    buf: Float32Array,
    sampleRate: number
  ): { frequency: number; clarity: number } | null {
    const minFreq = 35;
    const maxFreq = 350;
    const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2) - 1);
    const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
    const windowSize = Math.floor(buf.length / 2);

    const yinBuffer = new Float32Array(maxTau + 1);

    // ステップ1: 差分関数
    for (let tau = minTau; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < windowSize; i++) {
        const diff = buf[i] - buf[i + tau];
        sum += diff * diff;
      }
      yinBuffer[tau] = sum;
    }

    // ステップ2: 累積平均正規化差分 (CMNDF)
    yinBuffer[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau <= maxTau; tau++) {
      runningSum += yinBuffer[tau];
      if (tau < minTau) {
        yinBuffer[tau] = 1;
      } else {
        yinBuffer[tau] = runningSum > 0 ? (yinBuffer[tau] * tau) / runningSum : 1;
      }
    }

    // ステップ3: 閾値以下の最初の谷を探す
    const threshold = 0.18;
    let tauEstimate = -1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (yinBuffer[tau] < threshold) {
        while (tau + 1 <= maxTau && yinBuffer[tau + 1] < yinBuffer[tau]) {
          tau++;
        }
        tauEstimate = tau;
        break;
      }
    }

    // 閾値未満がなければ最も深い谷（ただし最低限の明瞭度あり）を採用
    if (tauEstimate === -1) {
      let minVal = 1;
      for (let tau = minTau; tau <= maxTau; tau++) {
        if (yinBuffer[tau] < minVal) {
          minVal = yinBuffer[tau];
          tauEstimate = tau;
        }
      }
      if (minVal > 0.32) return null;
    }

    // ステップ4: 放物線補間で高精度化
    let betterTau = tauEstimate;
    if (tauEstimate > minTau && tauEstimate < maxTau) {
      const s0 = yinBuffer[tauEstimate - 1];
      const s1 = yinBuffer[tauEstimate];
      const s2 = yinBuffer[tauEstimate + 1];
      const denom = 2 * (2 * s1 - s2 - s0);
      if (Math.abs(denom) > 1e-6) {
        betterTau = tauEstimate + (s2 - s0) / denom;
      }
    }

    const frequency = sampleRate / betterTau;
    const clarity = Math.max(0, Math.min(1, 1 - yinBuffer[tauEstimate]));
    return { frequency, clarity };
  }
}

export const sharedPitchDetector = new BassPitchDetector();
