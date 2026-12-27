export type NavRoute =
  | 'dashboard'
  | 'learn'
  | 'test'
  | 'practice'
  | 'games'
  | 'challenges'
  | 'progress'
  | 'achievements'
  | 'coach'
  | 'settings';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'
  | 'thumb';

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  finger: FingerId;
  hand: 'left' | 'right' | 'both';
  width?: number; // relative units (1 = standard key)
  isHomeBump?: boolean;
  isModifier?: boolean;
}

export type LessonKind = 'guide' | 'drill' | 'words' | 'sentences' | 'code' | 'challenge';

export interface LessonGuideStep {
  title: string;
  description: string;
  tip: string;
  highlightKeys?: string[];
  visual?: 'keyboard' | 'posture' | 'hands' | 'homerow' | 'bumps' | 'navigation';
}

export interface Lesson {
  id: string;
  levelId: number;
  order: number;
  title: string;
  kind: LessonKind;
  objective: string;
  explanation: string;
  example: string;
  targetKeys: string[];
  targetAccuracy: number;
  targetWpm: number;
  exerciseText: string;
  guideSteps?: LessonGuideStep[];
  estimatedMinutes: number;
}

export interface CourseLevel {
  id: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  badgeLabel: string;
  accentHex: string;
  recommendedFor: string;
}

export interface LessonCompletion {
  lessonId: string;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  lastPracticedAt: string;
  stars: 0 | 1 | 2 | 3;
}

export type TestMode =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'expert'
  | 'random-words'
  | 'sentences'
  | 'paragraphs'
  | 'numbers'
  | 'punctuation'
  | 'custom';

export interface WpmSample {
  second: number;
  wpm: number;
  accuracy: number;
}

export interface TypingResult {
  id: string;
  timestamp: string;
  source: 'test' | 'lesson' | 'practice' | 'game' | 'daily';
  label: string;
  mode?: string;
  durationSeconds: number;
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  totalChars: number;
  correctChars: number;
  incorrectChars: number;
  mistakes: number;
  keyMistakes: Record<string, number>;
  pairMistakes: Record<string, number>;
  samples?: WpmSample[];
}

export type GameId =
  | 'word-rush'
  | 'falling-words'
  | 'speed-challenge'
  | 'accuracy-master'
  | 'daily-challenge';

export interface GameRecord {
  highScore: number;
  bestWpm: number;
  bestAccuracy: number;
  plays: number;
  lastPlayedAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  practiceSeconds: number;
  lessonsCompleted: number;
  testsCompleted: number;
  gamesPlayed: number;
  bestWpm: number;
  wpmSum: number;
  wpmCount: number;
  accuracySum: number;
  accuracyCount: number;
  xpEarned: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  kind: 'achievement' | 'goal' | 'milestone' | 'tip';
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'lessons' | 'speed' | 'accuracy' | 'consistency' | 'games' | 'special';
  xpReward: number;
  iconName: string;
  target: number;
  unit: string;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  soundEffects: boolean;
  keyboardSounds: boolean;
  fontSize: 'small' | 'medium' | 'large';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  defaultTestDuration: number; // seconds
  dailyGoalMinutes: number;
  targetAccuracy: number;
  targetWpm: number;
  language: 'en-US' | 'en-GB';
  showVirtualKeyboard: boolean;
  showHandGuide: boolean;
  beginnerMode: boolean;
  sidebarCollapsed: boolean;
}

export interface ChallengeProgress {
  id: string;
  title: string;
  description: string;
  category: 'daily' | 'speed' | 'accuracy' | 'consistency';
  targetValue: number;
  currentValue: number;
  completed: boolean;
  xpReward: number;
  unit: string;
  actionRoute: NavRoute;
}

export interface UserProgress {
  version: number;
  profileName: string;
  onboardingCompleted: boolean;
  createdAt: string;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalPracticeSeconds: number;
  lessonCompletions: Record<string, LessonCompletion>;
  history: TypingResult[];
  gameRecords: Partial<Record<GameId, GameRecord>>;
  dailyChallengeRecords: Record<string, { score: number; wpm: number; accuracy: number; completedAt: string }>;
  dailyActivity: Record<string, DailyActivity>;
  keyMistakes: Record<string, number>;
  keyAttempts: Record<string, number>;
  pairMistakes: Record<string, number>;
  unlockedAchievements: Record<string, UnlockedAchievement>;
  notifications: NotificationItem[];
  settings: UserSettings;
  lastLessonId: string | null;
  goalCompletedDates: Record<string, string[]>;
}

export interface SavedUserEntry {
  id: string;
  username: string;
  createdAt: string;
  lastActiveAt: string;
}

