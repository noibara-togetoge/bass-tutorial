import type { ChordBackingStyle, GuitarTone } from '../types/bass';
import { midiToFrequency } from '../utils/music';
import { getAudioContext } from './AudioManager';

let cachedPickBuffer: AudioBuffer | null = null;
const cachedDriveCurves = new Map<number, Float32Array<ArrayBuffer>>();

function getPickNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedPickBuffer && cachedPickBuffer.sampleRate === ctx.sampleRate) {
    return cachedPickBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
  }
  cachedPickBuffer = buffer;
  return buffer;
}

function getDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const key = Math.round(amount * 10);
  const existing = cachedDriveCurves.get(key);
  if (existing) return existing;
  const curve = new Float32Array(new ArrayBuffer(256 * 4));
  const k = Math.max(0.5, amount);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    // チューブ風の非対称ソフトクリッピング（倍音が温かく耳に痛くない）
    curve[i] = Math.tanh(x * k) / Math.tanh(k);
  }
  cachedDriveCurves.set(key, curve);
  return curve;
}

export interface LeadGuitarPlayOptions {
  when?: number;
  durationSec?: number;
  volume?: number;
  tone?: GuitarTone;
  bend?: number;
  palmMute?: boolean;
}

/**
 * Web Audio API によるリードギター音源
 * ベース低音域（220Hz未満）をハイパスで綺麗にカットし、ギターキャビネットEQで
 * 「ベースとセッションしている」臨場感ある抜けるリードトーンを生成します。
 */
export function playLeadGuitarNote(
  midi: number,
  options: LeadGuitarPlayOptions = {}
): void {
  const ctx = getAudioContext();
  const now = options.when ?? ctx.currentTime;
  const tone: GuitarTone = options.tone ?? 'rock-lead';
  const durationSec = Math.max(0.1, options.durationSec ?? 0.45);
  const volume = options.volume ?? 0.22;
  const palmMute = Boolean(options.palmMute);
  const freq = midiToFrequency(midi);

  const isOverdrive = tone === 'rock-lead' || tone === 'blues-overdrive';
  const isFunk = tone === 'funk-clean' || tone === 'slap-funk';

  // デュアルオシレーター（微妙なデチューンで厚みとコーラス感を作る）
  const oscMain = ctx.createOscillator();
  const oscBody = ctx.createOscillator();
  oscMain.type = isOverdrive ? 'sawtooth' : isFunk ? 'triangle' : 'sawtooth';
  oscBody.type = isOverdrive ? 'triangle' : 'sine';

  oscMain.frequency.setValueAtTime(freq, now);
  oscBody.frequency.setValueAtTime(freq * (isOverdrive ? 1.003 : 2.0), now);

  // チョーキング表現（bend指定時）
  if (options.bend && options.bend !== 0) {
    const targetFreq = midiToFrequency(midi + options.bend);
    const bendTime = Math.min(0.18, durationSec * 0.45);
    oscMain.frequency.exponentialRampToValueAtTime(targetFreq, now + bendTime);
    oscBody.frequency.exponentialRampToValueAtTime(
      targetFreq * (isOverdrive ? 1.003 : 2.0),
      now + bendTime
    );
  }

  // ロングトーンには自然なビブラートを付与
  let vibOsc: OscillatorNode | null = null;
  if (!palmMute && durationSec >= 0.34) {
    vibOsc = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vibOsc.type = 'sine';
    vibOsc.frequency.setValueAtTime(tone === 'blues-overdrive' ? 5.6 : 5.2, now);
    vibDepth.gain.setValueAtTime(0, now);
    vibDepth.gain.setValueAtTime(0, now + 0.14);
    vibDepth.gain.linearRampToValueAtTime(freq * 0.0085, now + Math.min(0.32, durationSec * 0.7));
    vibOsc.connect(vibDepth);
    vibDepth.connect(oscMain.frequency);
    vibOsc.start(now);
    vibOsc.stop(now + durationSec + 0.1);
  }

  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(isOverdrive ? 0.65 : isFunk ? 0.72 : 0.48, now);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(isOverdrive ? 0.45 : isFunk ? 0.25 : 0.24, now);

  // ギターアンプのオーバードライブ段
  const shaper = ctx.createWaveShaper();
  shaper.curve = getDriveCurve(
    palmMute
      ? 2.2
      : tone === 'rock-lead'
        ? 3.8
        : tone === 'blues-overdrive'
          ? 3.1
          : tone === 'slap-funk'
            ? 1.9
            : 1.3
  );

  // ピックアタックのダイナミックフィルター（弾いた瞬間明るく、すぐキャビネット帯域に収束）
  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  const peakHz = palmMute
    ? 1100
    : isOverdrive
      ? 3600
      : isFunk
        ? 4400
        : 3400;
  const sustainHz = palmMute
    ? 620
    : tone === 'rock-lead'
      ? 2200
      : tone === 'blues-overdrive'
        ? 1850
        : isFunk
          ? 1900
          : 1700;
  toneFilter.frequency.setValueAtTime(peakHz, now);
  toneFilter.frequency.exponentialRampToValueAtTime(sustainHz, now + (palmMute ? 0.06 : 0.16));
  toneFilter.Q.setValueAtTime(isOverdrive ? 1.8 : 1.1, now);

  // ベースと絶対に被らないハイパス＋ギターキャビネット中音ピーク
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(240, now);

  const cabPeak = ctx.createBiquadFilter();
  cabPeak.type = 'peaking';
  cabPeak.frequency.setValueAtTime(isOverdrive ? 1650 : 2100, now);
  cabPeak.Q.setValueAtTime(1.1, now);
  cabPeak.gain.setValueAtTime(isOverdrive ? 3.5 : 2.0, now);

  // 音量エンベロープ
  const env = ctx.createGain();
  const effectiveDur = palmMute ? Math.min(durationSec, 0.15) : durationSec;
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(volume, now + 0.008);
  env.gain.exponentialRampToValueAtTime(
    volume * (isOverdrive ? 0.72 : isFunk ? 0.42 : 0.56),
    now + Math.min(0.11, effectiveDur * 0.4)
  );
  env.gain.setValueAtTime(
    volume * (isOverdrive ? 0.65 : isFunk ? 0.32 : 0.46),
    now + Math.max(0.06, effectiveDur * 0.8)
  );
  env.gain.exponentialRampToValueAtTime(0.0008, now + effectiveDur + 0.08);

  oscMain.connect(mainGain);
  oscBody.connect(bodyGain);
  mainGain.connect(shaper);
  bodyGain.connect(shaper);
  shaper.connect(toneFilter);
  toneFilter.connect(hp);
  hp.connect(cabPeak);
  cabPeak.connect(env);
  env.connect(ctx.destination);

  // ピック弦アタック（微小ノイズで生演奏らしさを出す）
  const pick = ctx.createBufferSource();
  pick.buffer = getPickNoiseBuffer(ctx);
  const pickBp = ctx.createBiquadFilter();
  pickBp.type = 'bandpass';
  pickBp.frequency.setValueAtTime(isFunk ? 3400 : 2600, now);
  pickBp.Q.setValueAtTime(1.4, now);
  const pickGain = ctx.createGain();
  pickGain.gain.setValueAtTime(volume * (isFunk ? 0.48 : 0.28), now);
  pick.connect(pickBp);
  pickBp.connect(pickGain);
  pickGain.connect(ctx.destination);

  oscMain.start(now);
  oscBody.start(now);
  pick.start(now);

  const stopAt = now + effectiveDur + 0.1;
  oscMain.stop(stopAt);
  oscBody.stop(stopAt);
  pick.stop(now + 0.035);
}

export interface BackingChordOptions {
  when?: number;
  durationSec?: number;
  volume?: number;
  style?: ChordBackingStyle;
}

/**
 * バッキングギター／コード伴奏シンセ
 * パワーコード・クリーンストローク・ファンクカッティング・アルペジオ・エレピパッドに対応。
 */
export function playBackingChord(
  midiNotes: number[],
  options: BackingChordOptions = {}
): void {
  if (midiNotes.length === 0) return;
  const ctx = getAudioContext();
  const now = options.when ?? ctx.currentTime;
  const style: ChordBackingStyle = options.style ?? 'strum';
  const durationSec = Math.max(0.12, options.durationSec ?? 0.8);
  const volume = options.volume ?? 0.14;

  // 共通出力バス（ベース帯域220Hz以下を確実にカット）
  const busHp = ctx.createBiquadFilter();
  busHp.type = 'highpass';
  busHp.frequency.setValueAtTime(style === 'power' ? 215 : 260, now);

  const busLp = ctx.createBiquadFilter();
  busLp.type = 'lowpass';
  if (style === 'funk-stab') {
    // ファンクギターの「チャッ！」ワウ風フィルター開閉
    busLp.frequency.setValueAtTime(4200, now);
    busLp.frequency.exponentialRampToValueAtTime(950, now + 0.11);
    busLp.Q.setValueAtTime(3.2, now);
  } else if (style === 'power') {
    busLp.frequency.setValueAtTime(2900, now);
    busLp.frequency.exponentialRampToValueAtTime(1650, now + 0.22);
    busLp.Q.setValueAtTime(1.2, now);
  } else if (style === 'pad') {
    busLp.frequency.setValueAtTime(1750, now);
    busLp.Q.setValueAtTime(0.7, now);
  } else {
    busLp.frequency.setValueAtTime(3400, now);
    busLp.frequency.exponentialRampToValueAtTime(1850, now + 0.25);
    busLp.Q.setValueAtTime(0.9, now);
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(volume, now);

  if (style === 'power') {
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDriveCurve(3.0);
    busHp.connect(shaper);
    shaper.connect(busLp);
  } else {
    busHp.connect(busLp);
  }
  busLp.connect(master);
  master.connect(ctx.destination);

  const perVoiceGain = 0.9 / Math.sqrt(midiNotes.length);
  const strumStep =
    style === 'arpeggio'
      ? Math.min(0.11, durationSec / Math.max(3, midiNotes.length + 1))
      : style === 'funk-stab'
        ? 0.006
        : style === 'pad'
          ? 0.003
          : 0.014;

  midiNotes.forEach((midi, idx) => {
    const startAt = now + idx * strumStep;
    const freq = midiToFrequency(midi);
    const osc = ctx.createOscillator();
    osc.type =
      style === 'power'
        ? 'sawtooth'
        : style === 'pad'
          ? 'triangle'
          : style === 'funk-stab'
            ? 'sawtooth'
            : 'triangle';
    osc.frequency.setValueAtTime(freq, startAt);

    // クリーン系・パワーコード系にうっすら倍音を足す
    const voiceEnv = ctx.createGain();
    const effectiveDur =
      style === 'funk-stab'
        ? Math.min(0.15, durationSec)
        : style === 'arpeggio'
          ? Math.max(0.25, durationSec - idx * strumStep)
          : durationSec;

    const attack = style === 'pad' ? 0.035 : 0.006;
    voiceEnv.gain.setValueAtTime(0.0001, startAt);
    voiceEnv.gain.linearRampToValueAtTime(perVoiceGain, startAt + attack);
    if (style === 'funk-stab') {
      voiceEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + effectiveDur);
    } else if (style === 'pad') {
      voiceEnv.gain.setValueAtTime(perVoiceGain * 0.78, startAt + effectiveDur * 0.75);
      voiceEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + effectiveDur + 0.12);
    } else {
      voiceEnv.gain.exponentialRampToValueAtTime(
        perVoiceGain * 0.48,
        startAt + Math.min(0.22, effectiveDur * 0.45)
      );
      voiceEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + effectiveDur + 0.08);
    }

    osc.connect(voiceEnv);
    voiceEnv.connect(busHp);
    osc.start(startAt);
    osc.stop(startAt + effectiveDur + 0.14);
  });

  // ファンクカッティングにはブラッシング打音を追加
  if (style === 'funk-stab') {
    const pick = ctx.createBufferSource();
    pick.buffer = getPickNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2900, now);
    bp.Q.setValueAtTime(1.5, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume * 0.6, now);
    pick.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    pick.start(now);
    pick.stop(now + 0.032);
  }
}
