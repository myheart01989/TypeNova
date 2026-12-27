import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Timer,
  Dumbbell,
  Gamepad2,
  CheckCircle2,
  Circle,
  Flame,
  Trophy,
  Clock,
  Target,
  Zap,
  Compass,
} from 'lucide-react';
import { COURSE_LEVELS, LESSONS } from '../data/curriculum';
import { useTypingStore } from '../hooks/useTypingStore';
import { AdSenseUnit } from '../components/AdSenseUnit';
import {
  formatDuration,
  formatShortDate,
  getRecentDateKeys,
  getSummaryStats,
  getTodayKey,
  getXpLevelInfo,
} from '../utils/typingMath';
import { BeginnerVisual } from '../components/BeginnerVisual';

type ChartMetric = 'wpm' | 'accuracy' | 'minutes' | 'sessions';

export function DashboardPage() {
  const {
    progress,
    setActiveRoute,
    openLesson,
    launchPractice,
    completeOnboarding,
  } = useTypingStore();

  const [chartMetric, setChartMetric] = useState<ChartMetric>('wpm');

  const stats = useMemo(() => getSummaryStats(progress), [progress]);
  const xpInfo = useMemo(() => getXpLevelInfo(progress.xp), [progress.xp]);
  const todayKey = getTodayKey();
  const todayData = progress.dailyActivity[todayKey];

  const weeklyData = useMemo(() => {
    return getRecentDateKeys(7).map((dateKey) => {
      const day = progress.dailyActivity[dateKey];
      const avgWpm = day && day.wpmCount > 0 ? Math.round((day.wpmSum / day.wpmCount) * 10) / 10 : 0;
      const avgAcc = day && day.accuracyCount > 0 ? Math.round((day.accuracySum / day.accuracyCount) * 10) / 10 : 0;
      const minutes = day ? Math.round((day.practiceSeconds / 60) * 10) / 10 : 0;
      const sessions = day ? day.lessonsCompleted + day.testsCompleted + day.gamesPlayed : 0;
      return {
        label: formatShortDate(dateKey),
        dateKey,
        wpm: avgWpm,
        accuracy: avgAcc,
        minutes,
        sessions,
      };
    });
  }, [progress.dailyActivity]);

  const hasWeeklyData = weeklyData.some((d) => d.wpm > 0 || d.minutes > 0 || d.sessions > 0);

  // Recommended next lesson
  const recommendedLesson = useMemo(() => {
    const nextUnfinished = LESSONS.find((l) => !progress.lessonCompletions[l.id]?.completed);
    return nextUnfinished ?? LESSONS[0];
  }, [progress.lessonCompletions]);

  const recommendedLevel = COURSE_LEVELS.find((lvl) => lvl.id === recommendedLesson.levelId);

  // Daily goals
  const todayMinutes = (todayData?.practiceSeconds ?? 0) / 60;
  const todayLessons = todayData?.lessonsCompleted ?? 0;
  const todayAccuracy =
    todayData && todayData.accuracyCount > 0
      ? Math.round(todayData.accuracySum / todayData.accuracyCount)
      : 0;
  const todayBestWpm = todayData?.bestWpm ?? 0;

  const dailyGoals = [
    {
      id: 'time',
      label: `Practice for ${progress.settings.dailyGoalMinutes} minutes`,
      current: Math.min(progress.settings.dailyGoalMinutes, Math.round(todayMinutes * 10) / 10),
      target: progress.settings.dailyGoalMinutes,
      unit: 'min',
      done: todayMinutes >= progress.settings.dailyGoalMinutes,
    },
    {
      id: 'lesson',
      label: 'Complete 1 lesson',
      current: Math.min(1, todayLessons),
      target: 1,
      unit: '',
      done: todayLessons >= 1,
    },
    {
      id: 'acc',
      label: `Reach ${progress.settings.targetAccuracy}% accuracy today`,
      current: Math.min(progress.settings.targetAccuracy, todayAccuracy),
      target: progress.settings.targetAccuracy,
      unit: '%',
      done: todayAccuracy >= progress.settings.targetAccuracy && (todayData?.accuracyCount ?? 0) > 0,
    },
    {
      id: 'wpm',
      label: `Hit ${progress.settings.targetWpm} WPM goal`,
      current: Math.min(progress.settings.targetWpm, Math.round(todayBestWpm)),
      target: progress.settings.targetWpm,
      unit: ' WPM',
      done: todayBestWpm >= progress.settings.targetWpm,
    },
  ];

  const isBrandNew = !progress.onboardingCompleted && stats.totalSessions === 0;

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Welcome Banner */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {stats.skillTier} · Level {xpInfo.level} ({xpInfo.title}) · {progress.xp.toLocaleString()} XP
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold tracking-tight text-[#101828] dark:text-white [text-wrap:balance]">
            Welcome back, {progress.profileName}. Ready to improve your typing?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Learn typing calmly from the home row to full professional fluency. Short, accurate daily sessions build lasting muscle memory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openLesson(recommendedLesson.id)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <span>Continue Learning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('test')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#101828] dark:text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Timer className="w-4 h-4" />
            <span>Start Typing Test</span>
          </button>
        </div>
      </section>

      {/* First-time Onboarding Card (non-blocking, beginner-friendly) */}
      {isBrandNew && (
        <section className="rounded-3xl bg-gradient-to-br from-[#7657F6]/8 via-white to-[#4385F5]/8 dark:from-[#7657F6]/15 dark:via-slate-900 dark:to-[#4385F5]/15 border border-[#7657F6]/25 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7657F6]">
                <Compass className="w-4 h-4" />
                <span>Beginner Start Guide</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">
                New to typing? Start with zero pressure.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Everything in TypeNova is free and saved privately in your browser. Start with our visual Level 1 guide, or take a quick 30-second test to see your current pace.
              </p>
            </div>
            <button
              type="button"
              onClick={completeOnboarding}
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#101828] dark:hover:text-white self-start lg:self-center whitespace-nowrap"
            >
              Hide guide
            </button>
          </div>

          <BeginnerVisual visual="bumps" />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                completeOnboarding();
                openLesson('l1-1');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Start Level 1 Beginner Guide</span>
            </button>
            <button
              type="button"
              onClick={() => {
                completeOnboarding();
                setActiveRoute('test');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-[#101828] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <Timer className="w-4 h-4" />
              <span>Take Quick Assessment</span>
            </button>
          </div>
        </section>
      )}

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Average WPM', value: `${stats.avgWpm}`, icon: Zap, color: 'text-[#7657F6]', sub: 'Net speed' },
          { label: 'Personal Best', value: `${stats.bestWpm}`, icon: Trophy, color: 'text-amber-500', sub: 'Best WPM' },
          { label: 'Avg Accuracy', value: stats.totalSessions ? `${stats.avgAccuracy}%` : '—', icon: Target, color: 'text-[#22C55E]', sub: 'Precision' },
          { label: 'Practice Time', value: formatDuration(progress.totalPracticeSeconds), icon: Clock, color: 'text-[#4385F5]', sub: 'All sessions' },
          { label: 'Lessons Done', value: `${stats.completedLessons}/${LESSONS.length}`, icon: BookOpen, color: 'text-[#7657F6]', sub: '8 levels' },
          { label: 'Daily Streak', value: `${progress.currentStreak}d`, icon: Flame, color: 'text-amber-500', sub: `Best ${progress.longestStreak}d` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
              </div>
              <div className="text-2xl font-display font-bold text-[#101828] dark:text-white tabular-nums">
                {item.value}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500">{item.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Weekly Performance Chart + Daily Goals */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="xl:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-[#101828] dark:text-white">
                Weekly Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your last 7 days of stored typing activity
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto">
              {(
                [
                  { id: 'wpm', label: 'WPM' },
                  { id: 'accuracy', label: 'Accuracy' },
                  { id: 'minutes', label: 'Time' },
                  { id: 'sessions', label: 'Activity' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartMetric(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    chartMetric === tab.id
                      ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#101828] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[260px] w-full">
            {!hasWeeklyData ? (
              <div className="h-full rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center px-6 gap-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Complete your first lesson or typing test to see your chart grow.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  All charts use your real saved browser data—never fabricated numbers.
                </p>
                <button
                  type="button"
                  onClick={() => openLesson('l1-1')}
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-xs font-semibold"
                >
                  <span>Start first lesson</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : chartMetric === 'wpm' || chartMetric === 'accuracy' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashMetricGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartMetric === 'wpm' ? '#7657F6' : '#22C55E'} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={chartMetric === 'wpm' ? '#7657F6' : '#22C55E'} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis
                    domain={chartMetric === 'accuracy' ? [0, 100] : [0, 'auto']}
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: progress.settings.theme === 'dark' ? '#0F172A' : '#FFFFFF',
                      borderColor: progress.settings.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric}
                    name={chartMetric === 'wpm' ? 'Net WPM' : 'Accuracy (%)'}
                    stroke={chartMetric === 'wpm' ? '#7657F6' : '#22C55E'}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#dashMetricGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: progress.settings.theme === 'dark' ? '#0F172A' : '#FFFFFF',
                      borderColor: progress.settings.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey={chartMetric}
                    name={chartMetric === 'minutes' ? 'Practice Minutes' : 'Completed Activities'}
                    fill={chartMetric === 'minutes' ? '#4385F5' : '#7657F6'}
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Daily Goals */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-[#101828] dark:text-white">Daily Goals</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {dailyGoals.filter((g) => g.done).length} of {dailyGoals.length} completed today
            </p>
          </div>

          <div className="space-y-4">
            {dailyGoals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
              return (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-[#101828] dark:text-slate-100">
                      {goal.done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                      )}
                      <span className={goal.done ? 'line-through text-slate-400' : ''}>{goal.label}</span>
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {goal.current}/{goal.target}{goal.unit}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${goal.done ? 'bg-[#22C55E]' : 'bg-[#7657F6]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>Level {xpInfo.level} Progress</span>
              <span>{xpInfo.currentLevelXp} / {xpInfo.nextLevelXp} XP</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#7657F6] to-[#4385F5] transition-all duration-300"
                style={{ width: `${xpInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <AdSenseUnit placement="inContent" format="horizontal" />

      {/* Recommended Next Lesson + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#7657F6]">
              Recommended Next · {recommendedLevel?.shortTitle}
            </div>
            <h2 className="text-xl font-display font-bold text-[#101828] dark:text-white">
              {recommendedLesson.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {recommendedLesson.objective}
            </p>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {recommendedLesson.estimatedMinutes} min · Target {recommendedLesson.targetAccuracy}% accuracy · Goal {recommendedLesson.targetWpm} WPM
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openLesson(recommendedLesson.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
            >
              <span>Open lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('learn')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              View all 8 levels
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-display font-bold text-[#101828] dark:text-white">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openLesson(recommendedLesson.id)}
              className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#7657F6]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left"
            >
              <BookOpen className="w-5 h-5 text-[#7657F6] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">Continue Learning</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Next curriculum lesson</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('test')}
              className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#4385F5]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left"
            >
              <Timer className="w-5 h-5 text-[#4385F5] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">Start Typing Test</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">15s to 10m speed check</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => launchPractice('common-100')}
              className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#22C55E]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left"
            >
              <Dumbbell className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">Practice Now</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">14 focused drill topics</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('games')}
              className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left"
            >
              <Gamepad2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">Play Typing Game</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">5 interactive arcade modes</div>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
