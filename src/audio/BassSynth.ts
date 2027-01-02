import type { BassStringNumber } from '../types/bass';
import { midiToFrequency, stringFretToMidi } from '../utils/music';
import { getAudioContext, getMasterInput } from './AudioManager';

export interface BassPlayOptions {
  durationSec?: number;
  volume?: number;
  when?: number;
}

/**
 * クリーンで自然なフィンガースタイル・ベース音
 */
export function playBassMidi(midi: number, options: BassPlayOptions = {}): void {
  const ctx = getAudioContext();
  const now = options.when ?? ctx.currentTime;
  const freq = midiToFrequency(midi);
  const durationSec = Math.max(0.14, options.durationSec ?? 0.65);
  const volume = options.volume ?? 0.55;

  const master = getMasterInput();

  // 基音（丸みのある低音）
  const oscSub = ctx.createOscillator();
  oscSub.type = 'triangle';
  oscSub.frequency.setValueAtTime(freq, now);

  // 倍音（輪郭を出すSAW）
  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'sawtooth';
  oscHarm.frequency.setValueAtTime(freq, now);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.75, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.28, now);

  // 温かみのあるローパスフィルター
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1100, now);
  filter.frequency.exponentialRampToValueAtTime(340, now + 0.16);
  filter.Q.setValueAtTime(1.2, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(volume, now + 0.01);
  env.gain.exponentialRampToValueAtTime(volume * 0.58, now + 0.14);
  env.gain.setValueAtTime(volume * 0.5, now + Math.max(0.15, durationSec * 0.75));
  env.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.06);

  oscSub.connect(subGain);
  oscHarm.connect(harmGain);
  subGain.connect(filter);
  harmGain.connect(filter);
  filter.connect(env);
  env.connect(master);

  oscSub.start(now);
  oscHarm.start(now);
  const stopAt = now + durationSec + 0.08;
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

/**
 * シンプルなメトロノーム・クリック音
 */
export function playMetronomeClick(accent = false, when?: number, volume = 0.28): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;
  const master = getMasterInput();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1200 : 840, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(master);

  osc.start(now);
  osc.stop(now + 0.055);
}
