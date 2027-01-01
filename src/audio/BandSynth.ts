import type { ChordBackingStyle, GuitarTone } from '../types/bass';
import { midiToFrequency } from '../utils/music';
import { getAmbienceSend, getAudioContext, getMasterInput } from './AudioManager';

let cachedPickBuffer: AudioBuffer | null = null;
const cachedDriveCurves = new Map<number, Float32Array<ArrayBuffer>>();

function getPickNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedPickBuffer && cachedPickBuffer.sampleRate === ctx.sampleRate) {
    return cachedPickBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.028);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.3);
  }
  cachedPickBuffer = buffer;
  return buffer;
}

function getDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const key = Math.round(amount * 10);
  const existing = cachedDriveCurves.get(key);
  if (existing) return existing;
  const curve = new Float32Array(new ArrayBuffer(512 * 4));
  const k = Math.max(0.5, amount);
  for (let i = 0; i < 512; i++) {
    const x = (i * 2) / 512 - 1;
    // 真空管風の非対称ソフトクリッピング（偶数次倍音が出て耳に痛い角が取れる）
    const shifted = x + 0.06 * x * x;
    curve[i] = Math.tanh(shifted * k) / Math.tanh(k * 1.06);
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
 * Web Audio API スタジオ品質リードギター音源
 * - neoclassical-shred: イングヴェイ風マーシャル・ハイゲイン＋ネックPU中音＋ステレオディレイ＆高速ビブラート
 * - citypop-strat: シティポップ風コーラス・クリーンストラト＋きらびやかなアタック
 * - jrock-lead: 現代J-ROCK / アニソン風の抜けるクランチ＆タイトリード
 * - rock-lead / blues-overdrive / funk-clean / slap-funk / clean-pop
 */
export function playLeadGuitarNote(
  midi: number,
  options: LeadGuitarPlayOptions = {}
): void {
  const ctx = getAudioContext();
  const master = getMasterInput();
  const ambience = getAmbienceSend();
  const now = options.when ?? ctx.currentTime;
  const tone: GuitarTone = options.tone ?? 'rock-lead';
  const durationSec = Math.max(0.08, options.durationSec ?? 0.42);
  const volume = options.volume ?? 0.22;
  const palmMute = Boolean(options.palmMute);
  const freq = midiToFrequency(midi);

  const isShred = tone === 'neoclassical-shred';
  const isJRock = tone === 'jrock-lead';
  const isCityPop = tone === 'citypop-strat';
  const isOverdrive = isShred || isJRock || tone === 'rock-lead' || tone === 'blues-overdrive';
  const isFunk = tone === 'funk-clean' || tone === 'slap-funk';

  const oscMain = ctx.createOscillator();
  const oscBody = ctx.createOscillator();

  if (isShred) {
    // Yngwie風：太く歌うストラト・フロントPU＋マーシャル倍音
    oscMain.type = 'sawtooth';
    oscBody.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(freq, now);
    oscBody.frequency.setValueAtTime(freq * 1.0042, now);
  } else if (isCityPop) {
    // シティポップ風：煌びやかなコーラス・ストラト
    oscMain.type = 'triangle';
    oscBody.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(freq * 0.9975, now);
    oscBody.frequency.setValueAtTime(freq * 1.0035, now);
  } else if (isJRock) {
    // 現代J-ROCK / アニソン：抜けの良いテレキャス・レスポールクランチ
    oscMain.type = 'sawtooth';
    oscBody.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, now);
    oscBody.frequency.setValueAtTime(freq * 1.0028, now);
  } else {
    oscMain.type = isOverdrive ? 'sawtooth' : isFunk ? 'triangle' : 'sawtooth';
    oscBody.type = isOverdrive ? 'triangle' : 'sine';
    oscMain.frequency.setValueAtTime(freq, now);
    oscBody.frequency.setValueAtTime(freq * (isOverdrive ? 1.003 : 2.0), now);
  }

  // チョーキング表現
  if (options.bend && options.bend !== 0) {
    const targetFreq = midiToFrequency(midi + options.bend);
    const bendTime = Math.min(0.16, durationSec * 0.42);
    oscMain.frequency.exponentialRampToValueAtTime(targetFreq, now + bendTime);
    const ratio = isShred ? 1.0042 : isCityPop ? 1.0035 : isOverdrive ? 1.003 : 2.0;
    oscBody.frequency.exponentialRampToValueAtTime(targetFreq * ratio, now + bendTime);
  }

  // 表現力のあるビブラート（ネオクラシカルは速く情熱的なワイドビブラート！）
  const vibMinDur = isShred ? 0.22 : 0.3;
  if (!palmMute && durationSec >= vibMinDur) {
    const vibOsc = ctx.createOscillator();
    const vibDepth = ctx.createGain();
    vibOsc.type = 'sine';
    vibOsc.frequency.setValueAtTime(
      isShred ? 6.4 : isCityPop ? 5.0 : tone === 'blues-overdrive' ? 5.8 : 5.4,
      now
    );
    const vibDelay = isShred ? 0.08 : 0.13;
    const vibAmount = isShred ? 0.0135 : isJRock ? 0.0095 : 0.0075;
    vibDepth.gain.setValueAtTime(0, now);
    vibDepth.gain.setValueAtTime(0, now + vibDelay);
    vibDepth.gain.linearRampToValueAtTime(
      freq * vibAmount,
      now + Math.min(0.28, durationSec * 0.65)
    );
    vibOsc.connect(vibDepth);
    vibDepth.connect(oscMain.frequency);
    vibDepth.connect(oscBody.frequency);
    vibOsc.start(now);
    vibOsc.stop(now + durationSec + 0.12);
  }

  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(
    isShred ? 0.62 : isCityPop ? 0.68 : isOverdrive ? 0.64 : isFunk ? 0.72 : 0.52,
    now
  );

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(
    isShred ? 0.52 : isCityPop ? 0.32 : isOverdrive ? 0.44 : isFunk ? 0.26 : 0.22,
    now
  );

  const shaper = ctx.createWaveShaper();
  const driveAmt = palmMute
    ? 2.8
    : isShred
      ? 6.4
      : isJRock
        ? 4.6
        : tone === 'rock-lead'
          ? 4.0
          : tone === 'blues-overdrive'
            ? 3.2
            : isCityPop
              ? 1.15
              : tone === 'slap-funk'
                ? 2.0
                : 1.3;
  shaper.curve = getDriveCurve(driveAmt);

  // ダイナミック・トーンフィルター
  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  const peakHz = palmMute
    ? 1150
    : isShred
      ? 4200
      : isJRock
        ? 4500
        : isCityPop
          ? 5200
          : isOverdrive
            ? 3600
            : isFunk
              ? 4400
              : 3400;
  const sustainHz = palmMute
    ? 600
    : isShred
      ? 2450
      : isJRock
        ? 2550
        : isCityPop
          ? 2400
          : tone === 'rock-lead'
            ? 2200
            : tone === 'blues-overdrive'
              ? 1850
              : isFunk
                ? 1950
                : 1800;
  toneFilter.frequency.setValueAtTime(peakHz, now);
  toneFilter.frequency.exponentialRampToValueAtTime(
    sustainHz,
    now + (palmMute ? 0.055 : isShred ? 0.12 : 0.16)
  );
  toneFilter.Q.setValueAtTime(isShred ? 2.1 : isOverdrive ? 1.7 : isCityPop ? 1.3 : 1.1, now);

  // ベース低音域を完全に分離するハイパス
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(isShred ? 290 : 255, now);

  // キャビネット＆ピックアップ固有のフォルマントピーク
  const cabPeak = ctx.createBiquadFilter();
  cabPeak.type = 'peaking';
  cabPeak.frequency.setValueAtTime(
    isShred ? 1380 : isJRock ? 2050 : isCityPop ? 2900 : isOverdrive ? 1680 : 2100,
    now
  );
  cabPeak.Q.setValueAtTime(isShred ? 1.35 : 1.1, now);
  cabPeak.gain.setValueAtTime(
    isShred ? 4.8 : isJRock ? 3.8 : isCityPop ? 3.2 : isOverdrive ? 3.4 : 2.0,
    now
  );

  // エンベロープ
  const env = ctx.createGain();
  const effectiveDur = palmMute ? Math.min(durationSec, 0.13) : durationSec;
  const attackTime = isShred ? 0.005 : isCityPop ? 0.006 : 0.008;
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(volume, now + attackTime);
  env.gain.exponentialRampToValueAtTime(
    volume * (isShred ? 0.82 : isOverdrive ? 0.72 : isCityPop ? 0.52 : isFunk ? 0.42 : 0.58),
    now + Math.min(0.095, effectiveDur * 0.38)
  );
  env.gain.setValueAtTime(
    volume * (isShred ? 0.76 : isOverdrive ? 0.65 : isCityPop ? 0.38 : isFunk ? 0.32 : 0.48),
    now + Math.max(0.05, effectiveDur * 0.82)
  );
  env.gain.exponentialRampToValueAtTime(0.0008, now + effectiveDur + 0.09);

  oscMain.connect(mainGain);
  oscBody.connect(bodyGain);
  mainGain.connect(shaper);
  bodyGain.connect(shaper);
  shaper.connect(toneFilter);
  toneFilter.connect(hp);
  hp.connect(cabPeak);
  cabPeak.connect(env);
  env.connect(master);

  // ステレオディレイ＆空間残響へセンド（これで一気にプロっぽい立体感！）
  const sendAmount = palmMute
    ? 0.08
    : isShred
      ? 0.42
      : isCityPop
        ? 0.38
        : isJRock
          ? 0.28
          : isOverdrive
            ? 0.24
            : 0.22;
  const wetSend = ctx.createGain();
  wetSend.gain.setValueAtTime(sendAmount, now);
  env.connect(wetSend);
  wetSend.connect(ambience);

  // ピック弦アタック
  const pick = ctx.createBufferSource();
  pick.buffer = getPickNoiseBuffer(ctx);
  const pickBp = ctx.createBiquadFilter();
  pickBp.type = 'bandpass';
  pickBp.frequency.setValueAtTime(isShred ? 3100 : isCityPop || isFunk ? 3600 : 2700, now);
  pickBp.Q.setValueAtTime(1.5, now);
  const pickGain = ctx.createGain();
  pickGain.gain.setValueAtTime(volume * (isShred ? 0.38 : isFunk || isCityPop ? 0.42 : 0.26), now);
  pick.connect(pickBp);
  pickBp.connect(pickGain);
  pickGain.connect(master);

  oscMain.start(now);
  oscBody.start(now);
  pick.start(now);

  const stopAt = now + effectiveDur + 0.11;
  oscMain.stop(stopAt);
  oscBody.stop(stopAt);
  pick.stop(now + 0.032);
}

export interface BackingChordOptions {
  when?: number;
  durationSec?: number;
  volume?: number;
  style?: ChordBackingStyle;
}

/**
 * スタジオ品質バッキング伴奏シンセ
 * - rhodes: シティポップ定番 Fender Rhodes エレピ（ベルタイン倍音＋温かい基音＋空間感）
 * - harpsichord: ネオクラシカル・バロック ハープシコード（煌びやかな撥弦アルペジオ）
 * - metal-chug: ズクズク刻むヘヴィメタル・ブリッジミュート・リフ
 * - synth-brass: 80sシティポップ / 現代J-POP 華やかなポリシンセ・ブラス
 * - power / strum / funk-stab / arpeggio / pad
 */
export function playBackingChord(
  midiNotes: number[],
  options: BackingChordOptions = {}
): void {
  if (midiNotes.length === 0) return;
  const ctx = getAudioContext();
  const master = getMasterInput();
  const ambience = getAmbienceSend();
  const now = options.when ?? ctx.currentTime;
  const style: ChordBackingStyle = options.style ?? 'strum';
  const durationSec = Math.max(0.1, options.durationSec ?? 0.8);
  const volume = options.volume ?? 0.14;

  // ======== 1. Fender Rhodes エレピ（シティポップ＆フュージョン最高峰） ========
  if (style === 'rhodes') {
    const busHp = ctx.createBiquadFilter();
    busHp.type = 'highpass';
    busHp.frequency.setValueAtTime(240, now);

    const busLp = ctx.createBiquadFilter();
    busLp.type = 'lowpass';
    busLp.frequency.setValueAtTime(3600, now);
    busLp.frequency.exponentialRampToValueAtTime(1600, now + Math.min(0.45, durationSec));

    const out = ctx.createGain();
    out.gain.setValueAtTime(volume * 1.15, now);

    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.32, now);

    busHp.connect(busLp);
    busLp.connect(out);
    out.connect(master);
    out.connect(wet);
    wet.connect(ambience);

    const perVoice = 0.88 / Math.sqrt(midiNotes.length);
    midiNotes.forEach((midi, idx) => {
      const startAt = now + idx * 0.011;
      const freq = midiToFrequency(midi);
      const dur = Math.max(0.24, durationSec);

      // 温かい基音
      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(freq, startAt);

      // 2倍音のウォームさ
      const warmOsc = ctx.createOscillator();
      warmOsc.type = 'triangle';
      warmOsc.frequency.setValueAtTime(freq * 1.0018, startAt);

      // Rhodes特有の「キラン♪」ベル・タイン倍音（3倍音が素早く減衰）
      const tineOsc = ctx.createOscillator();
      tineOsc.type = 'sine';
      tineOsc.frequency.setValueAtTime(freq * 3.0, startAt);

      const bodyEnv = ctx.createGain();
      bodyEnv.gain.setValueAtTime(0.0001, startAt);
      bodyEnv.gain.linearRampToValueAtTime(perVoice * 0.78, startAt + 0.008);
      bodyEnv.gain.exponentialRampToValueAtTime(perVoice * 0.42, startAt + Math.min(0.35, dur * 0.6));
      bodyEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + dur + 0.16);

      const warmEnv = ctx.createGain();
      warmEnv.gain.setValueAtTime(0.0001, startAt);
      warmEnv.gain.linearRampToValueAtTime(perVoice * 0.28, startAt + 0.01);
      warmEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + dur + 0.12);

      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, startAt);
      tineEnv.gain.linearRampToValueAtTime(perVoice * 0.24, startAt + 0.004);
      tineEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + Math.min(0.16, dur * 0.45));

      bodyOsc.connect(bodyEnv);
      warmOsc.connect(warmEnv);
      tineOsc.connect(tineEnv);
      bodyEnv.connect(busHp);
      warmEnv.connect(busHp);
      tineEnv.connect(busHp);

      bodyOsc.start(startAt);
      warmOsc.start(startAt);
      tineOsc.start(startAt);
      bodyOsc.stop(startAt + dur + 0.2);
      warmOsc.stop(startAt + dur + 0.16);
      tineOsc.stop(startAt + Math.min(0.2, dur) + 0.05);
    });
    return;
  }

  // ======== 2. バロック・ハープシコード（Yngwieネオクラシカル伴奏の要！） ========
  if (style === 'harpsichord') {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(360, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(5800, now);
    lp.frequency.exponentialRampToValueAtTime(2200, now + Math.min(0.32, durationSec));
    lp.Q.setValueAtTime(1.5, now);

    const out = ctx.createGain();
    out.gain.setValueAtTime(volume * 0.95, now);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.34, now);

    hp.connect(lp);
    lp.connect(out);
    out.connect(master);
    out.connect(wet);
    wet.connect(ambience);

    const perVoice = 0.85 / Math.sqrt(midiNotes.length);
    const arpStep = Math.min(0.022, durationSec / Math.max(4, midiNotes.length * 2));
    midiNotes.forEach((midi, idx) => {
      const startAt = now + idx * arpStep;
      const freq = midiToFrequency(midi);
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, startAt);

      const osc2 = ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(freq * 2, startAt);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, startAt);
      g1.gain.linearRampToValueAtTime(perVoice * 0.72, startAt + 0.003);
      g1.gain.exponentialRampToValueAtTime(perVoice * 0.16, startAt + Math.min(0.18, durationSec * 0.6));
      g1.gain.exponentialRampToValueAtTime(0.0008, startAt + durationSec + 0.08);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, startAt);
      g2.gain.linearRampToValueAtTime(perVoice * 0.22, startAt + 0.003);
      g2.gain.exponentialRampToValueAtTime(0.0008, startAt + Math.min(0.12, durationSec * 0.45));

      osc1.connect(g1);
      osc2.connect(g2);
      g1.connect(hp);
      g2.connect(hp);
      osc1.start(startAt);
      osc2.start(startAt);
      osc1.stop(startAt + durationSec + 0.12);
      osc2.stop(startAt + Math.min(0.16, durationSec) + 0.05);
    });
    return;
  }

  // ======== 3. 80s シティポップ / J-POP シンセブラス ========
  if (style === 'synth-brass') {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(260, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(650, now);
    lp.frequency.exponentialRampToValueAtTime(3600, now + 0.045);
    lp.frequency.exponentialRampToValueAtTime(1650, now + Math.min(0.35, durationSec));
    lp.Q.setValueAtTime(1.8, now);

    const out = ctx.createGain();
    out.gain.setValueAtTime(volume * 0.92, now);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.28, now);

    hp.connect(lp);
    lp.connect(out);
    out.connect(master);
    out.connect(wet);
    wet.connect(ambience);

    const perVoice = 0.78 / Math.sqrt(midiNotes.length);
    midiNotes.forEach((midi) => {
      const freq = midiToFrequency(midi);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'sawtooth';
      oscA.frequency.setValueAtTime(freq * 0.9965, now);
      oscB.frequency.setValueAtTime(freq * 1.0035, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(perVoice, now + 0.024);
      env.gain.setValueAtTime(perVoice * 0.76, now + Math.max(0.05, durationSec * 0.78));
      env.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.1);

      oscA.connect(env);
      oscB.connect(env);
      env.connect(hp);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + durationSec + 0.13);
      oscB.stop(now + durationSec + 0.13);
    });
    return;
  }

  // ======== 4. ギター系バッキング（power / metal-chug / funk-stab / strum / arpeggio / pad） ========
  const isMetalChug = style === 'metal-chug';
  const isPower = style === 'power' || isMetalChug;

  const busHp = ctx.createBiquadFilter();
  busHp.type = 'highpass';
  busHp.frequency.setValueAtTime(isPower ? 225 : 265, now);

  const busLp = ctx.createBiquadFilter();
  busLp.type = 'lowpass';
  if (style === 'funk-stab') {
    busLp.frequency.setValueAtTime(4600, now);
    busLp.frequency.exponentialRampToValueAtTime(980, now + 0.1);
    busLp.Q.setValueAtTime(3.4, now);
  } else if (isMetalChug) {
    busLp.frequency.setValueAtTime(2400, now);
    busLp.frequency.exponentialRampToValueAtTime(760, now + 0.085);
    busLp.Q.setValueAtTime(2.0, now);
  } else if (style === 'power') {
    busLp.frequency.setValueAtTime(3100, now);
    busLp.frequency.exponentialRampToValueAtTime(1650, now + 0.2);
    busLp.Q.setValueAtTime(1.3, now);
  } else if (style === 'pad') {
    busLp.frequency.setValueAtTime(1900, now);
    busLp.Q.setValueAtTime(0.7, now);
  } else {
    busLp.frequency.setValueAtTime(3600, now);
    busLp.frequency.exponentialRampToValueAtTime(1900, now + 0.24);
    busLp.Q.setValueAtTime(0.95, now);
  }

  const outGain = ctx.createGain();
  outGain.gain.setValueAtTime(volume, now);

  if (isPower) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDriveCurve(isMetalChug ? 5.2 : 3.5);
    busHp.connect(shaper);
    shaper.connect(busLp);
  } else {
    busHp.connect(busLp);
  }
  busLp.connect(outGain);
  outGain.connect(master);

  if (style === 'arpeggio' || style === 'pad' || style === 'strum') {
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(style === 'pad' ? 0.26 : 0.18, now);
    outGain.connect(wet);
    wet.connect(ambience);
  }

  const perVoiceGain = 0.88 / Math.sqrt(midiNotes.length);
  const strumStep =
    style === 'arpeggio'
      ? Math.min(0.1, durationSec / Math.max(3, midiNotes.length + 1))
      : style === 'funk-stab' || isMetalChug
        ? 0.005
        : style === 'pad'
          ? 0.004
          : 0.013;

  midiNotes.forEach((midi, idx) => {
    const startAt = now + idx * strumStep;
    const freq = midiToFrequency(midi);
    const osc = ctx.createOscillator();
    osc.type = isPower || style === 'funk-stab' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, startAt);

    const voiceEnv = ctx.createGain();
    const effectiveDur =
      style === 'funk-stab'
        ? Math.min(0.14, durationSec)
        : isMetalChug
          ? Math.min(0.16, durationSec)
          : style === 'arpeggio'
            ? Math.max(0.24, durationSec - idx * strumStep)
            : durationSec;

    const attack = style === 'pad' ? 0.032 : 0.005;
    voiceEnv.gain.setValueAtTime(0.0001, startAt);
    voiceEnv.gain.linearRampToValueAtTime(perVoiceGain, startAt + attack);
    if (style === 'funk-stab' || isMetalChug) {
      voiceEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + effectiveDur);
    } else if (style === 'pad') {
      voiceEnv.gain.setValueAtTime(perVoiceGain * 0.78, startAt + effectiveDur * 0.76);
      voiceEnv.gain.exponentialRampToValueAtTime(0.0008, startAt + effectiveDur + 0.14);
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
    osc.stop(startAt + effectiveDur + 0.15);
  });

  if (style === 'funk-stab' || isMetalChug) {
    const pick = ctx.createBufferSource();
    pick.buffer = getPickNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isMetalChug ? 2100 : 3000, now);
    bp.Q.setValueAtTime(1.5, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume * (isMetalChug ? 0.5 : 0.58), now);
    pick.connect(bp);
    bp.connect(g);
    g.connect(master);
    pick.start(now);
    pick.stop(now + 0.03);
  }
}
