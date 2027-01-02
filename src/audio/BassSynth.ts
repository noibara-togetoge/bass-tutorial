import type { BassStringNumber, NoteTechnique } from '../types/bass';
import { midiToFrequency, stringFretToMidi } from '../utils/music';
import { getAudioContext, getMasterInput } from './AudioManager';

export interface BassPlayOptions {
  durationSec?: number;
  volume?: number;
  when?: number;
  technique?: NoteTechnique;
  slideFromMidi?: number;
}

let cachedPercNoise: AudioBuffer | null = null;

function getPercNoise(ctx: AudioContext): AudioBuffer {
  if (cachedPercNoise && cachedPercNoise.sampleRate === ctx.sampleRate) {
    return cachedPercNoise;
  }
  const len = Math.floor(ctx.sampleRate * 0.09);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
  }
  cachedPercNoise = buf;
  return buf;
}

/**
 * クリーンで太いエレクトリックベース音源（フィンガー／ゴースト／ミュート／スラップ対応）
 */
export function playBassMidi(midi: number, options: BassPlayOptions = {}): void {
  const ctx = getAudioContext();
  const now = options.when ?? ctx.currentTime;
  const master = getMasterInput();
  const technique = options.technique ?? 'normal';
  const volume = options.volume ?? 0.56;

  // ゴーストノート／ミュート音はパーカッシブな弦ミュート音
  if (technique === 'ghost' || technique === 'mute') {
    const noise = ctx.createBufferSource();
    noise.buffer = getPercNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(technique === 'ghost' ? 420 : 280, now);
    bp.Q.setValueAtTime(1.6, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(volume * 0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    noise.connect(bp);
    bp.connect(g);
    g.connect(master);
    noise.start(now);
    noise.stop(now + 0.07);
    return;
  }

  const freq = midiToFrequency(midi);
  const durationSec = Math.max(0.11, options.durationSec ?? 0.58);
  const isBright = technique === 'slap' || technique === 'pop' || technique === 'accent';

  const oscSub = ctx.createOscillator();
  oscSub.type = 'triangle';

  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'sawtooth';

  if (technique === 'slide' && options.slideFromMidi !== undefined) {
    const fromFreq = midiToFrequency(options.slideFromMidi);
    oscSub.frequency.setValueAtTime(fromFreq, now);
    oscSub.frequency.exponentialRampToValueAtTime(freq, now + Math.min(0.14, durationSec * 0.45));
    oscHarm.frequency.setValueAtTime(fromFreq, now);
    oscHarm.frequency.exponentialRampToValueAtTime(freq, now + Math.min(0.14, durationSec * 0.45));
  } else {
    oscSub.frequency.setValueAtTime(freq, now);
    oscHarm.frequency.setValueAtTime(freq, now);
  }

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(isBright ? 0.62 : 0.78, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(isBright ? 0.42 : 0.26, now);

  // ローパスフィルター（ピッキングのアタック後に丸く落ち着く）
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(isBright ? 2100 : 1200, now);
  filter.frequency.exponentialRampToValueAtTime(isBright ? 520 : 340, now + 0.16);
  filter.Q.setValueAtTime(isBright ? 1.8 : 1.15, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(volume * (isBright ? 1.12 : 1.0), now + 0.008);
  env.gain.exponentialRampToValueAtTime(volume * 0.58, now + 0.13);
  env.gain.setValueAtTime(volume * 0.48, now + Math.max(0.13, durationSec * 0.74));
  env.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.05);

  oscSub.connect(subGain);
  oscHarm.connect(harmGain);
  subGain.connect(filter);
  harmGain.connect(filter);
  filter.connect(env);
  env.connect(master);

  oscSub.start(now);
  oscHarm.start(now);
  const stopAt = now + durationSec + 0.07;
  oscSub.stop(stopAt);
  oscHarm.stop(stopAt);
}

export function playBassNote(
  stringNum: BassStringNumber,
  fret: number,
  options: BassPlayOptions = {}
): void {
  playBassMidi(stringFretToMidi(stringNum, fret), options);
}

/** チューナー用のお手本基準音（基音＋2倍音を混ぜてスマホスピーカーでも聴こえやすく） */
export function playReferenceTone(freq: number, durationSec = 1.4): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const master = getMasterInput();

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g1 = ctx.createGain();
  const g2 = ctx.createGain();
  g1.gain.setValueAtTime(0.45, now);
  g2.gain.setValueAtTime(0.28, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(0.55, now + 0.03);
  env.gain.setValueAtTime(0.48, now + durationSec - 0.18);
  env.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc1.connect(g1);
  osc2.connect(g2);
  g1.connect(env);
  g2.connect(env);
  env.connect(master);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.05);
  osc2.stop(now + durationSec + 0.05);
}

/** シンプルなメトロノーム・クリック音（カウントインやメトロノーム兼用） */
export function playMetronomeClick(accent = false, when?: number, volume = 0.28): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;
  const master = getMasterInput();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 0.05);
}

/** クリア／チューニング完了チャイム */
export function playSuccessChime(fanfare = false): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const master = getMasterInput();
  const notes = fanfare ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 987.77];

  notes.forEach((f, idx) => {
    const t = now + idx * 0.085;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.36);
  });
}
