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
import { ArrowRight } from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { useTypingStore } from '../hooks/useTypingStore';
import {
  formatDuration,
  formatMonthDay,
  formatShortDate,
  generateImprovementAdvice,
  getRecentDateKeys,
  getSummaryStats,
  getTopMistakePairs,
  getWeakKeys,
} from '../utils/typingMath';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { AdSenseUnit } from '../components/AdSenseUnit';

type RangeKey = '7d' | '14d' | '30d';

export function ProgressPage() {
  const { progress, launchPractice, setActiveRoute } = useTypingStore();
  const [range, setRange] = useState<RangeKey>('7d');

  const stats = useMemo(() => getSummaryStats(progress), [progress]);
  const weakKeys = useMemo(() => getWeakKeys(progress.keyMistakes, progress.keyAttempts, 8), [progress.keyMistakes, progress.keyAttempts]);
  const topPairs = useMemo(() => getTopMistakePairs(progress.pairMistakes, 6), [progress.pairMistakes]);

  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  const chartData = useMemo(() => {
    return getRecentDateKeys(days).map((dateKey) => {
      const day = progress.dailyActivity[dateKey];
      const avgWpm = day && day.wpmCount > 0 ? Math.round((day.wpmSum / day.wpmCount) * 10) / 10 : 0;
      const avgAcc = day && day.accuracyCount > 0 ? Math.round((day.accuracySum / day.accuracyCount) * 10) / 10 : 0;
      const minutes = day ? Math.round((day.practiceSeconds / 60) * 10) / 10 : 0;
      return {
        label: days <= 7 ? formatShortDate(dateKey) : formatMonthDay(dateKey),
        dateKey,
        wpm: avgWpm,
        accuracy: avgAcc,
        minutes,
        xp: day?.xpEarned ?? 0,
      };
    });
  }, [progress.dailyActivity, days]);

  const hasChartData = chartData.some((d) => d.wpm > 0 || d.minutes > 0);
  const advice = generateImprovementAdvice(
    stats.avgWpm,
    stats.avgAccuracy,
    weakKeys.reduce((acc, w) => acc + w.mistakes, 0),
    weakKeys.map((w) => w.key)
  );

  const recentHistory = useMemo(
    () => [...progress.history].reverse().slice(0, 12),
    [progress.history]
  );

  const heatKeys = useMemo(() => {
    const out: Record<string, number> = {};
    Object.entries(progress.keyMistakes).forEach(([k, v]) => {
      if (v > 0 && k.length === 1) out[k.toLowerCase()] = v;
    });
    return out;
  }, [progress.keyMistakes]);

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#4385F5]">Real Stored Analytics</div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
            Progress & Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Track your speed, accuracy, consistency, and trickiest keys using your locally saved history.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start">
          {([
            { id: '7d', label: '7 Days' },
            { id: '14d', label: '14 Days' },
            { id: '30d', label: '30 Days' },
          ] as const).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                range === r.id
                  ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
        {[
          { label: 'Net WPM (Avg)', value: `${stats.avgWpm}`, sub: `Gross avg ${stats.avgGrossWpm}` },
          { label: 'Best Net WPM', value: `${stats.bestWpm}`, sub: stats.skillTier },
          { label: 'Avg Accuracy', value: stats.totalSessions ? `${stats.avgAccuracy}%` : '—', sub: `Best ${stats.bestAccuracy}%` },
          { label: 'Total Practice', value: formatDuration(progress.totalPracticeSeconds), sub: `${stats.totalTests} tests · ${stats.completedLessons}/${LESSONS.length} lessons` },
          { label: 'Current Streak', value: `${progress.currentStreak} days`, sub: `Longest ${progress.longestStreak} days` },
          { label: 'Total Sessions', value: `${stats.totalSessions}`, sub: 'Lessons, tests & games' },
          { label: 'Total XP', value: progress.xp.toLocaleString(), sub: 'Accuracy-weighted XP' },
          { label: 'Badges Earned', value: `${Object.keys(progress.unlockedAchievements).length}`, sub: 'Unlocked milestones' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">{card.label}</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">{card.value}</div>
            <div className="text-[11px] text-slate-400">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div>
            <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Speed Improvement</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Average daily Net WPM</p>
          </div>
          <div className="h-[240px] w-full">
            {!hasChartData ? (
              <div className="h-full rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 px-6 text-center">
                No sessions in this range yet. Take a quick typing test to plot your speed trend.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="progWpm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7657F6" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#7657F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: progress.settings.theme === 'dark' ? '#0F172A' : '#FFFFFF',
                      borderColor: progress.settings.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="wpm" name="Net WPM" stroke="#7657F6" strokeWidth={2.5} fill="url(#progWpm)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div>
            <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Practice Consistency</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Minutes practiced per day</p>
          </div>
          <div className="h-[240px] w-full">
            {!hasChartData ? (
              <div className="h-full rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 px-6 text-center">
                Daily minutes appear automatically as you complete lessons, tests, and games.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: progress.settings.theme === 'dark' ? '#0F172A' : '#FFFFFF',
                      borderColor: progress.settings.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" name="Minutes" fill="#22C55E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Difficult Keys Heatmap + Mistake Pairs */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#101828] dark:text-white">
              Most Difficult Keys Heatmap
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Red badges indicate characters with the highest mistake counts across your history.
            </p>
          </div>
          {weakKeys.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const chars = weakKeys.map((k) => k.key).join('');
                const drillWords = Array.from({ length: 12 })
                  .map((_, i) => chars.slice(0, 4).split('').sort(() => (i % 2 === 0 ? 1 : -1)).join(''))
                  .join(' ');
                launchPractice('custom', `Targeted drill for your trickiest keys: ${drillWords} ${drillWords}`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-xs font-semibold"
            >
              <span>Practice weak keys</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <VirtualKeyboard
          keyHeatmap={heatKeys}
          showHandGuide={false}
          showFingerColors={false}
          compact
        />

        {topPairs.length > 0 && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Frequently mistyped substitutions (Expected → Typed)
            </h3>
            <div className="flex flex-wrap gap-3">
              {topPairs.map((item) => (
                <div
                  key={item.pair}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums"
                >
                  <span className="font-bold text-[#101828] dark:text-white">{item.expected}</span>
                  <span className="mx-1 text-slate-400">→</span>
                  <span className="font-bold text-[#EF4444]">{item.typed}</span>
                  <span className="ml-2 text-slate-400 font-sans">×{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">
          Recommendations Based on Your Data
        </h2>
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          {advice.map((line, i) => (
            <li key={i}>• {line}</li>
          ))}
        </ul>
      </div>

      <AdSenseUnit placement="inContent" format="horizontal" />

      {/* Recent History Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Recent Sessions</h2>
          <span className="text-xs text-slate-400 tabular-nums">{progress.history.length} total</span>
        </div>

        {recentHistory.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">No recorded sessions yet.</p>
            <button
              type="button"
              onClick={() => setActiveRoute('test')}
              className="px-4 py-2 rounded-xl bg-[#7657F6] text-white text-xs font-semibold"
            >
              Take your first typing test
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-3">Activity</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Net WPM</th>
                  <th className="px-4 py-3 text-right">Accuracy</th>
                  <th className="px-4 py-3 text-right">Duration</th>
                  <th className="px-6 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {recentHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-medium text-[#101828] dark:text-white">{row.label}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 capitalize">{row.source}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#7657F6]">{row.netWpm}</td>
                    <td className="px-4 py-3 text-right font-medium text-[#16A34A] dark:text-[#4ADE80]">{row.accuracy}%</td>
                    <td className="px-4 py-3 text-right text-slate-500">{Math.round(row.durationSeconds)}s</td>
                    <td className="px-6 py-3 text-right text-xs text-slate-400">
                      {new Date(row.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
