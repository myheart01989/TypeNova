import { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, ArrowRight, Flag, Award } from 'lucide-react';
import { getDailyChallengePassage } from '../data/practiceTexts';
import { useTypingStore } from '../hooks/useTypingStore';
import type { ChallengeProgress } from '../types';
import { getSummaryStats, getTodayKey } from '../utils/typingMath';
import { DailyChallengeGame } from '../components/Games/DailyChallengeGame';

export function ChallengesPage() {
  const { progress, setActiveRoute } = useTypingStore();
  const [playingDaily, setPlayingDaily] = useState(false);

  const todayKey = getTodayKey();
  const dailyPassage = getDailyChallengePassage(todayKey);
  const dailyRecord = progress.dailyChallengeRecords[todayKey];
  const stats = useMemo(() => getSummaryStats(progress), [progress]);

  const challenges = useMemo<ChallengeProgress[]>(() => {
    const todayData = progress.dailyActivity[todayKey];
    const todayMinutes = Math.floor((todayData?.practiceSeconds ?? 0) / 60);
    const totalDailyCompleted = Object.keys(progress.dailyChallengeRecords).length;
    const highAccSessions = progress.history.filter((h) => h.accuracy >= 96 && h.totalChars >= 40).length;

    return [
      {
        id: 'daily-run',
        title: 'Finish Today’s Challenge',
        description: 'Complete the featured daily passage to earn bonus XP and record a daily score.',
        category: 'daily',
        targetValue: 1,
        currentValue: dailyRecord ? 1 : 0,
        completed: Boolean(dailyRecord),
        xpReward: 60,
        unit: 'run',
        actionRoute: 'challenges',
      },
      {
        id: 'daily-time',
        title: 'Hit Your Daily Practice Goal',
        description: `Complete ${progress.settings.dailyGoalMinutes} minutes of focused typing today.`,
        category: 'consistency',
        targetValue: progress.settings.dailyGoalMinutes,
        currentValue: Math.min(progress.settings.dailyGoalMinutes, todayMinutes),
        completed: todayMinutes >= progress.settings.dailyGoalMinutes,
        xpReward: 50,
        unit: 'min',
        actionRoute: 'practice',
      },
      {
        id: 'speed-ladder-30',
        title: 'Break 30 Net WPM',
        description: 'Reach 30 Net WPM with steady accuracy across a test or lesson.',
        category: 'speed',
        targetValue: 30,
        currentValue: Math.min(30, Math.round(stats.bestWpm)),
        completed: stats.bestWpm >= 30,
        xpReward: 100,
        unit: 'WPM',
        actionRoute: 'test',
      },
      {
        id: 'speed-ladder-50',
        title: 'Break 50 Net WPM',
        description: 'Build confident everyday fluency at 50 Net WPM or faster.',
        category: 'speed',
        targetValue: 50,
        currentValue: Math.min(50, Math.round(stats.bestWpm)),
        completed: stats.bestWpm >= 50,
        xpReward: 160,
        unit: 'WPM',
        actionRoute: 'test',
      },
      {
        id: 'precision-3',
        title: 'Three Clean Sessions',
        description: 'Complete 3 sessions (40+ chars) with 96% or higher accuracy.',
        category: 'accuracy',
        targetValue: 3,
        currentValue: Math.min(3, highAccSessions),
        completed: highAccSessions >= 3,
        xpReward: 120,
        unit: 'sessions',
        actionRoute: 'practice',
      },
      {
        id: 'daily-collector',
        title: 'Five Daily Challenges',
        description: 'Complete 5 different calendar-day typing challenges over time.',
        category: 'consistency',
        targetValue: 5,
        currentValue: Math.min(5, totalDailyCompleted),
        completed: totalDailyCompleted >= 5,
        xpReward: 200,
        unit: 'days',
        actionRoute: 'challenges',
      },
    ];
  }, [progress, todayKey, dailyRecord, stats.bestWpm]);

  if (playingDaily) {
    return <DailyChallengeGame onBack={() => setPlayingDaily(false)} />;
  }

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="space-y-1">
        <div className="text-xs font-medium text-[#7657F6]">Daily & Milestone Targets</div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
          Challenges
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Turn practice into a motivating routine with fresh daily passages and realistic speed/accuracy goals.
        </p>
      </div>

      {/* Featured Daily Challenge */}
      <section className="rounded-3xl bg-gradient-to-br from-[#7657F6] to-[#4385F5] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-white/90">
            <CalendarCheck className="w-4 h-4" />
            <span>{todayKey} · Featured Challenge · +60 Bonus XP</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">{dailyPassage.title}</h2>
          <p className="text-sm text-white/85 leading-relaxed">
            {dailyRecord
              ? `Completed today with ${dailyRecord.score} pts (${dailyRecord.wpm} WPM, ${dailyRecord.accuracy}% accuracy). You can replay anytime to raise your personal best.`
              : 'Type today’s curated paragraph with clean accuracy to record your score and keep your daily streak alive.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPlayingDaily(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#101828] hover:bg-slate-100 text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
        >
          <span>{dailyRecord ? 'Replay Challenge' : 'Start Daily Challenge'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Active Milestone Challenges */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((ch) => {
          const pct = Math.min(100, Math.round((ch.currentValue / Math.max(1, ch.targetValue)) * 100));
          return (
            <div
              key={ch.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 capitalize">
                    <Flag className="w-3.5 h-3.5" />
                    <span>{ch.category} · +{ch.xpReward} XP</span>
                  </span>
                  {ch.completed && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Done</span>
                    </span>
                  )}
                </div>
                <h3 className="text-base font-display font-bold text-[#101828] dark:text-white">{ch.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ch.description}</p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Progress</span>
                  <span>
                    {ch.currentValue} / {ch.targetValue} {ch.unit} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${ch.completed ? 'bg-[#22C55E]' : 'bg-[#7657F6]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {!ch.completed && (
                  <button
                    type="button"
                    onClick={() => {
                      if (ch.actionRoute === 'challenges') setPlayingDaily(true);
                      else setActiveRoute(ch.actionRoute);
                    }}
                    className="text-xs font-semibold text-[#7657F6] hover:underline"
                  >
                    Go practice →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Recent Daily Records */}
      {Object.keys(progress.dailyChallengeRecords).length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">
              Your Daily Challenge Log
            </h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {Object.entries(progress.dailyChallengeRecords)
              .sort(([a], [b]) => b.localeCompare(a))
              .slice(0, 7)
              .map(([dateKey, rec]) => (
                <div key={dateKey} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{dateKey}</span>
                  <div className="flex items-center gap-5">
                    <span className="font-semibold text-[#7657F6]">{rec.score} pts</span>
                    <span className="text-slate-700 dark:text-slate-200">{rec.wpm} WPM</span>
                    <span className="text-[#16A34A] dark:text-[#4ADE80]">{rec.accuracy}% acc</span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
