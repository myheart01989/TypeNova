import type { UserProgress, UserSettings } from '../types';

export const STORAGE_KEY = 'typenova_progress_v1';
const LEGACY_STORAGE_KEY = 'typemaster_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  soundEffects: true,
  keyboardSounds: false,
  fontSize: 'medium',
  difficulty: 'medium',
  defaultTestDuration: 60,
  dailyGoalMinutes: 15,
  targetAccuracy: 95,
  targetWpm: 35,
  language: 'en-US',
  showVirtualKeyboard: true,
  showHandGuide: true,
  beginnerMode: true,
  sidebarCollapsed: false,
};

export function createInitialProgress(): UserProgress {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    version: 1,
    profileName: 'Learner',
    onboardingCompleted: false,
    createdAt: new Date().toISOString(),
    xp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    totalPracticeSeconds: 0,
    lessonCompletions: {},
    history: [],
    gameRecords: {},
    dailyChallengeRecords: {},
    dailyActivity: {},
    keyMistakes: {},
    keyAttempts: {},
    pairMistakes: {},
    unlockedAchievements: {},
    notifications: [
      {
        id: 'welcome-tip',
        title: 'Welcome to TypeNova',
        message: 'Start with Level 1 to learn finger placement on the home row, or take a quick 30-second test.',
        timestamp: new Date().toISOString(),
        read: false,
        kind: 'tip',
      },
    ],
    settings: {
      ...DEFAULT_SETTINGS,
      theme: prefersDark ? 'dark' : 'light',
    },
    lastLessonId: 'l1-1',
    goalCompletedDates: {},
  };
}

function normalizeProgress(raw: Partial<UserProgress>): UserProgress {
  const base = createInitialProgress();
  const settings: UserSettings = {
    ...base.settings,
    ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}),
  };
  if (settings.theme !== 'light' && settings.theme !== 'dark') settings.theme = 'light';
  if (!['small', 'medium', 'large'].includes(settings.fontSize)) settings.fontSize = 'medium';
  if (!['easy', 'medium', 'hard', 'expert'].includes(settings.difficulty)) settings.difficulty = 'medium';
  if (![15, 30, 60, 120, 300, 600].includes(settings.defaultTestDuration)) settings.defaultTestDuration = 60;
  if (!Number.isFinite(settings.dailyGoalMinutes) || settings.dailyGoalMinutes < 5 || settings.dailyGoalMinutes > 120) {
    settings.dailyGoalMinutes = 15;
  }
  if (!Number.isFinite(settings.targetAccuracy) || settings.targetAccuracy < 80 || settings.targetAccuracy > 100) {
    settings.targetAccuracy = 95;
  }
  if (!Number.isFinite(settings.targetWpm) || settings.targetWpm < 10 || settings.targetWpm > 150) {
    settings.targetWpm = 35;
  }

  return {
    version: 1,
    profileName: typeof raw.profileName === 'string' && raw.profileName.trim() ? raw.profileName.trim().slice(0, 40) : 'Learner',
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : base.createdAt,
    xp: Number.isFinite(Number(raw.xp)) ? Math.max(0, Number(raw.xp)) : 0,
    currentStreak: Number.isFinite(Number(raw.currentStreak)) ? Math.max(0, Number(raw.currentStreak)) : 0,
    longestStreak: Number.isFinite(Number(raw.longestStreak)) ? Math.max(0, Number(raw.longestStreak)) : 0,
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : null,
    totalPracticeSeconds: Number.isFinite(Number(raw.totalPracticeSeconds)) ? Math.max(0, Number(raw.totalPracticeSeconds)) : 0,
    lessonCompletions: raw.lessonCompletions && typeof raw.lessonCompletions === 'object' ? raw.lessonCompletions : {},
    history: Array.isArray(raw.history) ? raw.history.slice(-500) : [],
    gameRecords: raw.gameRecords && typeof raw.gameRecords === 'object' ? raw.gameRecords : {},
    dailyChallengeRecords: raw.dailyChallengeRecords && typeof raw.dailyChallengeRecords === 'object' ? raw.dailyChallengeRecords : {},
    dailyActivity: raw.dailyActivity && typeof raw.dailyActivity === 'object' ? raw.dailyActivity : {},
    keyMistakes: raw.keyMistakes && typeof raw.keyMistakes === 'object' ? raw.keyMistakes : {},
    keyAttempts: raw.keyAttempts && typeof raw.keyAttempts === 'object' ? raw.keyAttempts : {},
    pairMistakes: raw.pairMistakes && typeof raw.pairMistakes === 'object' ? raw.pairMistakes : {},
    unlockedAchievements: raw.unlockedAchievements && typeof raw.unlockedAchievements === 'object' ? raw.unlockedAchievements : {},
    notifications: Array.isArray(raw.notifications) ? raw.notifications.slice(0, 40) : base.notifications,
    settings,
    lastLessonId: typeof raw.lastLessonId === 'string' ? raw.lastLessonId : 'l1-1',
    goalCompletedDates: raw.goalCompletedDates && typeof raw.goalCompletedDates === 'object' ? raw.goalCompletedDates : {},
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object') return createInitialProgress();
    return normalizeProgress(parsed);
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Handle storage quota silently
  }
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'TypeNova',
      exportedAt: new Date().toISOString(),
      data: progress,
    },
    null,
    2
  );
}

export function parseImportedProgress(jsonText: string): { ok: true; data: UserProgress } | { ok: false; error: string } {
  if (!jsonText || jsonText.length > 5_000_000) {
    return { ok: false, error: 'The selected file is empty or too large to import.' };
  }
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON format. Please choose a TypeNova backup file.' };
    }
    const candidate = (parsed.app === 'TypeNova' || parsed.app === 'TypeMaster') && parsed.data && typeof parsed.data === 'object'
      ? parsed.data
      : parsed;

    if (!('version' in candidate) && !('history' in candidate) && !('lessonCompletions' in candidate)) {
      return { ok: false, error: 'This file does not appear to contain valid TypeNova progress data.' };
    }

    return { ok: true, data: normalizeProgress(candidate as Partial<UserProgress>) };
  } catch {
    return { ok: false, error: 'Could not read JSON file. Please make sure the file is not corrupted.' };
  }
}

export const USERS_LIST_KEY = 'typenova_usernames_v1';
export const ACTIVE_USER_KEY = 'typenova_active_user_v1';
const USER_PROGRESS_PREFIX = 'typenova_user_progress_v1_';

function userProgressKey(userId: string): string {
  return `${USER_PROGRESS_PREFIX}${userId}`;
}

export function loadSavedUsers(): Array<{ id: string; username: string; createdAt: string; lastActiveAt: string }> {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USERS_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (u) =>
          u &&
          typeof u === 'object' &&
          typeof u.id === 'string' &&
          typeof u.username === 'string' &&
          u.username.trim().length > 0
      )
      .map((u) => ({
        id: String(u.id),
        username: String(u.username).trim().slice(0, 30),
        createdAt: typeof u.createdAt === 'string' ? u.createdAt : new Date().toISOString(),
        lastActiveAt: typeof u.lastActiveAt === 'string' ? u.lastActiveAt : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

export function saveUsersList(
  users: Array<{ id: string; username: string; createdAt: string; lastActiveAt: string }>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_USER_KEY);
  } catch {
    return null;
  }
}

export function saveActiveUserId(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_USER_KEY, userId);
  } catch {
    // Ignore
  }
}

export function loadUserProgress(userId: string): UserProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(userProgressKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object') return null;
    return normalizeProgress(parsed);
  } catch {
    return null;
  }
}

export function saveUserProgress(userId: string, progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(userProgressKey(userId), JSON.stringify(progress));
  } catch {
    // Ignore
  }
}

export function deleteUserProgress(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(userProgressKey(userId));
  } catch {
    // Ignore
  }
}

