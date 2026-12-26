import type { LessonRecord, PickguardStyle, UserProgress } from '../types/bass';
import { BASS_FINISHES, PICKGUARD_OPTIONS } from '../data/finishes';
import { DEFAULT_PROGRESS } from './progress';

/**
 * セーブデータをJSON形式でエクスポート
 */
export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'bass-tutorial',
      version: 1,
      exportedAt: new Date().toISOString(),
      progress,
    },
    null,
    2
  );
}

/**
 * JSON形式のセーブデータを検証してインポート
 */
export function importProgressJson(jsonText: string): UserProgress {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('JSONの形式が正しくありません。カッコやカンマを確認してください。');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('セーブデータが見つかりません。');
  }

  const root = parsed as Record<string, unknown>;
  const raw = (root.progress && typeof root.progress === 'object'
    ? root.progress
    : root) as Partial<UserProgress>;

  if (typeof raw.xp !== 'number' || Number.isNaN(raw.xp)) {
    throw new Error('bass-tutorial のセーブデータ形式と一致しません（xpが見つかりません）。');
  }

  const validFinish = BASS_FINISHES.some((f) => f.id === raw.selectedFinishId)
    ? (raw.selectedFinishId as string)
    : DEFAULT_PROGRESS.selectedFinishId;

  const validPickguard = PICKGUARD_OPTIONS.some((p) => p.id === raw.selectedPickguard)
    ? (raw.selectedPickguard as PickguardStyle)
    : DEFAULT_PROGRESS.selectedPickguard;

  const cleanLessons: Record<string, LessonRecord> = {};
  if (raw.lessons && typeof raw.lessons === 'object') {
    for (const [id, rec] of Object.entries(raw.lessons)) {
      if (rec && typeof rec === 'object') {
        cleanLessons[id] = {
          completed: Boolean(rec.completed),
          stars: Math.max(0, Math.min(3, Number(rec.stars ?? 0))) as 0 | 1 | 2 | 3,
          bestAccuracy: Math.max(0, Math.min(100, Number(rec.bestAccuracy ?? 0))),
          bestScore: Math.max(0, Number(rec.bestScore ?? 0)),
          plays: Math.max(0, Number(rec.plays ?? 0)),
        };
      }
    }
  }

  return {
    xp: Math.max(0, Math.round(raw.xp)),
    streakDays: Math.max(1, Math.round(Number(raw.streakDays ?? 1))),
    lastPracticeDate: typeof raw.lastPracticeDate === 'string' ? raw.lastPracticeDate : null,
    lessons: cleanLessons,
    selectedFinishId: validFinish,
    selectedPickguard: validPickguard,
    micSensitivity: Math.max(
      0.005,
      Math.min(0.08, Number(raw.micSensitivity ?? DEFAULT_PROGRESS.micSensitivity))
    ),
  };
}
