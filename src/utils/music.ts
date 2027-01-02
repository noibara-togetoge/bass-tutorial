import type {
  BassStringNumber,
  ChordQuality,
  FingerNumber,
  PitchReading,
  ScaleType,
} from '../types/bass';

export interface StringMeta {
  number: BassStringNumber;
  name: string;
  fullName: string;
  openMidi: number;
  openFreq: number;
  gaugePx: number;
  gaugeMm: number;
  color: string;
}

export const BASS_STRINGS: Record<BassStringNumber, StringMeta> = {
  4: {
    number: 4,
    name: 'E',
    fullName: '4弦 (E)',
    openMidi: 28,
    openFreq: 41.2,
    gaugePx: 3.2,
    gaugeMm: 2.67,
    color: '#F43F5E', // Rose
  },
  3: {
    number: 3,
    name: 'A',
    fullName: '3弦 (A)',
    openMidi: 33,
    openFreq: 55.0,
    gaugePx: 2.5,
    gaugeMm: 2.16,
    color: '#F59E0B', // Amber
  },
  2: {
    number: 2,
    name: 'D',
    fullName: '2弦 (D)',
    openMidi: 38,
    openFreq: 73.42,
    gaugePx: 1.9,
    gaugeMm: 1.65,
    color: '#38BDF8', // Sky
  },
  1: {
    number: 1,
    name: 'G',
    fullName: '1弦 (G)',
    openMidi: 43,
    openFreq: 98.0,
    gaugePx: 1.4,
    gaugeMm: 1.14,
    color: '#34D399', // Emerald
  },
};

export const FINGER_META: Record<
  FingerNumber,
  { name: string; short: string; color: string }
> = {
  0: { name: '開放弦', short: '開放', color: '#94A3B8' },
  1: { name: '人差し指', short: '1指', color: '#38BDF8' },
  2: { name: '中指', short: '2指', color: '#34D399' },
  3: { name: '薬指', short: '3指', color: '#F59E0B' },
  4: { name: '小指', short: '4指', color: '#F472B6' },
};

/** TAB譜の上から下（1弦G → 2弦D → 3弦A → 4弦E） */
export const TAB_STRING_ORDER: BassStringNumber[] = [1, 2, 3, 4];

/** 太い弦から細い弦（4弦E → 3弦A → 2弦D → 1弦G） */
export const LOW_TO_HIGH_STRINGS: BassStringNumber[] = [4, 3, 2, 1];

export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

/** 12キー選択肢（ベースでよく使う実用キー順） */
export const KEY_OPTIONS: { pc: number; label: string; preferFlats: boolean }[] = [
  { pc: 4, label: 'E', preferFlats: false },
  { pc: 9, label: 'A', preferFlats: false },
  { pc: 2, label: 'D', preferFlats: false },
  { pc: 7, label: 'G', preferFlats: false },
  { pc: 11, label: 'B', preferFlats: false },
  { pc: 6, label: 'F#', preferFlats: false },
  { pc: 5, label: 'F', preferFlats: true },
  { pc: 10, label: 'Bb', preferFlats: true },
  { pc: 3, label: 'Eb', preferFlats: true },
  { pc: 8, label: 'Ab', preferFlats: true },
  { pc: 1, label: 'Db', preferFlats: true },
  { pc: 0, label: 'C', preferFlats: false },
];

export const SCALE_INTERVALS: Record<ScaleType, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  'minor-pentatonic': [0, 3, 5, 7, 10],
  'major-pentatonic': [0, 2, 4, 7, 9],
  blues: [0, 3, 5, 6, 7, 10],
};

export const SCALE_LABELS: Record<ScaleType, string> = {
  major: 'Major',
  minor: 'Minor',
  dorian: 'Dorian',
  mixolydian: 'Mixolydian',
  'minor-pentatonic': 'Minor Pentatonic',
  'major-pentatonic': 'Major Pentatonic',
  blues: 'Blues',
};

export function stringFretToMidi(stringNum: BassStringNumber, fret: number): number {
  return BASS_STRINGS[stringNum].openMidi + fret;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToMidiFloat(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function getCentsOffset(freq: number, targetMidi: number): number {
  const targetFreq = midiToFrequency(targetMidi);
  return Math.round(1200 * Math.log2(freq / targetFreq));
}

export function midiToNoteName(midi: number, preferFlats = false): string {
  const rounded = Math.round(midi);
  const pc = ((rounded % 12) + 12) % 12;
  const octave = Math.floor(rounded / 12) - 1;
  return `${(preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[pc]}${octave}`;
}

export function midiToShortNoteName(midi: number, preferFlats = false): string {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  return (preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[pc];
}

export function pitchClassToName(pc: number, preferFlats = false): string {
  const norm = ((pc % 12) + 12) % 12;
  return (preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[norm];
}

export function formatChordSymbol(
  rootPc: number,
  quality: ChordQuality,
  preferFlats = false
): string {
  const root = pitchClassToName(rootPc, preferFlats);
  switch (quality) {
    case 'maj':
      return root;
    case 'min':
      return `${root}m`;
    case 'dom7':
      return `${root}7`;
    case 'maj7':
      return `${root}maj7`;
    case 'min7':
      return `${root}m7`;
    case '5':
      return `${root}5`;
  }
}

/**
 * ベースの低音域（MIDI 28〜50）と被らない中音域（MIDI 52〜71）に収まる
 * 心地よいコードボイシングを生成する（リードではなく純粋なコード伴奏用）
 */
export function buildChordVoicing(rootPc: number, quality: ChordQuality): number[] {
  const normRoot = ((rootPc % 12) + 12) % 12;
  // ルートを E3 (52) 〜 D#4 (63) の中音域へ配置
  let base = 52 + ((normRoot - 4 + 12) % 12);
  if (base > 62) base -= 12;

  switch (quality) {
    case 'maj':
      return [base, base + 4, base + 7];
    case 'min':
      return [base, base + 3, base + 7];
    case 'dom7':
      return [base, base + 4, base + 7, base + 10];
    case 'maj7':
      return [base, base + 4, base + 7, base + 11];
    case 'min7':
      return [base, base + 3, base + 7, base + 10];
    case '5':
      return [base, base + 7, base + 12];
  }
}

export function getScalePitchClasses(rootPc: number, scaleType: ScaleType): number[] {
  const norm = ((rootPc % 12) + 12) % 12;
  return SCALE_INTERVALS[scaleType].map((iv) => (norm + iv) % 12);
}

/**
 * 最も近い開放弦を返す（倍音も考慮してスマホマイクでのチューナー安定性を向上）
 */
export function findNearestOpenBassString(freq: number): {
  string: BassStringNumber;
  cents: number;
} {
  let bestString: BassStringNumber = 4;
  let bestAbsCents = Infinity;
  let bestCents = 0;

  for (const s of LOW_TO_HIGH_STRINGS) {
    const f0 = BASS_STRINGS[s].openFreq;
    const candidates = [
      Math.round(1200 * Math.log2(freq / f0)),
      Math.round(1200 * Math.log2(freq / (f0 * 2))),
    ];
    for (const c of candidates) {
      if (Math.abs(c) < bestAbsCents) {
        bestAbsCents = Math.abs(c);
        bestCents = c;
        bestString = s;
      }
    }
  }
  return { string: bestString, cents: bestCents };
}

/**
 * スマホ・PCマイクでのベース音程マッチング
 * - 基本波の完全一致（±48セント以内）
 * - 第2倍音（+12半音＝オクターブ上）：スマホマイクで4弦・3弦の低音が倍音として拾われる現象を吸収
 * - 4弦超低音域（E1〜B1, MIDI 28〜35）では第3倍音（+19半音）も許容
 */
export function matchBassPitch(
  reading: PitchReading,
  targetMidi: number,
  toleranceCents = 52
): { matched: boolean; centsDiff: number; harmonic: 1 | 2 | 3 } {
  if (!reading.frequency || reading.clarity < 0.58) {
    return { matched: false, centsDiff: 999, harmonic: 1 };
  }

  const targetFreq = midiToFrequency(targetMidi);

  const c1 = 1200 * Math.log2(reading.frequency / targetFreq);
  if (Math.abs(c1) <= toleranceCents) {
    return { matched: true, centsDiff: Math.round(c1), harmonic: 1 };
  }

  const c2 = 1200 * Math.log2(reading.frequency / (targetFreq * 2));
  if (Math.abs(c2) <= toleranceCents) {
    return { matched: true, centsDiff: Math.round(c2), harmonic: 2 };
  }

  if (targetMidi <= 36) {
    const c3 = 1200 * Math.log2(reading.frequency / (targetFreq * 3));
    if (Math.abs(c3) <= toleranceCents - 6) {
      return { matched: true, centsDiff: Math.round(c3), harmonic: 3 };
    }
  }

  return { matched: false, centsDiff: Math.round(c1), harmonic: 1 };
}

/**
 * 指定のMIDI音に対し、アンカーフレット付近で最も弾きやすい弦・フレット・指番号を返す
 */
export function midiToBassPosition(
  midi: number,
  anchorFret = 0,
  allowOpen = true
): { string: BassStringNumber; fret: number; finger: FingerNumber } {
  const clampedMidi = Math.max(28, Math.min(62, Math.round(midi)));

  // 開放弦が自然で許可されていれば優先
  if (allowOpen && anchorFret <= 3) {
    for (const s of LOW_TO_HIGH_STRINGS) {
      if (BASS_STRINGS[s].openMidi === clampedMidi) {
        return { string: s, fret: 0, finger: 0 };
      }
    }
  }

  let best: { string: BassStringNumber; fret: number; score: number } | null = null;
  for (const s of LOW_TO_HIGH_STRINGS) {
    const fret = clampedMidi - BASS_STRINGS[s].openMidi;
    if (fret < 0 || fret > 19) continue;
    if (!allowOpen && fret === 0) continue;

    // アンカーフレットからの距離が近く、極端にハイフレットにならない位置を優先
    const dist = Math.abs(fret - Math.max(1, anchorFret));
    const stretchPenalty = fret < anchorFret ? (anchorFret - fret) * 1.4 : 0;
    const highFretPenalty = fret > 12 ? (fret - 12) * 1.2 : 0;
    const openBonus = fret === 0 ? -0.4 : 0;
    const score = dist + stretchPenalty + highFretPenalty + openBonus;

    if (!best || score < best.score) {
      best = { string: s, fret, score };
    }
  }

  const chosen = best ?? {
    string: 1 as BassStringNumber,
    fret: Math.max(0, clampedMidi - BASS_STRINGS[1].openMidi),
  };

  let finger: FingerNumber = 0;
  if (chosen.fret === 0) {
    finger = 0;
  } else {
    const baseFret = anchorFret > 0 ? anchorFret : Math.max(1, chosen.fret <= 4 ? 1 : chosen.fret - 1);
    const offset = chosen.fret - baseFret;
    if (offset <= 0) finger = 1;
    else if (offset === 1) finger = 2;
    else if (offset === 2) finger = 3;
    else finger = 4;
  }

  return { string: chosen.string, fret: chosen.fret, finger };
}

/**
 * ベース音域（E1=28 〜 D3=50）で指定ピッチクラスの基準MIDI音を返す
 */
export function pitchClassToBassRootMidi(pc: number, minMidi = 28): number {
  const norm = ((pc % 12) + 12) % 12;
  let midi = 24 + norm; // C1=24 .. B1=35
  while (midi < minMidi) midi += 12;
  return midi;
}

/** ユーザーXPからレベルと進捗を計算 */
export function getLevelInfo(xp: number): {
  level: number;
  currentXpInLevel: number;
  neededForNext: number;
  percent: number;
} {
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 120;
  while (remaining >= needed && level < 20) {
    remaining -= needed;
    level++;
    needed = Math.round(120 + (level - 1) * 55);
  }
  return {
    level,
    currentXpInLevel: remaining,
    neededForNext: needed,
    percent: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export interface BassStaffPosition {
  diatonicStep: number;
  accidental: '#' | 'b' | null;
  letter: string;
  displayName: string;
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

const G1_ABS_DIATONIC = 11;

export function midiToBassStaffPosition(midi: number, preferFlats = false): BassStaffPosition {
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
