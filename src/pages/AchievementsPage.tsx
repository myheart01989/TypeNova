import { useMemo, useState } from 'react';
import {
  Footprints,
  Timer,
  Keyboard,
  Zap,
  Gauge,
  Flame,
  Rocket,
  Crown,
  Target,
  ShieldCheck,
  CalendarCheck,
  Award,
  BookOpen,
  GraduationCap,
  Gamepad2,
  Clock,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { ACHIEVEMENTS, evaluateAchievementProgress } from '../data/achievements';
import { useTypingStore } from '../hooks/useTypingStore';
import { getXpLevelInfo } from '../utils/typingMath';

const ICON_MAP: Record<string, typeof Award> = {
  Footprints,
  Timer,
  Keyboard,
  Zap,
  Gauge,
  Flame,
  Rocket,
  Crown,
  Target,
  ShieldCheck,
  CalendarCheck,
  Award,
  BookOpen,
  GraduationCap,
  Gamepad2,
  Clock,
};

export function AchievementsPage() {
  const { progress } = useTypingStore();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const xpInfo = useMemo(() => getXpLevelInfo(progress.xp), [progress.xp]);
  const unlockedCount = Object.keys(progress.unlockedAchievements).length;

  const list = useMemo(() => {
    return ACHIEVEMENTS.map((def) => {
      const unlocked = Boolean(progress.unlockedAchievements[def.id]);
      const status = evaluateAchievementProgress(def.id, progress);
      return { def, unlocked, status };
    }).filter((item) => {
      if (filter === 'unlocked') return item.unlocked;
      if (filter === 'locked') return !item.unlocked;
      return true;
    });
  }, [progress, filter]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* XP & Level Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#7657F6]">
            Level {xpInfo.level} · {xpInfo.title}
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
            Achievements & Milestones
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Badges reward steady accuracy, daily consistency, and thoughtful practice—never reckless speed alone.
          </p>
        </div>

        <div className="w-full lg:w-72 space-y-2 shrink-0 tabular-nums">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{progress.xp.toLocaleString()} Total XP</span>
            <span>{unlockedCount} / {ACHIEVEMENTS.length} badges</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#7657F6] to-[#4385F5] transition-all duration-300"
              style={{ width: `${xpInfo.progressPercent}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400">
            {xpInfo.nextLevelXp - xpInfo.currentLevelXp} XP until Level {xpInfo.level + 1}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 w-fit">
        {([
          { id: 'all', label: `All (${ACHIEVEMENTS.length})` },
          { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
          { id: 'locked', label: `Locked (${ACHIEVEMENTS.length - unlockedCount})` },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filter === tab.id
                ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      {list.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No badges match this filter yet. Keep practicing to unlock more milestones!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {list.map(({ def, unlocked, status }) => {
            const Icon = ICON_MAP[def.iconName] ?? Award;
            const pct = Math.min(100, Math.round((status.current / Math.max(1, status.target)) * 100));

            return (
              <div
                key={def.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  unlocked
                    ? 'bg-white dark:bg-slate-900 border-[#7657F6]/40 shadow-xs'
                    : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        unlocked
                          ? 'bg-[#7657F6] text-white'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    {unlocked ? (
                      <CheckCircle2 className="w-5 h-5 text-[#22C55E]" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-display font-bold text-[#101828] dark:text-white">
                      {def.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {def.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>
                      {status.current}/{status.target} {def.unit}
                    </span>
                    <span className="font-semibold text-[#7657F6]">+{def.xpReward} XP</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${unlocked ? 'bg-[#22C55E]' : 'bg-[#7657F6]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
