import type { AchievementDef, UserProgress } from '../types';
import { getSummaryStats } from '../utils/typingMath';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Complete your very first typing lesson.',
    category: 'lessons',
    xpReward: 75,
    iconName: 'Footprints',
    target: 1,
    unit: 'lesson',
  },
  {
    id: 'first-test',
    title: 'First Test',
    description: 'Finish your first timed typing speed test.',
    category: 'speed',
    xpReward: 75,
    iconName: 'Timer',
    target: 1,
    unit: 'test',
  },
  {
    id: 'home-row-grad',
    title: 'Home Row Graduate',
    description: 'Complete all lessons in Level 2: Home Row Mastery.',
    category: 'lessons',
    xpReward: 150,
    iconName: 'Keyboard',
    target: 7,
    unit: 'lessons',
  },
  {
    id: 'speed-20',
    title: 'Beginner Pace',
    description: 'Reach 20 Net WPM with at least 90% accuracy.',
    category: 'speed',
    xpReward: 100,
    iconName: 'Zap',
    target: 20,
    unit: 'WPM',
  },
  {
    id: 'speed-40',
    title: 'Intermediate Flow',
    description: 'Reach 40 Net WPM with at least 92% accuracy.',
    category: 'speed',
    xpReward: 150,
    iconName: 'Gauge',
    target: 40,
    unit: 'WPM',
  },
  {
    id: 'speed-60',
    title: 'Advanced Rhythm',
    description: 'Reach 60 Net WPM with at least 94% accuracy.',
    category: 'speed',
    xpReward: 220,
    iconName: 'Flame',
    target: 60,
    unit: 'WPM',
  },
  {
    id: 'speed-80',
    title: 'Expert Hands',
    description: 'Reach 80 Net WPM with at least 95% accuracy.',
    category: 'speed',
    xpReward: 320,
    iconName: 'Rocket',
    target: 80,
    unit: 'WPM',
  },
  {
    id: 'speed-100',
    title: 'Typing Master',
    description: 'Reach 100 Net WPM with at least 96% accuracy.',
    category: 'speed',
    xpReward: 500,
    iconName: 'Crown',
    target: 100,
    unit: 'WPM',
  },
  {
    id: 'accuracy-98',
    title: 'Accuracy Champion',
    description: 'Achieve 98% or higher accuracy in any session of 40+ characters.',
    category: 'accuracy',
    xpReward: 180,
    iconName: 'Target',
    target: 98,
    unit: '%',
  },
  {
    id: 'perfectionist',
    title: 'Zero Mistakes',
    description: 'Finish a test or lesson with 100% accuracy (50+ characters).',
    category: 'accuracy',
    xpReward: 250,
    iconName: 'ShieldCheck',
    target: 100,
    unit: '%',
  },
  {
    id: 'streak-3',
    title: 'Three-Day Habit',
    description: 'Practice typing for 3 consecutive days.',
    category: 'consistency',
    xpReward: 120,
    iconName: 'CalendarCheck',
    target: 3,
    unit: 'days',
  },
  {
    id: 'streak-7',
    title: 'Consistent Learner',
    description: 'Maintain a 7-day daily practice streak.',
    category: 'consistency',
    xpReward: 300,
    iconName: 'Award',
    target: 7,
    unit: 'days',
  },
  {
    id: 'lessons-10',
    title: 'Rising Scholar',
    description: 'Complete 10 lessons across the curriculum.',
    category: 'lessons',
    xpReward: 200,
    iconName: 'BookOpen',
    target: 10,
    unit: 'lessons',
  },
  {
    id: 'lessons-25',
    title: 'Lesson Champion',
    description: 'Complete 25 lessons across the 8 levels.',
    category: 'lessons',
    xpReward: 350,
    iconName: 'GraduationCap',
    target: 25,
    unit: 'lessons',
  },
  {
    id: 'game-explorer',
    title: 'Game Explorer',
    description: 'Play at least 3 different typing games.',
    category: 'games',
    xpReward: 160,
    iconName: 'Gamepad2',
    target: 3,
    unit: 'games',
  },
  {
    id: 'marathon-60',
    title: 'Dedicated Typist',
    description: 'Accumulate 60 minutes of total focused typing practice.',
    category: 'consistency',
    xpReward: 260,
    iconName: 'Clock',
    target: 60,
    unit: 'min',
  },
];

export function evaluateAchievementProgress(
  achievementId: string,
  progress: UserProgress
): { current: number; target: number; qualified: boolean } {
  const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!def) return { current: 0, target: 1, qualified: false };

  const stats = getSummaryStats(progress);
  const completedLessons = stats.completedLessons;
  const maxBestQualifiedWpm = (minAcc: number) =>
    progress.history
      .filter((h) => h.accuracy >= minAcc && h.totalChars >= 25)
      .reduce((max, h) => Math.max(max, h.netWpm), 0);

  switch (achievementId) {
    case 'first-step':
      return { current: Math.min(1, completedLessons), target: 1, qualified: completedLessons >= 1 };
    case 'first-test':
      return { current: Math.min(1, stats.totalTests), target: 1, qualified: stats.totalTests >= 1 };
    case 'home-row-grad': {
      const l2Count = Object.keys(progress.lessonCompletions).filter(
        (id) => id.startsWith('l2-') && progress.lessonCompletions[id]?.completed
      ).length;
      return { current: Math.min(7, l2Count), target: 7, qualified: l2Count >= 7 };
    }
    case 'speed-20': {
      const best = maxBestQualifiedWpm(90);
      return { current: Math.min(20, Math.round(best)), target: 20, qualified: best >= 20 };
    }
    case 'speed-40': {
      const best = maxBestQualifiedWpm(92);
      return { current: Math.min(40, Math.round(best)), target: 40, qualified: best >= 40 };
    }
    case 'speed-60': {
      const best = maxBestQualifiedWpm(94);
      return { current: Math.min(60, Math.round(best)), target: 60, qualified: best >= 60 };
    }
    case 'speed-80': {
      const best = maxBestQualifiedWpm(95);
      return { current: Math.min(80, Math.round(best)), target: 80, qualified: best >= 80 };
    }
    case 'speed-100': {
      const best = maxBestQualifiedWpm(96);
      return { current: Math.min(100, Math.round(best)), target: 100, qualified: best >= 100 };
    }
    case 'accuracy-98': {
      const bestAcc = progress.history
        .filter((h) => h.totalChars >= 40)
        .reduce((max, h) => Math.max(max, h.accuracy), 0);
      return { current: Math.min(98, Math.round(bestAcc)), target: 98, qualified: bestAcc >= 98 };
    }
    case 'perfectionist': {
      const hasPerfect = progress.history.some((h) => h.totalChars >= 50 && h.accuracy >= 100);
      return { current: hasPerfect ? 100 : Math.min(99, Math.round(stats.bestAccuracy)), target: 100, qualified: hasPerfect };
    }
    case 'streak-3':
      return { current: Math.min(3, progress.longestStreak), target: 3, qualified: progress.longestStreak >= 3 };
    case 'streak-7':
      return { current: Math.min(7, progress.longestStreak), target: 7, qualified: progress.longestStreak >= 7 };
    case 'lessons-10':
      return { current: Math.min(10, completedLessons), target: 10, qualified: completedLessons >= 10 };
    case 'lessons-25':
      return { current: Math.min(25, completedLessons), target: 25, qualified: completedLessons >= 25 };
    case 'game-explorer': {
      const distinctGames = Object.keys(progress.gameRecords).length;
      return { current: Math.min(3, distinctGames), target: 3, qualified: distinctGames >= 3 };
    }
    case 'marathon-60': {
      const mins = Math.floor(progress.totalPracticeSeconds / 60);
      return { current: Math.min(60, mins), target: 60, qualified: mins >= 60 };
    }
    default:
      return { current: 0, target: def.target, qualified: false };
  }
}

export function findNewlyUnlockedAchievements(progress: UserProgress): AchievementDef[] {
  const newly: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (progress.unlockedAchievements[def.id]) continue;
    const result = evaluateAchievementProgress(def.id, progress);
    if (result.qualified) {
      newly.push(def);
    }
  }
  return newly;
}
