import type { PitchReading } from '../types/bass';
import {
  findNearestOpenBassString,
  frequencyToMidiFloat,
  getCentsOffset,
  midiToNoteName,
} from '../utils/music';
import { ensureAudioReady } from './AudioManager';

/**
 * スマホ・PCマイク両対応のベース専用リアルタイム音程検出器（YINアルゴリズム）
 * - 4096サンプルで4弦開放E1 (41.2Hz) の基本波を捉えつつ、
 * - ローパスを680Hzに設定してスマホ内蔵マイクで強く出る2〜3倍音も取りこぼさない設計
 */
export class BassPitchDetector {
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private hpFilter: BiquadFilterNode | null = null;
  private lpFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private sampleRate = 48000;
  private active = false;
  private prevRms = 0;

  public async start(): Promise<void> {
    if (this.active) return;
    const ctx = await ensureAudioReady();
    this.sampleRate = ctx.sampleRate;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    } catch {
      // 一部モバイルブラウザで詳細制約が拒否された場合のフォールバック
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }

    const source = ctx.createMediaStreamSource(stream);

    // 超低域DCノイズ・空調風切り音カット
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(32, ctx.currentTime);
    hp.Q.setValueAtTime(0.7, ctx.currentTime);

    // ベース帯域＋スマホマイク用2〜3倍音帯域を通すローパス
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, ctx.currentTime);
    lp.Q.setValueAtTime(0.7, ctx.currentTime);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    analyser.smoothingTimeConstant = 0.0;

    source.connect(hp);
    hp.connect(lp);
    lp.connect(analyser);

    this.stream = stream;
    this.source = source;
    this.hpFilter = hp;
    this.lpFilter = lp;
    this.analyser = analyser;
    this.buffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
    this.prevRms = 0;
    this.active = true;
  }

  public stop(): void {
    this.active = false;
    for (const node of [this.source, this.hpFilter, this.lpFilter]) {
      if (node) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
    }
    this.stream = null;
    this.source = null;
    this.hpFilter = null;
    this.lpFilter = null;
    this.analyser = null;
    this.buffer = null;
    this.prevRms = 0;
  }

  public isActive(): boolean {
    return this.active;
  }

  public read(rmsThreshold = 0.014): PitchReading {
    if (!this.active || !this.analyser || !this.buffer) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms: 0,
        clarity: 0,
        attack: 0,
        matchedString: null,
      };
    }

    this.analyser.getFloatTimeDomainData(this.buffer);

    let sumSq = 0;
    for (let i = 0; i < this.buffer.length; i++) {
      const v = this.buffer[i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / this.buffer.length);
    const attack = Math.max(0, rms - this.prevRms);
    this.prevRms = this.prevRms * 0.65 + rms * 0.35;

    if (rms < rmsThreshold) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms,
        clarity: 0,
        attack,
        matchedString: null,
      };
    }

    const result = this.detectYin(this.buffer, this.sampleRate);
    if (!result || result.frequency < 34 || result.frequency > 460) {
      return {
        frequency: null,
        midi: null,
        noteName: null,
        cents: 0,
        rms,
        clarity: 0,
        attack,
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
      attack,
      matchedString: nearestString.string,
    };
  }

  private detectYin(
    buf: Float32Array,
    sampleRate: number
  ): { frequency: number; clarity: number } | null {
    const minFreq = 35;
    const maxFreq = 440;
    const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2) - 1);
    const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
    const windowSize = Math.floor(buf.length / 2);

    const yinBuffer = new Float32Array(maxTau + 1);

    for (let tau = minTau; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < windowSize; i++) {
        const diff = buf[i] - buf[i + tau];
        sum += diff * diff;
      }
      yinBuffer[tau] = sum;
    }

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

    const threshold = 0.2;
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

    if (tauEstimate === -1) {
      let minVal = 1;
      for (let tau = minTau; tau <= maxTau; tau++) {
        if (yinBuffer[tau] < minVal) {
          minVal = yinBuffer[tau];
          tauEstimate = tau;
        }
      }
      if (minVal > 0.34) return null;
    }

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
