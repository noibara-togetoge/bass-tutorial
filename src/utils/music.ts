import type { BassStringNumber } from '../types/bass';

export interface StringMeta {
  number: BassStringNumber;
  name: string;
  fullName: string;
  openMidi: number;
  openFreq: number;
  gaugePx: number;
}

export const BASS_STRINGS: Record<BassStringNumber, StringMeta> = {
  4: {
    number: 4,
    name: 'E',
    fullName: '4弦 (E)',
    openMidi: 28,
    openFreq: 41.2,
    gaugePx: 3.2,
  },
  3: {
    number: 3,
    name: 'A',
    fullName: '3弦 (A)',
    openMidi: 33,
    openFreq: 55.0,
    gaugePx: 2.5,
  },
  2: {
    number: 2,
    name: 'D',
    fullName: '2弦 (D)',
    openMidi: 38,
    openFreq: 73.42,
    gaugePx: 1.9,
  },
  1: {
    number: 1,
    name: 'G',
    fullName: '1弦 (G)',
    openMidi: 43,
    openFreq: 98.0,
    gaugePx: 1.4,
  },
};

/** TAB譜の上から下（1弦G → 2弦D → 3弦A → 4弦E） */
export const TAB_STRING_ORDER: BassStringNumber[] = [1, 2, 3, 4];

/** 太い弦から細い弦（4弦E → 3弦A → 2弦D → 1弦G） */
export const LOW_TO_HIGH_STRINGS: BassStringNumber[] = [4, 3, 2, 1];

export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const SOLFEGE_SHARP = [
  'ド',
  'ド♯',
  'レ',
  'レ♯',
  'ミ',
  'ファ',
  'ファ♯',
  'ソ',
  'ソ♯',
  'ラ',
  'ラ♯',
  'シ',
];

export function stringFretToMidi(stringNum: BassStringNumber, fret: number): number {
  return BASS_STRINGS[stringNum].openMidi + fret;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToShortNoteName(midi: number, preferFlats = false): string {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  return (preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[pc];
}

export function midiToSolfege(midi: number): string {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  return SOLFEGE_SHARP[pc];
}

export function pitchClassToName(pc: number, preferFlats = false): string {
  const norm = ((pc % 12) + 12) % 12;
  return (preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[norm];
}

export interface BassStaffPosition {
  /**
   * ヘ音記号（エレキベース8vb記譜）における五線譜上の段数
   * 0 = 第1線(G), 2 = 第2線(B), 4 = 第3線(D), 6 = 第4線(F), 8 = 第5線(A)
   * -2 = 下第1加線(E・4弦開放)
   */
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

// 基準：実音 G1 (MIDI 31) = オクターブ1 の diatonic 4 → 1 * 7 + 4 = 11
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

/**
 * ベースの指板上で、指定のMIDI音に最も近い自然なポジション（ローポジション優先）を返す
 */
export function midiToPreferredPosition(midi: number): {
  string: BassStringNumber;
  fret: number;
} {
  // 4弦(0〜4F), 3弦(0〜4F), 2弦(0〜4F), 1弦(0〜12F) を優先
  for (const s of LOW_TO_HIGH_STRINGS) {
    const fret = midi - BASS_STRINGS[s].openMidi;
    const maxFret = s === 1 ? 15 : 4;
    if (fret >= 0 && fret <= maxFret) {
      return { string: s, fret };
    }
  }
  const clamped = Math.max(28, Math.min(55, midi));
  return { string: 1, fret: Math.max(0, clamped - BASS_STRINGS[1].openMidi) };
}
