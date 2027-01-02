import type { MissionRecord, PickguardStyle, UserProgress } from '../types/bass';

const STORAGE_KEY = 'bass-studio-progress-v2';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streakDays: 1,
  lastPracticeDate: null,
  missions: {},
  selectedFinishId: 'sunburst-3tone',
  selectedPickguard: 'tortoise',
  micSensitivity: 0.014,
  latencyOffsetMs: 35,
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
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      missions: parsed.missions ?? {},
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

export function recordMissionResult(
  prev: UserProgress,
  missionId: string,
  accuracy: number,
  bpm: number,
  score: number,
  baseXp: number
): { next: UserProgress; xpGained: number; stars: 1 | 2 | 3 } {
  const today = getTodayStr();
  let streakDays = prev.streakDays;

  if (prev.lastPracticeDate && prev.lastPracticeDate !== today) {
    const prevDate = new Date(`${prev.lastPracticeDate}T00:00:00`);
    const curDate = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((curDate.getTime() - prevDate.getTime()) / 86400000);
    if (diffDays === 1) streakDays = prev.streakDays + 1;
    else if (diffDays > 1) streakDays = 1;
  } else if (!prev.lastPracticeDate) {
    streakDays = 1;
  }

  const stars: 1 | 2 | 3 = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : 1;
  const existing: MissionRecord | undefined = prev.missions[missionId];
  const isFirstClear = !existing?.completed;
  const starBonus = stars === 3 ? 1.25 : stars === 2 ? 1.0 : 0.75;
  const xpGained = isFirstClear
    ? Math.round(baseXp * starBonus)
    : Math.max(15, Math.round(baseXp * 0.35 * starBonus));

  const updated: MissionRecord = {
    completed: true,
    stars: Math.max(existing?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, Math.round(accuracy)),
    bestBpm: Math.max(existing?.bestBpm ?? 0, Math.round(bpm)),
    bestScore: Math.max(existing?.bestScore ?? 0, Math.round(score)),
    plays: (existing?.plays ?? 0) + 1,
  };

  const next: UserProgress = {
    ...prev,
    xp: prev.xp + xpGained,
    streakDays,
    lastPracticeDate: today,
    missions: {
      ...prev.missions,
      [missionId]: updated,
    },
  };

  saveProgress(next);
  return { next, xpGained, stars };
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

export function updateAudioSettings(
  prev: UserProgress,
  patch: Partial<Pick<UserProgress, 'micSensitivity' | 'latencyOffsetMs'>>
): UserProgress {
  const next: UserProgress = {
    ...prev,
    ...patch,
  };
  saveProgress(next);
  return next;
}
