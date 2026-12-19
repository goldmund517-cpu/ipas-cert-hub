import { UserProgress } from '../types';

const STORAGE_KEY = 'little_monster_ipas_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  answered: {},
  wrongIds: [],
  bookmarkedIds: [],
  unfamiliarGlossaryIds: [],
  studySessions: [],
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      answered: parsed.answered ?? {},
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      unfamiliarGlossaryIds: Array.isArray(parsed.unfamiliarGlossaryIds) ? parsed.unfamiliarGlossaryIds : [],
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // 忽略儲存空間配額錯誤
  }
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: '小怪獸 iPAS 認證中心',
      developer: 'Vince Yang',
      data: progress,
    },
    null,
    2
  );
}
