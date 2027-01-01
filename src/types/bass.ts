/**
 * 弦番号（日本のベース表記に完全一致）
 * 4 = 4弦 (E1・一番太い)
 * 3 = 3弦 (A1)
 * 2 = 2弦 (D2)
 * 1 = 1弦 (G2・一番細い)
 */
export type BassStringNumber = 4 | 3 | 2 | 1;

/**
 * 左手指番号
 * 0 = 開放弦（左手は押さえない）
 * 1 = 人差し指
 * 2 = 中指
 * 3 = 薬指
 * 4 = 小指
 */
export type FingerNumber = 0 | 1 | 2 | 3 | 4;

export type RightHandFinger = 'I' | 'M' | 'T' | 'P'; // Index, Middle, Thumb(Slap), Pop

export type NoteTechnique =
  | 'normal'
  | 'mute'
  | 'ghost'
  | 'accent'
  | 'hammer'
  | 'pull'
  | 'slide'
  | 'slap'
  | 'pop';

export interface NoteEvent {
  id: string;
  /** 曲の開始からの拍位置（0始まり、例: 0, 0.5, 1, 2...） */
  beat: number;
  /** 音の長さ（拍単位、例: 1 = 4分音符, 0.5 = 8分音符） */
  duration: number;
  string: BassStringNumber;
  fret: number;
  finger: FingerNumber;
  rightHand?: RightHandFinger;
  technique?: NoteTechnique;
  /** スライド元のフレット番号（technique === 'slide' の時に音を滑らかに繋ぐ） */
  slideFromFret?: number;
  label?: string;
}

export type GuitarTone =
  | 'rock-lead'
  | 'neoclassical-shred'
  | 'citypop-strat'
  | 'jrock-lead'
  | 'clean-pop'
  | 'funk-clean'
  | 'blues-overdrive'
  | 'slap-funk';

export type ChordBackingStyle =
  | 'power'
  | 'metal-chug'
  | 'harpsichord'
  | 'rhodes'
  | 'synth-brass'
  | 'strum'
  | 'funk-stab'
  | 'arpeggio'
  | 'pad';

export interface GuitarNoteEvent {
  id: string;
  beat: number;
  duration: number;
  midi: number;
  velocity?: number;
  /** 表現力のあるチョーキング（半音単位、例: 1〜2） */
  bend?: number;
  palmMute?: boolean;
}

export interface ChordEvent {
  beat: number;
  duration: number;
  symbol: string;
  /** ギター中音域のコードボイシング（MIDI 52〜72付近、ベース帯域と分離） */
  notes: number[];
  style?: ChordBackingStyle;
}

export type ScoreViewMode = 'highway' | 'tab' | 'staff-tab' | 'staff';

export type DrumGroove =
  | 'metronome'
  | 'steady4'
  | 'rock8'
  | 'neoclassical'
  | 'citypop'
  | 'jpop'
  | 'funk'
  | 'disco'
  | 'slap'
  | 'shuffle';

export type LessonKind =
  | 'explore-parts'
  | 'amp-setup'
  | 'tuner-quest'
  | 'posture-guide'
  | 'rhythm-play'
  | 'free-jam';

export interface ReadingGuide {
  title: string;
  points: string[];
}

export interface Lesson {
  id: string;
  worldId: number;
  order: number;
  title: string;
  subtitle: string;
  kind: LessonKind;
  isBoss?: boolean;
  xpReward: number;
  bpm: number;
  totalBeats: number;
  groove: DrumGroove;
  genre?: string;
  keyLabel?: string;
  /** フラット系のキー（Cm, Dm, Fm, Gm, Bb, Eb, Ab 等）では五線譜に ♭ 表記を優先する */
  preferFlats?: boolean;
  /** 曲の音楽的意図・バンドアンサンブルにおけるベースの役割 */
  songConcept?: string;
  /** このレッスンで推奨される初期譜面モード */
  recommendedViewMode?: ScoreViewMode;
  /** 読譜レッスンのミニ解説 */
  readingGuide?: ReadingGuide;
  /** バッキングギターの音色 */
  guitarTone?: GuitarTone;
  /** コード進行＆ギターバッキング */
  chords?: ChordEvent[];
  /** リードギターのメロディ／リフ */
  leadGuitar?: GuitarNoteEvent[];
  coachIntro: string;
  tips: string[];
  focusFrets?: [number, number];
  defaultCamera?: CameraPreset;
  notes: NoteEvent[];
}

export interface WorldDef {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  accentColor: string;
  locked?: boolean;
  comingSoonLabel?: string;
}

export type CameraPreset = 'player' | 'front' | 'neck' | 'full';

export type PracticeMode = 'demo' | 'mic' | 'keyboard';

export type JudgmentType = 'PERFECT' | 'GOOD' | 'MISS';

export interface PitchReading {
  frequency: number | null;
  midi: number | null;
  noteName: string | null;
  cents: number;
  rms: number;
  clarity: number;
  matchedString: BassStringNumber | null;
}

export interface BassFinish {
  id: string;
  name: string;
  subtitle: string;
  unlockLevel: number;
  bodyStyle: 'sunburst' | 'solid' | 'metallic';
  primaryColor: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  fretboardWood: 'rosewood' | 'maple';
  hardwareColor: 'chrome' | 'gold';
}

export type PickguardStyle = 'tortoise' | 'white-pearl' | 'matte-black' | 'mint-green';

export interface LessonRecord {
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestAccuracy: number;
  bestScore: number;
  plays: number;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastPracticeDate: string | null;
  lessons: Record<string, LessonRecord>;
  selectedFinishId: string;
  selectedPickguard: PickguardStyle;
  micSensitivity: number;
}
