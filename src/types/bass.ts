/**
 * 弦番号（4弦ベース標準）
 * 4 = 4弦 (E・一番太い)
 * 3 = 3弦 (A)
 * 2 = 2弦 (D)
 * 1 = 1弦 (G・一番細い)
 */
export type BassStringNumber = 4 | 3 | 2 | 1;

/**
 * 左手指番号
 * 0 = 開放弦
 * 1 = 人差し指, 2 = 中指, 3 = 薬指, 4 = 小指
 */
export type FingerNumber = 0 | 1 | 2 | 3 | 4;

export interface DrillNote {
  beat: number;
  duration: number;
  string: BassStringNumber;
  fret: number;
  finger?: FingerNumber;
}

export interface BasicDrill {
  id: string;
  title: string;
  subtitle: string;
  defaultBpm: number;
  totalBeats: number;
  fretRange: [number, number];
  tips: string[];
  notes: DrillNote[];
}

export interface FretMarker {
  string: BassStringNumber;
  fret: number;
  label?: string;
  role?: 'root' | 'active' | 'scale' | 'tone';
}
