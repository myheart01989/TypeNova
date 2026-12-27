import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  GameId,
  NavRoute,
  NotificationItem,
  SavedUserEntry,
  TypingResult,
  UserProgress,
  UserSettings,
} from '../types';
import { findNewlyUnlockedAchievements } from '../data/achievements';
import { playAchievementFanfare, playSuccessChime } from '../utils/sound';
import {
  createInitialProgress,
  deleteUserProgress,
  loadActiveUserId,
  loadProgress,
  loadSavedUsers,
  loadUserProgress,
  saveActiveUserId,
  saveProgress,
  saveUserProgress,
  saveUsersList,
} from '../utils/storage';
import { getTodayKey, getYesterdayKey } from '../utils/typingMath';

interface ToastMessage {
  id: string;
  title: string;
  description: string;
  kind: 'achievement' | 'success' | 'info';
}

interface TypingStoreContextValue {
  progress: UserProgress;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  activeLessonId: string | null;
  openLesson: (lessonId: string) => void;
  closeLesson: () => void;
  practicePreset: { categoryId: string; customText?: string } | null;
  launchPractice: (categoryId: string, customText?: string) => void;
  clearPracticePreset: () => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (title: string, description: string, kind?: ToastMessage['kind']) => void;
  recordSession: (result: Omit<TypingResult, 'id' | 'timestamp'>, options?: { lessonId?: string; lessonTargetAcc?: number; lessonTargetWpm?: number; gameId?: GameId; gameScore?: number; dailyDateKey?: string; xpBonus?: number }) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  setProfileName: (name: string) => void;
  completeOnboarding: () => void;
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  resetAllProgress: () => void;
  importProgressData: (data: UserProgress) => void;
  toggleTheme: () => void;
  users: SavedUserEntry[];
  activeUserId: string;
  userPickerOpen: boolean;
  setUserPickerOpen: (open: boolean) => void;
  switchUser: (userId: string) => void;
  createUser: (username: string) => { ok: true } | { ok: false; error: string };
  deleteUser: (userId: string) => void;
}

const TypingStoreContext = createContext<TypingStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function initUserState(): {
  users: SavedUserEntry[];
  activeUserId: string;
  progress: UserProgress;
} {
  const existingUsers = loadSavedUsers();
  const savedActiveId = loadActiveUserId();
  const now = new Date().toISOString();

  if (existingUsers.length > 0) {
    const matched = existingUsers.find((u) => u.id === savedActiveId) ?? existingUsers[0];
    const perUser = loadUserProgress(matched.id) ?? loadProgress();
    return {
      users: existingUsers,
      activeUserId: matched.id,
      progress: { ...perUser, profileName: matched.username },
    };
  }

  const legacyProgress = loadProgress();
  const initialUser: SavedUserEntry = {
    id: 'user-default',
    username: legacyProgress.profileName || 'Learner',
    createdAt: legacyProgress.createdAt || now,
    lastActiveAt: now,
  };
  saveUsersList([initialUser]);
  saveActiveUserId(initialUser.id);
  saveUserProgress(initialUser.id, legacyProgress);
  return {
    users: [initialUser],
    activeUserId: initialUser.id,
    progress: legacyProgress,
  };
}

export function TypingStoreProvider({ children }: { children: React.ReactNode }) {
  const [initialBoot] = useState(() => initUserState());
  const [users, setUsers] = useState<SavedUserEntry[]>(initialBoot.users);
  const [activeUserId, setActiveUserId] = useState<string>(initialBoot.activeUserId);
  const [userPickerOpen, setUserPickerOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(initialBoot.progress);
  const [activeRoute, setActiveRouteState] = useState<NavRoute>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [practicePreset, setPracticePreset] = useState<{ categoryId: string; customText?: string } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist active progress to both general key and per-user key
  useEffect(() => {
    saveProgress(progress);
    saveUserProgress(activeUserId, progress);
  }, [progress, activeUserId]);

  useEffect(() => {
    saveUsersList(users);
  }, [users]);

  useEffect(() => {
    saveActiveUserId(activeUserId);
  }, [activeUserId]);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (progress.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.settings.theme]);

  // Validate streak rollover on mount
  useEffect(() => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      if (prev.lastActiveDate && prev.lastActiveDate !== today && prev.lastActiveDate !== yesterday) {
        if (prev.currentStreak !== 0) {
          return { ...prev, currentStreak: 0 };
        }
      }
      return prev;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((title: string, description: string, kind: ToastMessage['kind'] = 'success') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, title, description, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const setActiveRoute = useCallback((route: NavRoute) => {
    setActiveRouteState(route);
    if (route !== 'learn') {
      setActiveLessonId(null);
    }
  }, []);

  const openLesson = useCallback((lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveRouteState('learn');
    setProgress((prev) => ({ ...prev, lastLessonId: lessonId }));
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
  }, []);

  const launchPractice = useCallback((categoryId: string, customText?: string) => {
    setPracticePreset({ categoryId, customText });
    setActiveRouteState('practice');
  }, []);

  const clearPracticePreset = useCallback(() => {
    setPracticePreset(null);
  }, []);

  const recordSession = useCallback(
    (
      rawResult: Omit<TypingResult, 'id' | 'timestamp'>,
      options?: {
        lessonId?: string;
        lessonTargetAcc?: number;
        lessonTargetWpm?: number;
        gameId?: GameId;
        gameScore?: number;
        dailyDateKey?: string;
        xpBonus?: number;
      }
    ) => {
      const result: TypingResult = {
        ...rawResult,
        id: makeId('res'),
        timestamp: new Date().toISOString(),
      };

      const unlockedToNotify: Array<{ title: string; description: string }> = [];

      setProgress((prev) => {
        const today = getTodayKey();
        const yesterday = getYesterdayKey();

        // Update streak
        let nextStreak = prev.currentStreak;
        if (prev.lastActiveDate === today) {
          nextStreak = Math.max(1, prev.currentStreak);
        } else if (prev.lastActiveDate === yesterday) {
          nextStreak = prev.currentStreak + 1;
        } else {
          nextStreak = 1;
        }
        const nextLongest = Math.max(prev.longestStreak, nextStreak);

        // Update daily activity
        const existingDay = prev.dailyActivity[today] ?? {
          date: today,
          practiceSeconds: 0,
          lessonsCompleted: 0,
          testsCompleted: 0,
          gamesPlayed: 0,
          bestWpm: 0,
          wpmSum: 0,
          wpmCount: 0,
          accuracySum: 0,
          accuracyCount: 0,
          xpEarned: 0,
        };

        // Accuracy-aware XP calculation (never reward wild rushing)
        const accuracyMultiplier =
          result.accuracy >= 98 ? 1.5 : result.accuracy >= 95 ? 1.25 : result.accuracy >= 90 ? 1.0 : result.accuracy >= 80 ? 0.65 : 0.35;
        const baseXp = Math.max(10, Math.round((result.durationSeconds * 0.6 + result.correctChars * 0.15) * accuracyMultiplier));
        let earnedXp = baseXp + (options?.xpBonus ?? 0);

        const nextLessons = { ...prev.lessonCompletions };
        let lessonNewlyCompleted = false;

        if (options?.lessonId) {
          const prevLesson = nextLessons[options.lessonId];
          const targetAcc = options.lessonTargetAcc ?? 85;
          const targetWpm = options.lessonTargetWpm ?? 5;
          const passed = result.accuracy >= targetAcc;
          const stars: 0 | 1 | 2 | 3 = !passed
            ? 0
            : result.accuracy >= 98 && result.netWpm >= targetWpm
              ? 3
              : result.accuracy >= 94 && result.netWpm >= targetWpm * 0.85
                ? 2
                : 1;

          if (passed && !prevLesson?.completed) {
            lessonNewlyCompleted = true;
            earnedXp += 40;
          }

          nextLessons[options.lessonId] = {
            lessonId: options.lessonId,
            completed: Boolean(prevLesson?.completed || passed),
            bestWpm: Math.max(prevLesson?.bestWpm ?? 0, result.netWpm),
            bestAccuracy: Math.max(prevLesson?.bestAccuracy ?? 0, result.accuracy),
            attempts: (prevLesson?.attempts ?? 0) + 1,
            lastPracticedAt: result.timestamp,
            stars: Math.max(prevLesson?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
          };
        }

        const nextDay = {
          ...existingDay,
          practiceSeconds: existingDay.practiceSeconds + Math.max(1, Math.round(result.durationSeconds)),
          lessonsCompleted: existingDay.lessonsCompleted + (lessonNewlyCompleted ? 1 : 0),
          testsCompleted: existingDay.testsCompleted + (result.source === 'test' ? 1 : 0),
          gamesPlayed: existingDay.gamesPlayed + (result.source === 'game' || result.source === 'daily' ? 1 : 0),
          bestWpm: Math.max(existingDay.bestWpm, result.netWpm),
          wpmSum: existingDay.wpmSum + result.netWpm,
          wpmCount: existingDay.wpmCount + 1,
          accuracySum: existingDay.accuracySum + result.accuracy,
          accuracyCount: existingDay.accuracyCount + 1,
          xpEarned: existingDay.xpEarned + earnedXp,
        };

        // Merge key mistake stats
        const nextKeyMistakes = { ...prev.keyMistakes };
        const nextKeyAttempts = { ...prev.keyAttempts };
        for (const [k, count] of Object.entries(result.keyMistakes)) {
          const norm = k.toLowerCase();
          nextKeyMistakes[norm] = (nextKeyMistakes[norm] ?? 0) + count;
          nextKeyAttempts[norm] = (nextKeyAttempts[norm] ?? 0) + Math.max(count, 2);
        }
        // Approximate attempts for characters typed correctly to compute realistic error rates
        const sampleAttemptBump = Math.max(1, Math.round(result.correctChars / 26));
        Object.keys(nextKeyMistakes).forEach((k) => {
          nextKeyAttempts[k] = (nextKeyAttempts[k] ?? 0) + sampleAttemptBump;
        });

        const nextPairMistakes = { ...prev.pairMistakes };
        for (const [pair, count] of Object.entries(result.pairMistakes)) {
          nextPairMistakes[pair] = (nextPairMistakes[pair] ?? 0) + count;
        }

        // Update game records
        const nextGameRecords = { ...prev.gameRecords };
        if (options?.gameId) {
          const existingRec = nextGameRecords[options.gameId];
          nextGameRecords[options.gameId] = {
            highScore: Math.max(existingRec?.highScore ?? 0, options.gameScore ?? 0),
            bestWpm: Math.max(existingRec?.bestWpm ?? 0, result.netWpm),
            bestAccuracy: Math.max(existingRec?.bestAccuracy ?? 0, result.accuracy),
            plays: (existingRec?.plays ?? 0) + 1,
            lastPlayedAt: result.timestamp,
          };
        }

        // Update daily challenge record
        const nextDailyRecords = { ...prev.dailyChallengeRecords };
        if (options?.dailyDateKey) {
          const existingDaily = nextDailyRecords[options.dailyDateKey];
          const score = options.gameScore ?? Math.round(result.netWpm * (result.accuracy / 100) * 10);
          if (!existingDaily || score > existingDaily.score) {
            nextDailyRecords[options.dailyDateKey] = {
              score,
              wpm: result.netWpm,
              accuracy: result.accuracy,
              completedAt: result.timestamp,
            };
          }
        }

        const nextNotifications: NotificationItem[] = [...prev.notifications];

        const draft: UserProgress = {
          ...prev,
          xp: prev.xp + earnedXp,
          currentStreak: nextStreak,
          longestStreak: nextLongest,
          lastActiveDate: today,
          totalPracticeSeconds: prev.totalPracticeSeconds + Math.max(1, Math.round(result.durationSeconds)),
          lessonCompletions: nextLessons,
          history: [...prev.history.slice(-499), result],
          gameRecords: nextGameRecords,
          dailyChallengeRecords: nextDailyRecords,
          dailyActivity: {
            ...prev.dailyActivity,
            [today]: nextDay,
          },
          keyMistakes: nextKeyMistakes,
          keyAttempts: nextKeyAttempts,
          pairMistakes: nextPairMistakes,
          lastLessonId: options?.lessonId ?? prev.lastLessonId,
          notifications: nextNotifications,
        };

        // Evaluate newly unlocked achievements
        const newlyUnlocked = findNewlyUnlockedAchievements(draft);
        if (newlyUnlocked.length > 0) {
          const nextUnlocked = { ...draft.unlockedAchievements };
          let achXp = 0;
          for (const ach of newlyUnlocked) {
            nextUnlocked[ach.id] = { id: ach.id, unlockedAt: result.timestamp };
            achXp += ach.xpReward;
            nextNotifications.unshift({
              id: makeId('notif'),
              title: `Badge Unlocked: ${ach.title}`,
              message: `${ach.description} (+${ach.xpReward} XP)`,
              timestamp: result.timestamp,
              read: false,
              kind: 'achievement',
            });
            unlockedToNotify.push({
              title: `Badge unlocked: ${ach.title}`,
              description: `+${ach.xpReward} XP earned`,
            });
          }
          draft.unlockedAchievements = nextUnlocked;
          draft.xp += achXp;
          draft.notifications = nextNotifications.slice(0, 40);
        }

        // Check daily goal completion notification
        const todayGoals = [...(prev.goalCompletedDates[today] ?? [])];
        if (!todayGoals.includes('minutes') && nextDay.practiceSeconds >= prev.settings.dailyGoalMinutes * 60) {
          todayGoals.push('minutes');
          draft.notifications = [
            {
              id: makeId('goal'),
              title: 'Daily Practice Goal Complete',
              message: `Great job completing ${prev.settings.dailyGoalMinutes} minutes of typing practice today.`,
              timestamp: result.timestamp,
              read: false,
              kind: 'goal' as const,
            },
            ...draft.notifications,
          ].slice(0, 40);
        }
        draft.goalCompletedDates = {
          ...prev.goalCompletedDates,
          [today]: todayGoals,
        };

        return draft;
      });

      // Defer sound + toast slightly so state updates remain pure
      window.setTimeout(() => {
        if (unlockedToNotify.length > 0) {
          playAchievementFanfare(progress.settings.soundEffects);
          unlockedToNotify.forEach((item) => showToast(item.title, item.description, 'achievement'));
        } else if (result.accuracy >= 85) {
          playSuccessChime(progress.settings.soundEffects);
        }
      }, 60);
    },
    [progress.settings.soundEffects, showToast]
  );

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const setProfileName = useCallback(
    (name: string) => {
      const cleaned = name.trim().slice(0, 30) || 'Learner';
      setProgress((prev) => ({ ...prev, profileName: cleaned }));
      setUsers((prev) =>
        prev.map((u) => (u.id === activeUserId ? { ...u, username: cleaned, lastActiveAt: new Date().toISOString() } : u))
      );
    },
    [activeUserId]
  );

  const switchUser = useCallback(
    (userId: string) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return;
      saveUserProgress(activeUserId, progress);
      const loaded = loadUserProgress(userId) ?? (() => {
        const fresh = createInitialProgress();
        fresh.profileName = target.username;
        fresh.settings.theme = progress.settings.theme;
        return fresh;
      })();
      loaded.profileName = target.username;
      setActiveUserId(userId);
      setProgress(loaded);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, lastActiveAt: new Date().toISOString() } : u))
      );
      showToast('Profile switched', `Welcome back, ${target.username}!`, 'info');
    },
    [users, activeUserId, progress, showToast]
  );

  const createUser = useCallback(
    (rawName: string): { ok: true } | { ok: false; error: string } => {
      const cleaned = rawName.trim().slice(0, 30);
      if (cleaned.length < 2) {
        return { ok: false, error: 'Please enter at least 2 characters for the username.' };
      }
      const duplicate = users.some((u) => u.username.toLowerCase() === cleaned.toLowerCase());
      if (duplicate) {
        return { ok: false, error: 'That username is already in the list. Select it above or choose another.' };
      }
      saveUserProgress(activeUserId, progress);
      const now = new Date().toISOString();
      const newId = makeId('user');
      const newEntry: SavedUserEntry = {
        id: newId,
        username: cleaned,
        createdAt: now,
        lastActiveAt: now,
      };
      const fresh = createInitialProgress();
      fresh.profileName = cleaned;
      fresh.settings.theme = progress.settings.theme;
      saveUserProgress(newId, fresh);
      setUsers((prev) => [newEntry, ...prev]);
      setActiveUserId(newId);
      setProgress(fresh);
      showToast('Profile created', `Now practicing as ${cleaned}.`, 'success');
      return { ok: true };
    },
    [users, activeUserId, progress, showToast]
  );

  const deleteUser = useCallback(
    (userId: string) => {
      if (users.length <= 1) return;
      const remaining = users.filter((u) => u.id !== userId);
      deleteUserProgress(userId);
      setUsers(remaining);
      if (userId === activeUserId && remaining[0]) {
        const nextUser = remaining[0];
        const nextProgress = loadUserProgress(nextUser.id) ?? createInitialProgress();
        nextProgress.profileName = nextUser.username;
        setActiveUserId(nextUser.id);
        setProgress(nextProgress);
      }
      showToast('Profile removed', 'The username has been removed from this browser.', 'info');
    },
    [users, activeUserId, showToast]
  );

  const completeOnboarding = useCallback(() => {
    setProgress((prev) => ({ ...prev, onboardingCompleted: true }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setProgress((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    fresh.settings.theme = progress.settings.theme;
    fresh.onboardingCompleted = true;
    setProgress(fresh);
    showToast('Progress reset', 'All lessons, test history, and streaks were cleared.', 'info');
  }, [progress.settings.theme, showToast]);

  const importProgressData = useCallback(
    (data: UserProgress) => {
      setProgress(data);
      showToast('Backup imported', 'Your saved TypeNova progress has been restored.', 'success');
    },
    [showToast]
  );

  return (
    <TypingStoreContext.Provider
      value={{
        progress,
        activeRoute,
        setActiveRoute,
        activeLessonId,
        openLesson,
        closeLesson,
        practicePreset,
        launchPractice,
        clearPracticePreset,
        toasts,
        dismissToast,
        showToast,
        recordSession,
        updateSettings,
        setProfileName,
        completeOnboarding,
        markNotificationsRead,
        clearNotifications,
        resetAllProgress,
        importProgressData,
        toggleTheme,
        users,
        activeUserId,
        userPickerOpen,
        setUserPickerOpen,
        switchUser,
        createUser,
        deleteUser,
      }}
    >
      {children}
    </TypingStoreContext.Provider>
  );
}

export function useTypingStore(): TypingStoreContextValue {
  const ctx = useContext(TypingStoreContext);
  if (!ctx) {
    throw new Error('useTypingStore must be used inside TypingStoreProvider');
  }
  return ctx;
}
