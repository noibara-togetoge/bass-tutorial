import type { BassStringNumber, NoteTechnique } from '../types/bass';
import { stringFretToFrequency } from '../utils/music';
import { getAudioContext } from './AudioManager';

export interface BassPlayOptions {
  durationSec?: number;
  volume?: number;
  technique?: NoteTechnique;
  when?: number;
  /** アンプ設定プレビュー用のトーン（0.0 = こもりめ 〜 1.0 = ブライト） */
  brightness?: number;
  /** 軽いドライブ感（0.0 〜 1.0） */
  drive?: number;
}

/**
 * Web Audio API によるフィンガースタイル・ジャズベース音源
 * 基音（Triangle）＋倍音（Sawtooth）＋ローパスエンベロープ＋指弾きアタックノイズで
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
  masterGain.connect(ctx.destination);

  if (technique === 'mute' || technique === 'ghost') {
    // ミュート／ゴーストノート：短くパーカッシブな「ツッ」「ドゥッ」という音
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.75, now + 0.065);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(1.5, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(volume * 0.65, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
    return;
  }

  // メイン基音オシレーター（丸みのある太い低音）
  const oscSub = ctx.createOscillator();
  oscSub.type = 'triangle';
  oscSub.frequency.setValueAtTime(freq, now);

  // 倍音オシレーター（Jazz Bassらしい芯のある中高域）
  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'sawtooth';
  oscHarm.frequency.setValueAtTime(freq, now);

  // ピックアップ感を作るわずかな2倍音
  const oscOct = ctx.createOscillator();
  oscOct.type = 'sine';
  oscOct.frequency.setValueAtTime(freq * 2, now);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.78, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.32 + brightness * 0.25, now);

  const octGain = ctx.createGain();
  octGain.gain.setValueAtTime(0.22, now);

  // フィルターエンベロープ（弾いた瞬間明るく、すぐ温かく落ち着く）
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const peakCutoff = 650 + brightness * 1700 + (technique === 'accent' ? 500 : 0);
  const sustainCutoff = 240 + brightness * 520;
  filter.frequency.setValueAtTime(peakCutoff, now);
  filter.frequency.exponentialRampToValueAtTime(sustainCutoff, now + 0.16);
  filter.Q.setValueAtTime(1.4, now);

  // 軽いチューブ風ソフトクリッピング（アンプ感）
  const shaper = ctx.createWaveShaper();
  const amount = Math.max(0.01, drive * 28);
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
  lowShelf.gain.setValueAtTime(4.5, now);

  // 音量エンベロープ
  const ampEnv = ctx.createGain();
  const accentBoost = technique === 'accent' ? 1.18 : 1.0;
  ampEnv.gain.setValueAtTime(0.0001, now);
  ampEnv.gain.linearRampToValueAtTime(volume * accentBoost, now + 0.012);
  ampEnv.gain.exponentialRampToValueAtTime(volume * 0.62 * accentBoost, now + 0.14);
  ampEnv.gain.setValueAtTime(volume * 0.55 * accentBoost, now + Math.max(0.15, durationSec * 0.72));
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

  // 指で弦を弾く微細なアタック音
  const attackBufferSize = Math.floor(ctx.sampleRate * 0.018);
  const noiseBuffer = ctx.createBuffer(1, attackBufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < attackBufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / attackBufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(1400, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume * 0.16, now);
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
  noise.stop(now + 0.025);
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
