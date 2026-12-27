import { useState } from 'react';
import { Flame, ArrowDownWideNarrow, Timer, ShieldCheck, CalendarCheck, Play } from 'lucide-react';
import { useTypingStore } from '../hooks/useTypingStore';
import type { GameId } from '../types';
import { WordRushGame } from '../components/Games/WordRushGame';
import { FallingWordsGame } from '../components/Games/FallingWordsGame';
import { SpeedChallengeGame } from '../components/Games/SpeedChallengeGame';
import { AccuracyMasterGame } from '../components/Games/AccuracyMasterGame';
import { DailyChallengeGame } from '../components/Games/DailyChallengeGame';

const GAME_CATALOG: Array<{
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  icon: typeof Flame;
}> = [
  {
    id: 'word-rush',
    title: 'Word Rush',
    subtitle: 'Reflex & Combo Streaks',
    description: 'Words appear one by one with a ticking fuse bar. Type cleanly to build combo multipliers before time expires.',
    accent: 'text-[#7657F6]',
    icon: Flame,
  },
  {
    id: 'falling-words',
    title: 'Falling Words',
    subtitle: 'Visual Scanning Arcade',
    description: 'Catch falling words before they hit the bottom line. Speed scales smoothly as your score climbs.',
    accent: 'text-[#4385F5]',
    icon: ArrowDownWideNarrow,
  },
  {
    id: 'speed-challenge',
    title: 'Speed Challenge',
    subtitle: 'Pure Word Sprint',
    description: 'Type as many accurate words as possible in 30, 60, or 90 seconds using spacebar word submission.',
    accent: 'text-[#22C55E]',
    icon: Timer,
  },
  {
    id: 'accuracy-master',
    title: 'Accuracy Master',
    subtitle: 'Precision Sentences',
    description: 'Complete curated sentences with minimal errors. Rewards calm focus and zero-mistake streaks.',
    accent: 'text-emerald-500',
    icon: ShieldCheck,
  },
  {
    id: 'daily-challenge',
    title: 'Daily Typing Challenge',
    subtitle: 'Fresh Daily Passage',
    description: 'One shared passage per calendar day with a personal record tracker and +60 bonus XP.',
    accent: 'text-amber-500',
    icon: CalendarCheck,
  },
];

export function GamesPage() {
  const { progress } = useTypingStore();
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  if (activeGame === 'word-rush') return <WordRushGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'falling-words') return <FallingWordsGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'speed-challenge') return <SpeedChallengeGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'accuracy-master') return <AccuracyMasterGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'daily-challenge') return <DailyChallengeGame onBack={() => setActiveGame(null)} />;

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="space-y-1">
        <div className="text-xs font-medium text-amber-500">5 Playable Modes</div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
          Typing Games
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Build speed, scanning reflexes, and precision through fun, bite-sized games that save your personal bests automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {GAME_CATALOG.map((game) => {
          const Icon = game.icon;
          const record = progress.gameRecords[game.id];

          return (
            <div
              key={game.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center ${game.accent}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {game.subtitle}
                  </span>
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-display font-bold text-[#101828] dark:text-white">
                    {game.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {game.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{record ? `Best: ${record.highScore} pts` : 'Not played yet'}</span>
                  <span>{record ? `${record.plays} play${record.plays === 1 ? '' : 's'}` : 'Ready'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGame(game.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Play {game.title}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
