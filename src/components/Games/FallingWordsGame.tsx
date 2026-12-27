import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, Play, RotateCcw } from 'lucide-react';
import { COMMON_100_WORDS, COMMON_EXTENDED_WORDS } from '../../data/practiceTexts';
import { useTypingStore } from '../../hooks/useTypingStore';
import { playErrorSound, playKeyClick } from '../../utils/sound';
import { calculateTypingMetrics } from '../../utils/typingMath';

type Difficulty = 'easy' | 'medium' | 'hard';

interface FallingItem {
  id: number;
  word: string;
  x: number; // percentage 8..82
  y: number; // percentage 0..100
  speed: number; // pct per second
}

const CFG: Record<Difficulty, { spawnMs: number; baseSpeed: number; pool: string[]; label: string }> = {
  easy: { spawnMs: 2500, baseSpeed: 7.5, pool: COMMON_100_WORDS.filter((w) => w.length >= 2 && w.length <= 5), label: 'Easy' },
  medium: { spawnMs: 1950, baseSpeed: 10.5, pool: COMMON_EXTENDED_WORDS.filter((w) => w.length >= 3 && w.length <= 7), label: 'Medium' },
  hard: { spawnMs: 1450, baseSpeed: 13.5, pool: COMMON_EXTENDED_WORDS.filter((w) => w.length >= 4 && w.length <= 10), label: 'Hard' },
};

export function FallingWordsGame({ onBack }: { onBack: () => void }) {
  const { progress, recordSession } = useTypingStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [items, setItems] = useState<FallingItem[]>([]);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [cleared, setCleared] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const nextIdRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);
  const statsRef = useRef({ score: 0, totalChars: 0, correctChars: 0, mistakes: 0, startedAt: 0 });
  statsRef.current = { score, totalChars, correctChars, mistakes, startedAt };

  const cfg = CFG[difficulty];

  const startGame = () => {
    const firstWord = cfg.pool[Math.floor(Math.random() * cfg.pool.length)];
    setItems([{ id: nextIdRef.current++, word: firstWord, x: 40, y: 2, speed: cfg.baseSpeed }]);
    setTyped('');
    setScore(0);
    setLives(5);
    setCleared(0);
    setTotalChars(0);
    setCorrectChars(0);
    setMistakes(0);
    setStartedAt(Date.now());
    finishedRef.current = false;
    setPhase('playing');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let lastTime = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      let dropped = 0;
      setItems((prev) => {
        const next: FallingItem[] = [];
        for (const item of prev) {
          const ny = item.y + item.speed * dt;
          if (ny >= 94) {
            dropped += 1;
          } else {
            next.push({ ...item, y: ny });
          }
        }
        return next;
      });

      if (dropped > 0) {
        playErrorSound(progress.settings.soundEffects);
        setLives((l) => Math.max(0, l - dropped));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [phase, progress.settings.soundEffects]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const spawner = window.setInterval(() => {
      const word = cfg.pool[Math.floor(Math.random() * cfg.pool.length)];
      const speedBoost = Math.min(8, Math.floor(statsRef.current.score / 120) * 1.1);
      setItems((prev) => [
        ...prev.slice(-10),
        {
          id: nextIdRef.current++,
          word,
          x: 8 + Math.random() * 72,
          y: 0,
          speed: cfg.baseSpeed + speedBoost + Math.random() * 1.8,
        },
      ]);
    }, cfg.spawnMs);
    return () => window.clearInterval(spawner);
  }, [phase, cfg]);

  useEffect(() => {
    if (phase === 'playing' && lives <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      setPhase('results');
      const s = statsRef.current;
      const elapsed = Math.max(2, (Date.now() - s.startedAt) / 1000);
      const metrics = calculateTypingMetrics(s.totalChars, s.correctChars, s.mistakes, elapsed);
      recordSession(
        {
          source: 'game',
          label: 'Falling Words',
          mode: difficulty,
          durationSeconds: elapsed,
          grossWpm: metrics.grossWpm,
          netWpm: metrics.netWpm,
          cpm: metrics.cpm,
          accuracy: metrics.accuracy,
          totalChars: s.totalChars,
          correctChars: s.correctChars,
          incorrectChars: Math.max(0, s.totalChars - s.correctChars),
          mistakes: s.mistakes,
          keyMistakes: {},
          pairMistakes: {},
        },
        { gameId: 'falling-words', gameScore: s.score }
      );
    }
  }, [phase, lives, difficulty, recordSession]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.trimStart();
    if (val.length > typed.length) {
      setTotalChars((c) => c + 1);
      const hasPrefix = items.some((it) => it.word.startsWith(val));
      if (hasPrefix) {
        setCorrectChars((c) => c + 1);
        playKeyClick(progress.settings.keyboardSounds);
      } else {
        setMistakes((m) => m + 1);
      }
    }

    const matchIdx = items.findIndex((it) => it.word === val.trim());
    if (matchIdx !== -1) {
      const matched = items[matchIdx];
      setItems((prev) => prev.filter((it) => it.id !== matched.id));
      setScore((s) => s + matched.word.length * 10);
      setCleared((c) => c + 1);
      setTyped('');
      return;
    }
    setTyped(val);
  };

  const bestRecord = progress.gameRecords['falling-words'];
  const elapsed = startedAt ? Math.max(1, (Date.now() - startedAt) / 1000) : 1;
  const metrics = calculateTypingMetrics(totalChars, correctChars, mistakes, elapsed);

  return (
    <div className="space-y-6 animate-pop-in max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#7657F6]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to games</span>
      </button>

      {phase === 'intro' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#4385F5]">Game 2 · Visual Scanning</div>
            <h1 className="text-3xl font-display font-bold text-[#101828] dark:text-white">Falling Words</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Type each falling word before it reaches the bottom line. You have 5 lives—speed gradually increases as your score climbs!
            </p>
          </div>

          {bestRecord && (
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Personal best: <strong className="text-[#101828] dark:text-white">{bestRecord.highScore} pts</strong> · {bestRecord.plays} plays
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  difficulty === d
                    ? 'bg-[#7657F6] text-white border-[#7657F6]'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {CFG[d].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>Start Falling Words</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 px-1 tabular-nums">
            <div className="flex items-center gap-6">
              <div>
                <span className="text-xs text-slate-500 mr-2">Score</span>
                <span className="text-xl font-display font-bold text-[#7657F6]">{score}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 mr-2">Cleared</span>
                <span className="text-xl font-display font-bold">{cleared}</span>
              </div>
            </div>
            <div className="flex items-center gap-1" aria-label={`${lives} lives left`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-5 h-5 ${i < lives ? 'text-[#EF4444] fill-[#EF4444]' : 'text-slate-300 dark:text-slate-700'}`}
                />
              ))}
            </div>
          </div>

          <div
            className="relative h-[360px] sm:h-[400px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 overflow-hidden cursor-text"
            onClick={() => inputRef.current?.focus()}
          >
            {items.map((item) => {
              const matching = typed.length > 0 && item.word.startsWith(typed);
              return (
                <div
                  key={item.id}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`absolute px-3 py-1.5 rounded-xl font-mono text-sm font-bold border shadow-xs select-none transition-colors ${
                    matching
                      ? 'bg-[#7657F6] text-white border-[#6443EE] shadow-md z-10'
                      : 'bg-white dark:bg-slate-800 text-[#101828] dark:text-white border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {matching ? (
                    <>
                      <span className="underline decoration-2">{item.word.slice(0, typed.length)}</span>
                      <span className="opacity-80">{item.word.slice(typed.length)}</span>
                    </>
                  ) : (
                    item.word
                  )}
                </div>
              );
            })}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#EF4444]/60" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleInput}
            placeholder="Type any falling word..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full px-5 py-3.5 rounded-2xl border-2 border-[#7657F6]/40 focus:border-[#7657F6] bg-white dark:bg-slate-900 text-center font-mono text-lg font-semibold focus:outline-none"
          />
        </div>
      )}

      {phase === 'results' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 animate-pop-in">
          <div>
            <div className="text-xs font-medium text-[#4385F5]">Game Over</div>
            <h2 className="text-3xl font-display font-bold tabular-nums">{score} points</h2>
          </div>
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Words caught</div>
              <div className="text-2xl font-display font-bold">{cleared}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Net WPM</div>
              <div className="text-2xl font-display font-bold">{metrics.netWpm}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Accuracy</div>
              <div className="text-2xl font-display font-bold text-[#16A34A]">{metrics.accuracy}%</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play again</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
            >
              All games
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
