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
 * 1 = 人差し指, 2 = 中指, 3 = 薬指, 4 = 小指
 */
export type FingerNumber = 0 | 1 | 2 | 3 | 4;

export type RightHandFinger = 'I' | 'M' | 'T' | 'P';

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
  /** 開始からの拍位置（0始まり、例: 0, 0.5, 1, 2...） */
  beat: number;
  /** 音の長さ（拍単位） */
  duration: number;
  string: BassStringNumber;
  fret: number;
  finger: FingerNumber;
  rightHand?: RightHandFinger;
  technique?: NoteTechnique;
  slideFromFret?: number;
  label?: string;
}

export type ChordQuality = 'maj' | 'min' | 'dom7' | 'maj7' | 'min7' | '5';

export type ChordBackingStyle = 'rhodes' | 'clean-chord' | 'funk-stab' | 'organ-pad';

export interface ChordStep {
  /** コードルート音のピッチクラス (0=C, 1=C#, ..., 11=B) */
  rootPc: number;
  quality: ChordQuality;
  /** このコードが続く拍数（通常4拍=1小節） */
  beats: number;
  /** 任意のコード記号オーバーライド */
  symbol?: string;
}

export interface ChordEvent {
  beat: number;
  duration: number;
  symbol: string;
  rootPc: number;
  quality: ChordQuality;
  /** 中音域のコードボイシング（MIDI 52〜71、ベース帯域と分離） */
  notes: number[];
  style: ChordBackingStyle;
}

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

export type ScaleType =
  | 'major'
  | 'minor'
  | 'dorian'
  | 'mixolydian'
  | 'minor-pentatonic'
  | 'major-pentatonic'
  | 'blues';

export type BassPatternId =
  | 'open-rock-8th'
  | 'root-quarter'
  | 'root-8th'
  | 'root-fifth'
  | 'octave-disco'
  | 'staccato-funk'
  | 'blues-shuffle'
  | 'blues-walk'
  | 'mellow-2feel'
  | 'chromatic-spider'
  | 'penta-groove';

export interface MissionStage {
  id: number;
  title: string;
  subtitle: string;
  accentColor: string;
}

export interface MissionDef {
  id: string;
  stageId: number;
  order: number;
  title: string;
  subtitle: string;
  /** 初期キーのピッチクラス (0=C..11=B) — すべてCにせず多様なキーを設定 */
  keyPc: number;
  scaleType: ScaleType;
  preferFlats?: boolean;
  defaultBpm: number;
  groove: DrumGroove;
  backingStyle: ChordBackingStyle;
  patternId: BassPatternId;
  /** 相対度数またはピッチクラス指定の進行（移調は keyPc オフセットで自動追従） */
  progression: {
    /** keyPc からの半音オフセット（例: IV=+5, V=+7, bVII=+10） */
    semitoneOffset: number;
    quality: ChordQuality;
    beats: number;
  }[];
  /** 推奨ポジションの目安フレット（0 = 開放優先） */
  anchorFret?: number;
  /** 1行の練習ポイント（長文にしない） */
  quickHint: string;
  defaultCamera?: CameraPreset;
  xpReward: number;
}

export interface GeneratedSession {
  id: string;
  title: string;
  subtitle: string;
  keyLabel: string;
  preferFlats: boolean;
  bpm: number;
  totalBeats: number;
  groove: DrumGroove;
  backingStyle: ChordBackingStyle;
  quickHint: string;
  defaultCamera: CameraPreset;
  xpReward: number;
  notes: NoteEvent[];
  chords: ChordEvent[];
  isMidiImport?: boolean;
}

export type CameraPreset = 'player' | 'front' | 'neck' | 'full';

export type PracticePlayMode = 'wait' | 'session' | 'guide';

export type JudgmentType = 'PERFECT' | 'GOOD' | 'MISS';

export interface PitchReading {
  frequency: number | null;
  midi: number | null;
  noteName: string | null;
  cents: number;
  rms: number;
  clarity: number;
  /** 直前フレームからの音量立ち上がり量（オンセット判定用） */
  attack: number;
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

export interface MissionRecord {
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestAccuracy: number;
  bestBpm: number;
  bestScore: number;
  plays: number;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastPracticeDate: string | null;
  missions: Record<string, MissionRecord>;
  selectedFinishId: string;
  selectedPickguard: PickguardStyle;
  micSensitivity: number;
  latencyOffsetMs: number;
}

export interface FretMarker {
  string: BassStringNumber;
  fret: number;
  label?: string;
  role?: 'root' | 'active' | 'scale' | 'tone';
}
