import type { UserProgress } from '../types';

export interface TypingMetrics {
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
}

/**
 * Calculates Gross WPM, Net WPM, CPM, and Accuracy safely with zero-division guards.
 * - Gross WPM = (totalChars / 5) / elapsedMinutes
 * - Net WPM   = max(0, Gross WPM - (uncorrectedErrors / elapsedMinutes))
 *   where uncorrectedErrors is the count of currently incorrect characters.
 * - Accuracy  = (correctChars / totalChars) * 100
 */
export function calculateTypingMetrics(
  totalChars: number,
  correctChars: number,
  uncorrectedErrors: number,
  elapsedSeconds: number
): TypingMetrics {
  if (totalChars <= 0 || elapsedSeconds <= 0) {
    return {
      grossWpm: 0,
      netWpm: 0,
      cpm: 0,
      accuracy: totalChars === 0 ? 100 : 0,
    };
  }

  const elapsedMinutes = Math.max(elapsedSeconds, 0.5) / 60;
  const safeCorrect = Math.max(0, Math.min(correctChars, totalChars));
  const safeErrors = Math.max(0, uncorrectedErrors);

  const grossWpm = totalChars / 5 / elapsedMinutes;
  const errorPenalty = safeErrors / elapsedMinutes;
  const netWpm = Math.max(0, grossWpm - errorPenalty);
  const cpm = safeCorrect / elapsedMinutes;
  const accuracy = (safeCorrect / totalChars) * 100;

  return {
    grossWpm: roundOne(grossWpm),
    netWpm: roundOne(netWpm),
    cpm: Math.round(cpm),
    accuracy: roundOne(Math.max(0, Math.min(100, accuracy))),
  };
}

function roundOne(val: number): number {
  return Math.round(val * 10) / 10;
}

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayKey(d);
}

export function getRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.push(getTodayKey(d));
  }
  return keys;
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatMonthDay(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export interface XpLevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export function getXpLevelInfo(xp: number): XpLevelInfo {
  const safeXp = Math.max(0, Math.round(xp));
  const level = Math.floor(Math.sqrt(safeXp / 100)) + 1;
  const currentThreshold = (level - 1) * (level - 1) * 100;
  const nextThreshold = level * level * 100;
  const span = Math.max(1, nextThreshold - currentThreshold);
  const progressPercent = Math.min(100, Math.max(0, ((safeXp - currentThreshold) / span) * 100));

  const titles = [
    'First Key',
    'Home Row Starter',
    'Curious Learner',
    'Steady Typist',
    'Rhythm Builder',
    'Fluent Hands',
    'Speed Seeker',
    'Precision Pro',
    'Keyboard Ace',
    'Typing Master',
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];

  return {
    level,
    title,
    currentLevelXp: safeXp - currentThreshold,
    nextLevelXp: span,
    progressPercent: Math.round(progressPercent),
  };
}

export function getSkillTier(avgWpm: number, avgAccuracy: number): string {
  if (avgWpm === 0) return 'Absolute Beginner';
  if (avgWpm < 20) return 'Beginner';
  if (avgWpm < 35) return 'Developing';
  if (avgWpm < 50 && avgAccuracy >= 90) return 'Intermediate';
  if (avgWpm < 70 && avgAccuracy >= 92) return 'Proficient';
  if (avgWpm < 90 && avgAccuracy >= 94) return 'Advanced';
  if (avgAccuracy >= 95) return 'Professional';
  return 'Intermediate';
}

export function getWeakKeys(
  keyMistakes: Record<string, number>,
  keyAttempts: Record<string, number>,
  limit = 6
): Array<{ key: string; mistakes: number; attempts: number; errorRate: number }> {
  const entries = Object.entries(keyMistakes)
    .filter(([k, count]) => count > 0 && k.length === 1)
    .map(([key, mistakes]) => {
      const attempts = Math.max(mistakes, keyAttempts[key] || mistakes);
      return {
        key,
        mistakes,
        attempts,
        errorRate: roundOne((mistakes / attempts) * 100),
      };
    })
    .sort((a, b) => b.mistakes - a.mistakes || b.errorRate - a.errorRate);

  return entries.slice(0, limit);
}

export function getTopMistakePairs(
  pairMistakes: Record<string, number>,
  limit = 6
): Array<{ pair: string; expected: string; typed: string; count: number }> {
  return Object.entries(pairMistakes)
    .filter(([, count]) => count > 0)
    .map(([pair, count]) => {
      const [expected = '', typed = ''] = pair.split('→');
      return { pair, expected, typed, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getSummaryStats(progress: UserProgress) {
  const testResults = progress.history.filter((h) => h.source === 'test');
  const allResults = progress.history;
  const completedLessons = Object.values(progress.lessonCompletions).filter((l) => l.completed).length;

  const avgWpm =
    allResults.length > 0
      ? roundOne(allResults.reduce((acc, r) => acc + r.netWpm, 0) / allResults.length)
      : 0;

  const avgGrossWpm =
    allResults.length > 0
      ? roundOne(allResults.reduce((acc, r) => acc + r.grossWpm, 0) / allResults.length)
      : 0;

  const avgAccuracy =
    allResults.length > 0
      ? roundOne(allResults.reduce((acc, r) => acc + r.accuracy, 0) / allResults.length)
      : 0;

  const bestWpm =
    allResults.length > 0
      ? roundOne(Math.max(...allResults.map((r) => r.netWpm)))
      : 0;

  const bestAccuracy =
    allResults.length > 0
      ? roundOne(Math.max(...allResults.map((r) => r.accuracy)))
      : 0;

  const latestWpm = allResults.length > 0 ? allResults[allResults.length - 1].netWpm : 0;
  const latestAccuracy = allResults.length > 0 ? allResults[allResults.length - 1].accuracy : 0;

  return {
    avgWpm,
    avgGrossWpm,
    avgAccuracy,
    bestWpm,
    bestAccuracy,
    latestWpm,
    latestAccuracy,
    totalTests: testResults.length,
    totalSessions: allResults.length,
    completedLessons,
    skillTier: getSkillTier(avgWpm, avgAccuracy),
  };
}

export function generateImprovementAdvice(
  netWpm: number,
  accuracy: number,
  mistakes: number,
  weakKeys: string[]
): string[] {
  const advice: string[] = [];

  if (accuracy < 88) {
    advice.push(
      'Slow down by 15% and focus on pressing the right key on your first try. Accuracy builds lasting speed faster than rushing.'
    );
  } else if (accuracy < 95) {
    advice.push(
      'Good foundation. Try a short rhythm practice session to cut down hesitation and keep accuracy above 96%.'
    );
  } else if (accuracy >= 98) {
    advice.push(
      'Excellent accuracy! You are ready to gently increase your pace while keeping your fingers anchored on the home row.'
    );
  }

  if (netWpm < 25) {
    advice.push(
      'Keep your eyes on the screen rather than the keyboard. Use the tactile bumps on F and J to find home row by touch.'
    );
  } else if (netWpm < 50) {
    advice.push(
      'Practice common English words daily for 10 minutes to build automatic finger memory for frequent letter groups.'
    );
  } else if (netWpm < 75) {
    advice.push(
      'Focus on smooth, steady transitions between words and practice punctuation and number rows to stay fast in real documents.'
    );
  } else {
    advice.push(
      'Strong professional speed. Challenge yourself with longer 2–5 minute tests and technical or coding passages to sustain consistency.'
    );
  }

  if (weakKeys.length > 0) {
    const formatted = weakKeys
      .slice(0, 3)
      .map((k) => (k === ' ' ? 'Space' : k.toUpperCase()))
      .join(', ');
    advice.push(`Your trickiest keys in this session were: ${formatted}. Visit the Practice Center to drill them calmly.`);
  } else if (mistakes === 0) {
    advice.push('Zero mistakes recorded — clean, confident typing from start to finish.');
  }

  return advice;
}
