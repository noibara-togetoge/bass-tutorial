import type { BassStringNumber, NoteTechnique } from '../types/bass';
import { stringFretToFrequency } from '../utils/music';
import { getAudioContext, getMasterInput } from './AudioManager';

export interface BassPlayOptions {
  durationSec?: number;
  volume?: number;
  technique?: NoteTechnique;
  slideFromFret?: number;
  when?: number;
  /** アンプ設定プレビュー用のトーン（0.0 = こもりめ 〜 1.0 = ブライト） */
  brightness?: number;
  /** 軽いドライブ感（0.0 〜 1.0） */
  drive?: number;
}

/**
 * Web Audio API によるフィンガースタイル・ジャズベース音源
 * 基音（Triangle）＋倍音（Sawtooth）＋ローパスエンベロープ＋指弾き／スラップアタックで
 * エレキベースらしい太く抜けるサウンドを生成します。
 */
export function playBassNote(
  stringNum: BassStringNumber,
  fret: number,
  options: BassPlayOptions = {}
): void {
  const ctx = getAudioContext();
  const now = options.when ?? ctx.currentTime;
  const freq = stringFretToFrequency(stringNum, fret);
  const technique = options.technique ?? 'normal';
  const durationSec = Math.max(0.12, options.durationSec ?? 0.75);
  const volume = options.volume ?? 0.65;
  const brightness = options.brightness ?? 0.55;
  const drive = options.drive ?? 0.15;

  const masterGain = ctx.createGain();
  masterGain.connect(getMasterInput());

  if (technique === 'mute' || technique === 'ghost') {
    // ミュート／ゴーストノート：短くパーカッシブな「ツッ」「ドゥッ」という音
    const isGhost = technique === 'ghost';
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * (isGhost ? 1.35 : 1.15), now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.055);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isGhost ? 680 : 420, now);
    filter.Q.setValueAtTime(isGhost ? 2.2 : 1.5, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(volume * (isGhost ? 0.75 : 0.65), now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.001, now + (isGhost ? 0.072 : 0.085));

    osc.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    // ゴーストノートは軽い弦の打音を追加してファンク感を出す
    if (isGhost) {
      const clickLen = Math.floor(ctx.sampleRate * 0.022);
      const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
      const clickData = clickBuf.getChannelData(0);
      for (let i = 0; i < clickLen; i++) {
        clickData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / clickLen, 2);
      }
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = clickBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1750, now);
      bp.Q.setValueAtTime(1.6, now);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(volume * 0.42, now);
      clickSrc.connect(bp);
      bp.connect(cg);
      cg.connect(masterGain);
      clickSrc.start(now);
      clickSrc.stop(now + 0.028);
    }

    osc.start(now);
    osc.stop(now + 0.1);
    return;
  }

  const isSlap = technique === 'slap';
  const isPop = technique === 'pop';
  const isLegato = technique === 'hammer' || technique === 'pull';
  const isSlide = technique === 'slide';

  const startFreq =
    isSlide && typeof options.slideFromFret === 'number'
      ? stringFretToFrequency(stringNum, options.slideFromFret)
      : isSlide
        ? stringFretToFrequency(stringNum, Math.max(0, fret - 2))
        : freq;

  // メイン基音オシレーター（丸みのある太い低音）
  const oscSub = ctx.createOscillator();
  oscSub.type = 'triangle';
  oscSub.frequency.setValueAtTime(startFreq, now);

  // 倍音オシレーター（Jazz Bassらしい芯のある中高域）
  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'sawtooth';
  oscHarm.frequency.setValueAtTime(startFreq, now);

  // ピックアップ感を作るわずかな2倍音（スラップ／プル時は金属倍音を強調）
  const oscOct = ctx.createOscillator();
  oscOct.type = isPop ? 'square' : 'sine';
  oscOct.frequency.setValueAtTime(startFreq * (isPop ? 3 : 2), now);

  if (isSlide) {
    const glideTime = Math.min(0.14, durationSec * 0.42);
    oscSub.frequency.exponentialRampToValueAtTime(freq, now + glideTime);
    oscHarm.frequency.exponentialRampToValueAtTime(freq, now + glideTime);
    oscOct.frequency.exponentialRampToValueAtTime(freq * 2, now + glideTime);
  } else if (isSlap || isPop) {
    // 強いアタックによるわずかなピッチドロップ（本物のスラップ特有のバチン感）
    const bendRatio = isPop ? 1.045 : 1.028;
    oscSub.frequency.setValueAtTime(freq * bendRatio, now);
    oscSub.frequency.exponentialRampToValueAtTime(freq, now + 0.032);
    oscHarm.frequency.setValueAtTime(freq * bendRatio, now);
    oscHarm.frequency.exponentialRampToValueAtTime(freq, now + 0.032);
  }

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(isPop ? 0.62 : 0.78, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(
    isSlap || isPop
      ? 0.58 + brightness * 0.25
      : isLegato
        ? 0.24 + brightness * 0.16
        : 0.32 + brightness * 0.25,
    now
  );

  const octGain = ctx.createGain();
  octGain.gain.setValueAtTime(isPop ? 0.3 : isSlap ? 0.32 : 0.22, now);

  // フィルターエンベロープ（弾いた瞬間明るく、すぐ温かく落ち着く）
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const peakCutoff = isPop
    ? 4400
    : isSlap
      ? 3600
      : isLegato
        ? 520 + brightness * 900
        : 650 + brightness * 1700 + (technique === 'accent' ? 500 : 0);
  const sustainCutoff = isPop
    ? 950
    : isSlap
      ? 680
      : 240 + brightness * 520;
  filter.frequency.setValueAtTime(peakCutoff, now);
  filter.frequency.exponentialRampToValueAtTime(sustainCutoff, now + (isSlap || isPop ? 0.11 : 0.16));
  filter.Q.setValueAtTime(isSlap || isPop ? 3.2 : 1.4, now);

  // 軽いチューブ風ソフトクリッピング（アンプ感）
  const shaper = ctx.createWaveShaper();
  const effectiveDrive = isSlap || isPop ? Math.max(drive, 0.32) : drive;
  const amount = Math.max(0.01, effectiveDrive * 28);
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
  }
  shaper.curve = curve;

  // アンプのローエンド補正（ベースの存在感を上げる）
  const lowShelf = ctx.createBiquadFilter();
  lowShelf.type = 'lowshelf';
  lowShelf.frequency.setValueAtTime(110, now);
  lowShelf.gain.setValueAtTime(isSlap ? 6.5 : 4.5, now);

  // 音量エンベロープ
  const ampEnv = ctx.createGain();
  const accentBoost =
    technique === 'accent' || isSlap || isPop ? 1.2 : isLegato ? 0.92 : 1.0;
  const attackTime = isSlap || isPop ? 0.004 : isLegato ? 0.022 : 0.012;
  ampEnv.gain.setValueAtTime(0.0001, now);
  ampEnv.gain.linearRampToValueAtTime(volume * accentBoost, now + attackTime);
  ampEnv.gain.exponentialRampToValueAtTime(
    volume * (isSlap || isPop ? 0.48 : 0.62) * accentBoost,
    now + (isSlap || isPop ? 0.095 : 0.14)
  );
  ampEnv.gain.setValueAtTime(
    volume * (isSlap || isPop ? 0.42 : 0.55) * accentBoost,
    now + Math.max(0.15, durationSec * 0.72)
  );
  ampEnv.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.06);

  oscSub.connect(subGain);
  oscHarm.connect(harmGain);
  oscOct.connect(octGain);

  subGain.connect(filter);
  harmGain.connect(filter);
  octGain.connect(filter);

  filter.connect(shaper);
  shaper.connect(lowShelf);
  lowShelf.connect(ampEnv);
  ampEnv.connect(masterGain);

  // 指弾き／スラップ・プルのフレット打音アタック
  const attackDur = isPop ? 0.032 : isSlap ? 0.026 : 0.018;
  const attackBufferSize = Math.floor(ctx.sampleRate * attackDur);
  const noiseBuffer = ctx.createBuffer(1, attackBufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < attackBufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / attackBufferSize, 1.5);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(isPop ? 3200 : isSlap ? 2400 : 1400, now);
  noiseFilter.Q.setValueAtTime(isPop || isSlap ? 1.8 : 1.0, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(
    volume * (isPop ? 0.55 : isSlap ? 0.48 : isLegato ? 0.05 : 0.16),
    now
  );
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);

  oscSub.start(now);
  oscHarm.start(now);
  oscOct.start(now);
  noise.start(now);

  const stopAt = now + durationSec + 0.1;
  oscSub.stop(stopAt);
  oscHarm.stop(stopAt);
  oscOct.stop(stopAt);
  noise.stop(now + attackDur + 0.01);
}

/** チューナー用の聞き取りやすいリファレンス音（基音＋2倍音を柔らかく鳴らす） */
export function playReferenceTone(stringNum: BassStringNumber): void {
  playBassNote(stringNum, 0, {
    durationSec: 1.8,
    volume: 0.7,
    brightness: 0.45,
    drive: 0.05,
  });
}

/** 成功・チューニング完了時の気持ちいいチャイム音 */
export function playSuccessChime(isBig = false): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const freqs = isBig ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880.0];

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now + idx * 0.07);

    gain.gain.setValueAtTime(0.001, now + idx * 0.07);
    gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.07 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 0.5);
  });
}
