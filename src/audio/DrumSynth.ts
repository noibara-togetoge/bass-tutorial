import type { DrumGroove } from '../types/bass';
import { getAudioContext, getMasterInput } from './AudioManager';

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export function playKick(when?: number, volume = 0.58): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;

  // 太いローエンド・パンチ
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(155, now);
  osc.frequency.exponentialRampToValueAtTime(46, now + 0.075);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 0.23);

  // 小型スピーカーでも抜けるビータークリック（メタルのツーバスに効く！）
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(1900, now);
  clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.018);
  clickGain.gain.setValueAtTime(volume * 0.24, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
  clickOsc.connect(clickGain);
  clickGain.connect(master);
  clickOsc.start(now);
  clickOsc.stop(now + 0.024);
}

export function playSnare(when?: number, volume = 0.36, ghost = false): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;
  const vol = ghost ? volume * 0.34 : volume;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(ghost ? 3200 : 2400, now);
  bp.Q.setValueAtTime(0.75, now);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(1100, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(vol, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + (ghost ? 0.065 : 0.16));

  noise.connect(hp);
  hp.connect(bp);
  bp.connect(noiseGain);
  noiseGain.connect(master);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(ghost ? 235 : 210, now);
  osc.frequency.exponentialRampToValueAtTime(118, now + 0.065);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(vol * 0.65, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + (ghost ? 0.055 : 0.11));

  osc.connect(oscGain);
  oscGain.connect(master);

  noise.start(now);
  noise.stop(now + (ghost ? 0.08 : 0.18));
  osc.start(now);
  osc.stop(now + (ghost ? 0.07 : 0.13));
}

export function playHiHat(when?: number, open = false, volume = 0.14): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(open ? 6800 : 8200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (open ? 0.22 : 0.04));

  noise.connect(hp);
  hp.connect(gain);
  gain.connect(master);

  noise.start(now);
  noise.stop(now + (open ? 0.24 : 0.055));
}

export function playCrash(when?: number, volume = 0.2): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(4200, now);

  const peak = ctx.createBiquadFilter();
  peak.type = 'peaking';
  peak.frequency.setValueAtTime(7200, now);
  peak.gain.setValueAtTime(4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

  noise.connect(hp);
  hp.connect(peak);
  peak.connect(gain);
  gain.connect(master);

  noise.start(now);
  noise.stop(now + 0.9);
}

export function playTom(pitch: 'high' | 'mid' | 'low', when?: number, volume = 0.36): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;

  const startHz = pitch === 'high' ? 230 : pitch === 'mid' ? 175 : 132;
  const endHz = pitch === 'high' ? 132 : pitch === 'mid' ? 98 : 70;

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, now);
  osc.frequency.exponentialRampToValueAtTime(endHz, now + 0.12);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playClick(when?: number, accent = false, volume = 0.26): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const now = when ?? ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 0.07);
}

/**
 * 16分音符ステップ（0〜15が1小節）に応じたスタジオ・ドラムパターンを鳴らす
 * barIndex に応じて 1小節目のクラッシュシンバルや 4/8小節目のタムフィルも自動演出！
 */
export function scheduleDrumSixteenthStep(
  groove: DrumGroove,
  globalSixteenthStep: number,
  when: number,
  volumeScale = 1.0
): void {
  const step = ((globalSixteenthStep % 16) + 16) % 16;
  const barIdx = Math.floor(Math.max(0, globalSixteenthStep) / 16);
  const isSectionStart = barIdx % 4 === 0 && step === 0;
  const isFillBar = barIdx % 4 === 3;

  if (groove === 'metronome') {
    if (step % 4 === 0) {
      playClick(when, step === 0, 0.24 * volumeScale);
    }
    return;
  }

  if (groove === 'neoclassical') {
    // Yngwie / パワーメタル：怒涛の16分ツーバス＋重厚スネア＋4小節ごとのタムフィル＆クラッシュ！
    if (isSectionStart) {
      playCrash(when, 0.23 * volumeScale);
    }
    if (isFillBar && step >= 12) {
      if (step === 12) playSnare(when, 0.42 * volumeScale);
      if (step === 13) playTom('high', when, 0.4 * volumeScale);
      if (step === 14) playTom('mid', when, 0.42 * volumeScale);
      if (step === 15) playTom('low', when, 0.46 * volumeScale);
      playKick(when, 0.42 * volumeScale);
      return;
    }
    // ツーバス連打（表と裏に心地よくドライブするパワーメタル・キック）
    if (
      step === 0 ||
      step === 1 ||
      step === 2 ||
      step === 6 ||
      step === 8 ||
      step === 9 ||
      step === 10 ||
      step === 14 ||
      step === 15
    ) {
      playKick(when, (step % 4 === 0 ? 0.56 : 0.42) * volumeScale);
    }
    if (step === 4 || step === 12) {
      playSnare(when, 0.44 * volumeScale);
    }
    if (step % 2 === 0) {
      playHiHat(when, step === 14, (step % 4 === 0 ? 0.16 : 0.11) * volumeScale);
    }
    return;
  }

  if (groove === 'citypop') {
    // 80s 東京シティポップ（山下達郎・角松敏生風）：極上16ビート＋ゴーストスネア＋オープンハット！
    if (isSectionStart && barIdx > 0) {
      playCrash(when, 0.14 * volumeScale);
    }
    if (step === 0 || step === 6 || step === 8 || step === 14) {
      playKick(when, (step === 0 || step === 8 ? 0.54 : 0.44) * volumeScale);
    }
    if (step === 4 || step === 12) {
      playSnare(when, 0.36 * volumeScale);
    } else if (step === 7 || step === 9 || step === 15) {
      playSnare(when, 0.34 * volumeScale, true);
    }
    // 繊細な16分ハイハット（強弱をつけてグルーヴを出す）
    if (step === 14) {
      playHiHat(when, true, 0.14 * volumeScale);
    } else {
      const hatVol = step % 4 === 0 ? 0.14 : step % 2 === 0 ? 0.095 : 0.06;
      playHiHat(when, false, hatVol * volumeScale);
    }
    return;
  }

  if (groove === 'jpop') {
    // 現代J-POP / アニソンロック（YOASOBI / 結束バンド / ずとまよ系）：疾走16ビート＋シンコペキック！
    if (isSectionStart) {
      playCrash(when, 0.2 * volumeScale);
    }
    if (isFillBar && step >= 12) {
      if (step === 12) playSnare(when, 0.4 * volumeScale);
      if (step === 13) playSnare(when, 0.25 * volumeScale, true);
      if (step === 14) playTom('high', when, 0.36 * volumeScale);
      if (step === 15) playTom('low', when, 0.4 * volumeScale);
      if (step === 12 || step === 14) playKick(when, 0.46 * volumeScale);
      return;
    }
    if (step === 0 || step === 3 || step === 6 || step === 8 || step === 10 || step === 14) {
      playKick(when, (step === 0 || step === 8 ? 0.55 : 0.43) * volumeScale);
    }
    if (step === 4 || step === 12) {
      playSnare(when, 0.4 * volumeScale);
    } else if (step === 15) {
      playSnare(when, 0.34 * volumeScale, true);
    }
    if (step % 2 === 0) {
      playHiHat(when, step === 14, (step % 4 === 0 ? 0.16 : 0.11) * volumeScale);
    } else if (step === 3 || step === 11) {
      playHiHat(when, false, 0.07 * volumeScale);
    }
    return;
  }

  if (groove === 'steady4') {
    if (isSectionStart) playCrash(when, 0.14 * volumeScale);
    if (step === 0 || step === 8) playKick(when, 0.48 * volumeScale);
    if (step === 4 || step === 12) playSnare(when, 0.28 * volumeScale);
    if (step % 2 === 0) playHiHat(when, step === 14, (step % 4 === 0 ? 0.13 : 0.075) * volumeScale);
    return;
  }

  if (groove === 'rock8') {
    if (isSectionStart) playCrash(when, 0.19 * volumeScale);
    if (isFillBar && step >= 12) {
      if (step === 12) playSnare(when, 0.38 * volumeScale);
      if (step === 14) playTom('mid', when, 0.36 * volumeScale);
      if (step === 15) playTom('low', when, 0.4 * volumeScale);
      return;
    }
    if (step === 0 || step === 8 || step === 10) playKick(when, 0.54 * volumeScale);
    if (step === 4 || step === 12) playSnare(when, 0.38 * volumeScale);
    if (step % 2 === 0) {
      playHiHat(when, step === 14, (step % 4 === 0 ? 0.15 : 0.1) * volumeScale);
    }
    return;
  }

  if (groove === 'funk') {
    if (isSectionStart && barIdx > 0) playCrash(when, 0.14 * volumeScale);
    if (step === 0 || step === 6 || step === 10 || step === 14) {
      playKick(when, (step === 0 ? 0.54 : 0.42) * volumeScale);
    }
    if (step === 4 || step === 12) playSnare(when, 0.38 * volumeScale);
    else if (step === 7 || step === 9 || step === 15) playSnare(when, 0.34 * volumeScale, true);
    if (step === 12 || step === 14) {
      playHiHat(when, step === 14, 0.14 * volumeScale);
    } else {
      playHiHat(when, false, (step % 4 === 0 ? 0.14 : step % 2 === 0 ? 0.09 : 0.055) * volumeScale);
    }
    return;
  }

  if (groove === 'disco') {
    if (isSectionStart) playCrash(when, 0.16 * volumeScale);
    if (step % 4 === 0) playKick(when, 0.54 * volumeScale);
    if (step === 4 || step === 12) playSnare(when, 0.34 * volumeScale);
    if (step % 2 === 0) {
      playHiHat(when, step % 4 === 2, (step % 4 === 2 ? 0.16 : 0.085) * volumeScale);
    }
    return;
  }

  if (groove === 'slap') {
    if (isSectionStart) playCrash(when, 0.17 * volumeScale);
    if (step === 0 || step === 6 || step === 8 || step === 14) {
      playKick(when, (step === 0 || step === 8 ? 0.56 : 0.42) * volumeScale);
    }
    if (step === 4 || step === 12) playSnare(when, 0.42 * volumeScale);
    else if (step === 7 || step === 15) playSnare(when, 0.35 * volumeScale, true);
    if (step === 14) {
      playHiHat(when, true, 0.15 * volumeScale);
    } else {
      playHiHat(when, false, (step % 4 === 0 ? 0.15 : step % 2 === 0 ? 0.09 : 0.06) * volumeScale);
    }
    return;
  }

  if (groove === 'shuffle') {
    if (isSectionStart) playCrash(when, 0.15 * volumeScale);
    if (step === 0 || step === 8 || step === 10) playKick(when, 0.5 * volumeScale);
    if (step === 4 || step === 12) playSnare(when, 0.34 * volumeScale);
    else if (step === 7 || step === 15) playSnare(when, 0.3 * volumeScale, true);
    if (step % 4 === 0 || step === 3 || step === 7 || step === 11 || step === 15) {
      playHiHat(when, step === 15, (step % 4 === 0 ? 0.15 : 0.1) * volumeScale);
    }
  }
}

/** 後方互換用ラッパー（8分ステップ指定時） */
export function scheduleDrumEighthStep(
  groove: DrumGroove,
  eighthStepInBar: number,
  when: number,
  volumeScale = 1.0
): void {
  scheduleDrumSixteenthStep(groove, eighthStepInBar * 2, when, volumeScale);
}
