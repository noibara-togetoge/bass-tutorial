import type { ChordBackingStyle } from '../types/bass';
import { midiToFrequency } from '../utils/music';
import { getAmbienceSend, getAudioContext, getMasterInput } from './AudioManager';

export interface ChordPlayOptions {
  when?: number;
  durationSec?: number;
  volume?: number;
  style?: ChordBackingStyle;
}

/**
 * ベース練習専用のクリーン・コード伴奏シンセ
 * - リードメロディを一切鳴らさず、150Hz以下をハイパスカットしてベース音域と完全分離
 * - rhodes: 温かいエレクトリックピアノ
 * - clean-chord: 柔らかいストラム付きクリーンコード（ロック・ポップス向け）
 * - funk-stab: 歯切れの良い短めコードチャック（ファンク・ディスコ向け）
 * - organ-pad: ブルース・ソウルを支える控えめなドローバーオルガン
 */
export function playChordBacking(
  midiNotes: number[],
  options: ChordPlayOptions = {}
): void {
  if (midiNotes.length === 0) return;

  const ctx = getAudioContext();
  const master = getMasterInput();
  const ambience = getAmbienceSend();
  const now = options.when ?? ctx.currentTime;
  const style: ChordBackingStyle = options.style ?? 'rhodes';
  const durationSec = Math.max(0.12, options.durationSec ?? 1.2);
  const volume = Math.max(0, options.volume ?? 0.24);
  if (volume <= 0.002) return;

  // 全ボイス共通のローカット＆ローパスでベース帯域を邪魔しない
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(1.0, now);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(180, now);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(
    style === 'funk-stab' ? 2800 : style === 'clean-chord' ? 2400 : style === 'organ-pad' ? 1900 : 2200,
    now
  );

  const dryGain = ctx.createGain();
  dryGain.gain.setValueAtTime(0.88, now);

  const sendGain = ctx.createGain();
  sendGain.gain.setValueAtTime(style === 'funk-stab' ? 0.12 : 0.22, now);

  bus.connect(hp);
  hp.connect(lp);
  lp.connect(dryGain);
  dryGain.connect(master);
  lp.connect(sendGain);
  sendGain.connect(ambience);

  const perNoteVol = volume / Math.sqrt(midiNotes.length);

  midiNotes.forEach((midi, idx) => {
    const freq = midiToFrequency(midi);
    const strumDelay = style === 'clean-chord' ? idx * 0.014 : style === 'funk-stab' ? idx * 0.006 : idx * 0.008;
    const t0 = now + strumDelay;

    if (style === 'rhodes') {
      const oscMain = ctx.createOscillator();
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, t0);

      // エレピ特有の澄んだタイン（倍音）アタック
      const oscTine = ctx.createOscillator();
      oscTine.type = 'triangle';
      oscTine.frequency.setValueAtTime(freq * 2, t0);

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(perNoteVol * 0.26, t0);
      tineGain.gain.exponentialRampToValueAtTime(0.0005, t0 + Math.min(0.22, durationSec * 0.45));

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0005, t0);
      env.gain.linearRampToValueAtTime(perNoteVol * 0.9, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(perNoteVol * 0.42, t0 + Math.min(0.35, durationSec * 0.6));
      env.gain.exponentialRampToValueAtTime(0.0006, t0 + durationSec + 0.08);

      oscMain.connect(env);
      oscTine.connect(tineGain);
      tineGain.connect(bus);
      env.connect(bus);

      oscMain.start(t0);
      oscTine.start(t0);
      oscMain.stop(t0 + durationSec + 0.12);
      oscTine.stop(t0 + Math.min(0.28, durationSec + 0.05));
      return;
    }

    if (style === 'funk-stab') {
      const dur = Math.min(0.16, durationSec);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq, t0);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.24, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0005, t0);
      env.gain.linearRampToValueAtTime(perNoteVol * 0.95, t0 + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      osc.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(bus);

      osc.start(t0);
      osc2.start(t0);
      osc.stop(t0 + dur + 0.04);
      osc2.stop(t0 + dur + 0.04);
      return;
    }

    if (style === 'organ-pad') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t0);
      osc2.frequency.setValueAtTime(freq * 2, t0);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.22, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0005, t0);
      env.gain.linearRampToValueAtTime(perNoteVol * 0.65, t0 + 0.035);
      env.gain.setValueAtTime(perNoteVol * 0.56, t0 + Math.max(0.06, durationSec - 0.08));
      env.gain.exponentialRampToValueAtTime(0.0006, t0 + durationSec + 0.06);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(bus);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + durationSec + 0.1);
      osc2.stop(t0 + durationSec + 0.1);
      return;
    }

    // clean-chord（ロック・ポップス向けクリーンコード）
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);

    const oscBright = ctx.createOscillator();
    oscBright.type = 'sawtooth';
    oscBright.frequency.setValueAtTime(freq * 1.0015, t0);

    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.18, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0005, t0);
    env.gain.linearRampToValueAtTime(perNoteVol * 0.82, t0 + 0.01);
    env.gain.exponentialRampToValueAtTime(perNoteVol * 0.36, t0 + Math.min(0.4, durationSec * 0.6));
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + durationSec + 0.06);

    osc.connect(env);
    oscBright.connect(bGain);
    bGain.connect(env);
    env.connect(bus);

    osc.start(t0);
    oscBright.start(t0);
    osc.stop(t0 + durationSec + 0.1);
    oscBright.stop(t0 + durationSec + 0.1);
  });
}
