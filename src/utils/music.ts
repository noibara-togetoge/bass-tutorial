import type { BassStringNumber, FingerNumber } from '../types/bass';

export interface StringMeta {
  number: BassStringNumber;
  name: string;
  fullName: string;
  openMidi: number;
  openFreq: number;
  color: string;
  glowColor: string;
  gaugeMm: number;
  keyHint: string;
  description: string;
}

export const BASS_STRINGS: Record<BassStringNumber, StringMeta> = {
  4: {
    number: 4,
    name: 'E',
    fullName: '4弦 (E1)',
    openMidi: 28,
    openFreq: 41.2034,
    color: '#FF5E5B',
    glowColor: 'rgba(255, 94, 91, 0.55)',
    gaugeMm: 2.65,
    keyHint: 'A',
    description: '一番太くて低い音（ドスの効いた土台）',
  },
  3: {
    number: 3,
    name: 'A',
    fullName: '3弦 (A1)',
    openMidi: 33,
    openFreq: 55.0,
    color: '#FFBE0B',
    glowColor: 'rgba(255, 190, 11, 0.55)',
    gaugeMm: 2.15,
    keyHint: 'S',
    description: 'ロックやポップスで一番出番が多い主役弦',
  },
  2: {
    number: 2,
    name: 'D',
    fullName: '2弦 (D2)',
    openMidi: 38,
    openFreq: 73.4162,
    color: '#00D2FF',
    glowColor: 'rgba(0, 210, 255, 0.55)',
    gaugeMm: 1.65,
    keyHint: 'D',
    description: 'メロディやオクターブで抜けてくる中音域',
  },
  1: {
    number: 1,
    name: 'G',
    fullName: '1弦 (G2)',
    openMidi: 43,
    openFreq: 97.9989,
    color: '#38F29C',
    glowColor: 'rgba(56, 242, 156, 0.55)',
    gaugeMm: 1.15,
    keyHint: 'F',
    description: '一番細くて明るい音（フィルやソロで大活躍）',
  },
};

/** TAB譜の上から下（1弦G → 2弦D → 3弦A → 4弦E） */
export const TAB_STRING_ORDER: BassStringNumber[] = [1, 2, 3, 4];

/** 物理的に一番太い4弦から細い1弦 */
export const LOW_TO_HIGH_STRINGS: BassStringNumber[] = [4, 3, 2, 1];

export const FINGER_META: Record<
  FingerNumber,
  { label: string; short: string; color: string; bg: string }
> = {
  0: { label: '開放弦', short: 'OPEN', color: '#E2E8F0', bg: '#334155' },
  1: { label: '人差し指', short: '1', color: '#38BDF8', bg: '#0369A1' },
  2: { label: '中指', short: '2', color: '#4ADE80', bg: '#15803D' },
  3: { label: '薬指', short: '3', color: '#FACC15', bg: '#A16207' },
  4: { label: '小指', short: '4', color: '#F472B6', bg: '#9D174D' },
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function stringFretToMidi(stringNum: BassStringNumber, fret: number): number {
  return BASS_STRINGS[stringNum].openMidi + fret;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function stringFretToFrequency(stringNum: BassStringNumber, fret: number): number {
  return midiToFrequency(stringFretToMidi(stringNum, fret));
}

export function frequencyToMidiFloat(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function midiToNoteName(midi: number): string {
  const rounded = Math.round(midi);
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return `${name}${octave}`;
}

export function midiToShortNoteName(midi: number): string {
  const rounded = Math.round(midi);
  return NOTE_NAMES[((rounded % 12) + 12) % 12];
}

export interface BassStaffPosition {
  /**
   * ヘ音記号（エレキベース実音1オクターブ下・8vb記譜）における五線譜上の段数。
   * 0 = 第1線 (実音G1 / 記譜G2)
   * 2 = 第2線 (B)
   * 4 = 第3線 (D・真ん中の線 = 2弦開放)
   * 6 = 第4線 (F・ヘ音記号の2つの点に挟まれた線)
   * 8 = 第5線 (A・一番上の線)
   * -2 = 下第1加線 (E・4弦開放)
   */
  diatonicStep: number;
  accidental: '#' | 'b' | null;
  letter: string;
  displayName: string;
  /** 必要な加線の diatonicStep 配列（例: [-2], [10, 12]） */
  ledgerLines: number[];
}

const SHARP_SEMITONE_MAP: { diatonic: number; letter: string; accidental: '#' | null }[] = [
  { diatonic: 0, letter: 'C', accidental: null },
  { diatonic: 0, letter: 'C', accidental: '#' },
  { diatonic: 1, letter: 'D', accidental: null },
  { diatonic: 1, letter: 'D', accidental: '#' },
  { diatonic: 2, letter: 'E', accidental: null },
  { diatonic: 3, letter: 'F', accidental: null },
  { diatonic: 3, letter: 'F', accidental: '#' },
  { diatonic: 4, letter: 'G', accidental: null },
  { diatonic: 4, letter: 'G', accidental: '#' },
  { diatonic: 5, letter: 'A', accidental: null },
  { diatonic: 5, letter: 'A', accidental: '#' },
  { diatonic: 6, letter: 'B', accidental: null },
];

const FLAT_SEMITONE_MAP: { diatonic: number; letter: string; accidental: 'b' | null }[] = [
  { diatonic: 0, letter: 'C', accidental: null },
  { diatonic: 1, letter: 'D', accidental: 'b' },
  { diatonic: 1, letter: 'D', accidental: null },
  { diatonic: 2, letter: 'E', accidental: 'b' },
  { diatonic: 2, letter: 'E', accidental: null },
  { diatonic: 3, letter: 'F', accidental: null },
  { diatonic: 4, letter: 'G', accidental: 'b' },
  { diatonic: 4, letter: 'G', accidental: null },
  { diatonic: 5, letter: 'A', accidental: 'b' },
  { diatonic: 5, letter: 'A', accidental: null },
  { diatonic: 6, letter: 'B', accidental: 'b' },
  { diatonic: 6, letter: 'B', accidental: null },
];

// 基準音：実音 G1 (MIDI 31) = オクターブ1 の diatonic 4 → 絶対ダイアトニック位置 = 1 * 7 + 4 = 11
const G1_ABS_DIATONIC = 11;

/**
 * ベース実音MIDIをヘ音記号（Bass Clef / 8vb標準ベース楽譜）上の音符位置に変換する
 */
export function midiToBassStaffPosition(
  midi: number,
  preferFlats = false
): BassStaffPosition {
  const rounded = Math.round(midi);
  const octave = Math.floor(rounded / 12) - 1;
  const pc = ((rounded % 12) + 12) % 12;
  const entry = preferFlats ? FLAT_SEMITONE_MAP[pc] : SHARP_SEMITONE_MAP[pc];
  const absDiatonic = octave * 7 + entry.diatonic;
  const diatonicStep = absDiatonic - G1_ABS_DIATONIC;

  const ledgerLines: number[] = [];
  if (diatonicStep <= -2) {
    for (let s = -2; s >= diatonicStep; s -= 2) {
      ledgerLines.push(s);
    }
  } else if (diatonicStep >= 10) {
    for (let s = 10; s <= diatonicStep; s += 2) {
      ledgerLines.push(s);
    }
  }

  return {
    diatonicStep,
    accidental: entry.accidental,
    letter: entry.letter,
    displayName: `${entry.letter}${entry.accidental === '#' ? '♯' : entry.accidental === 'b' ? '♭' : ''}`,
    ledgerLines,
  };
}

export function getCentsOffset(freq: number, targetMidi: number): number {
  const targetFreq = midiToFrequency(targetMidi);
  return Math.round(1200 * Math.log2(freq / targetFreq));
}

export function findNearestOpenBassString(freq: number): {
  string: BassStringNumber;
  cents: number;
} {
  let bestString: BassStringNumber = 4;
  let bestAbsCents = Infinity;
  let bestCents = 0;

  for (const s of LOW_TO_HIGH_STRINGS) {
    const meta = BASS_STRINGS[s];
    // ミニアンプでは基音(f0)より2倍音(2*f0)が強く出る場合があるため両方を考慮
    const directCents = 1200 * Math.log2(freq / meta.openFreq);
    const octaveDownCents = 1200 * Math.log2(freq / (meta.openFreq * 2));

    const candidates =
      Math.abs(directCents) <= Math.abs(octaveDownCents)
        ? directCents
        : // 2倍音として解釈するのは低音E/A付近(70Hz〜120Hz)で直接マッチしないとき限定
          s >= 3 && Math.abs(octaveDownCents) < 45 && Math.abs(directCents) > 250
          ? octaveDownCents
          : directCents;

    if (Math.abs(candidates) < bestAbsCents) {
      bestAbsCents = Math.abs(candidates);
      bestCents = Math.round(candidates);
      bestString = s;
    }
  }

  return { string: bestString, cents: bestCents };
}

/**
 * マイクで検出した周波数が、目標の音（弦・フレット）と一致しているか判定する。
 * ミニアンプ特有の2倍音検出（オクターブ上）も許容するベース特化ロジック。
 */
export function matchesTargetBassNote(
  detectedFreq: number | null,
  targetString: BassStringNumber,
  targetFret: number,
  toleranceCents = 65
): boolean {
  if (!detectedFreq || detectedFreq < 30 || detectedFreq > 450) return false;
  const targetFreq = stringFretToFrequency(targetString, targetFret);
  const diffFundamental = Math.abs(1200 * Math.log2(detectedFreq / targetFreq));
  const diffSecondHarmonic = Math.abs(1200 * Math.log2(detectedFreq / (targetFreq * 2)));
  return diffFundamental <= toleranceCents || diffSecondHarmonic <= toleranceCents;
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  const thresholds = [0, 120, 280, 480, 720, 1000, 1350, 1750, 2200, 2700, 3300, 4000];
  const titles = [
    'ベース見習い',
    'はじめての低音使い',
    'リズムの目覚め',
    'フレット探検家',
    'TAB譜リーダー',
    '8ビートの番人',
    '五線譜の開拓者',
    'グルーヴ職人',
    'ボトムエンドの覇者',
    'セッション・ベーシスト',
    'ローエンド・マスター',
    'ベース・レジェンド',
  ];

  let level = 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) {
      level = i + 1;
    }
  }

  const base = thresholds[level - 1] ?? 0;
  const next = thresholds[level] ?? base + 700;
  const currentLevelXp = xp - base;
  const needed = Math.max(1, next - base);

  return {
    level,
    title: titles[Math.min(level - 1, titles.length - 1)],
    currentLevelXp,
    nextLevelXp: needed,
    progress: Math.min(1, currentLevelXp / needed),
  };
}
