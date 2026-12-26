import type { DrumGroove } from '../types/bass';
import { getAudioContext } from './AudioManager';

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export function playKick(when?: number, volume = 0.55): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(145, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playSnare(when?: number, volume = 0.34): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;

  // スネアノイズ
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(1200, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  noise.connect(hp);
  hp.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  // 胴鳴りトーン
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(volume * 0.65, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + 0.18);
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playHiHat(when?: number, open = false, volume = 0.14): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7500, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (open ? 0.22 : 0.045));

  noise.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + (open ? 0.24 : 0.06));
}

export function playClick(when?: number, accent = false, volume = 0.26): void {
  const ctx = getAudioContext();
  const now = when ?? ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

/**
 * 8分音符ステップ（0〜7が1小節）に応じたドラムパターンを鳴らす
 */
export function scheduleDrumEighthStep(
  groove: DrumGroove,
  eighthStepInBar: number,
  when: number,
  volumeScale = 1.0
): void {
  const step = ((eighthStepInBar % 8) + 8) % 8;

  if (groove === 'metronome') {
    if (step % 2 === 0) {
      playClick(when, step === 0, 0.25 * volumeScale);
    }
    return;
  }

  if (groove === 'steady4') {
    if (step === 0 || step === 4) playKick(when, 0.45 * volumeScale);
    if (step === 2 || step === 6) playSnare(when, 0.22 * volumeScale);
    if (step % 2 === 0) playHiHat(when, false, 0.13 * volumeScale);
    return;
  }

  if (groove === 'rock8') {
    if (step === 0 || step === 4 || step === 5) playKick(when, 0.52 * volumeScale);
    if (step === 2 || step === 6) playSnare(when, 0.34 * volumeScale);
    playHiHat(when, step === 7, (step % 2 === 0 ? 0.15 : 0.1) * volumeScale);
    return;
  }

  if (groove === 'funk') {
    if (step === 0 || step === 3 || step === 5) playKick(when, 0.5 * volumeScale);
    if (step === 2 || step === 6) playSnare(when, 0.35 * volumeScale);
    playHiHat(when, step === 6, (step % 2 === 0 ? 0.16 : 0.09) * volumeScale);
    return;
  }

  if (groove === 'disco') {
    // 4つ打ち＋裏オープンハイハット（オクターブ奏法に最高！）
    if (step % 2 === 0) playKick(when, 0.52 * volumeScale);
    if (step === 2 || step === 6) playSnare(when, 0.3 * volumeScale);
    playHiHat(when, step % 2 === 1, (step % 2 === 1 ? 0.15 : 0.08) * volumeScale);
    return;
  }

  if (groove === 'slap') {
    // スラップが映えるタイト＆バウンシーなファンクビート
    if (step === 0 || step === 3 || step === 4 || step === 7) {
      playKick(when, (step === 0 || step === 4 ? 0.56 : 0.38) * volumeScale);
    }
    if (step === 2 || step === 6) playSnare(when, 0.4 * volumeScale);
    playHiHat(when, step === 7, (step % 2 === 0 ? 0.17 : 0.1) * volumeScale);
    return;
  }

  if (groove === 'shuffle') {
    // ブルース・ソロが気持ちいい跳ねロックビート
    if (step === 0 || step === 4 || step === 5) playKick(when, 0.48 * volumeScale);
    if (step === 2 || step === 6) playSnare(when, 0.32 * volumeScale);
    if (step % 2 === 0 || step === 3 || step === 7) {
      playHiHat(when, step === 7, (step % 2 === 0 ? 0.15 : 0.11) * volumeScale);
    }
  }
}
