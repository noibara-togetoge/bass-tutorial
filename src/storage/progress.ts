import type { LessonRecord, PickguardStyle, UserProgress } from '../types/bass';

const STORAGE_KEY = 'bass-tutorial-progress-v1';
const LEGACY_STORAGE_KEY = 'bass-quest-progress-v1';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streakDays: 1,
  lastPracticeDate: null,
  lessons: {},
  selectedFinishId: 'sunburst-3tone',
  selectedPickguard: 'tortoise',
  micSensitivity: 0.015,
};

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadProgress(): UserProgress {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      lessons: parsed.lessons ?? {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function recordLessonResult(
  prev: UserProgress,
  lessonId: string,
  stars: 1 | 2 | 3,
  accuracy: number,
  score: number,
  baseXp: number
): { next: UserProgress; xpGained: number } {
  const today = getTodayStr();
  let streakDays = prev.streakDays;

  if (prev.lastPracticeDate && prev.lastPracticeDate !== today) {
    const prevDate = new Date(`${prev.lastPracticeDate}T00:00:00`);
    const curDate = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((curDate.getTime() - prevDate.getTime()) / 86400000);
    if (diffDays === 1) {
      streakDays = prev.streakDays + 1;
    } else if (diffDays > 1) {
      streakDays = 1;
    }
  } else if (!prev.lastPracticeDate) {
    streakDays = 1;
  }

  const existing: LessonRecord | undefined = prev.lessons[lessonId];
  const isFirstClear = !existing?.completed;
  const starBonus = stars === 3 ? 1.25 : stars === 2 ? 1.0 : 0.75;
  const xpGained = isFirstClear
    ? Math.round(baseXp * starBonus)
    : Math.max(15, Math.round(baseXp * 0.3 * starBonus));

  const updatedRecord: LessonRecord = {
    completed: true,
    stars: Math.max(existing?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, Math.round(accuracy)),
    bestScore: Math.max(existing?.bestScore ?? 0, Math.round(score)),
    plays: (existing?.plays ?? 0) + 1,
  };

  const next: UserProgress = {
    ...prev,
    xp: prev.xp + xpGained,
    streakDays,
    lastPracticeDate: today,
    lessons: {
      ...prev.lessons,
      [lessonId]: updatedRecord,
    },
  };

  saveProgress(next);
  return { next, xpGained };
}

export function updateCosmetics(
  prev: UserProgress,
  finishId: string,
  pickguard: PickguardStyle
): UserProgress {
  const next: UserProgress = {
    ...prev,
    selectedFinishId: finishId,
    selectedPickguard: pickguard,
  };
  saveProgress(next);
  return next;
}

export function updateMicSensitivity(prev: UserProgress, sensitivity: number): UserProgress {
  const next: UserProgress = {
    ...prev,
    micSensitivity: sensitivity,
  };
  saveProgress(next);
  return next;
}
