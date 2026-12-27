import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Clock } from 'lucide-react';
import { COMMON_100_WORDS, COMMON_EXTENDED_WORDS, DIFFICULT_WORDS } from '../../data/practiceTexts';
import { useTypingStore } from '../../hooks/useTypingStore';
import { playKeyClick } from '../../utils/sound';
import { calculateTypingMetrics } from '../../utils/typingMath';

type Difficulty = 'easy' | 'medium' | 'hard';

function buildWordQueue(diff: Difficulty, count = 120): string[] {
  const pool =
    diff === 'easy'
      ? COMMON_100_WORDS
      : diff === 'medium'
        ? COMMON_EXTENDED_WORDS
        : [...COMMON_EXTENDED_WORDS, ...DIFFICULT_WORDS];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
}

export function SpeedChallengeGame({ onBack }: { onBack: () => void }) {
  const { progress, recordSession } = useTypingStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [duration, setDuration] = useState(30);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [words, setWords] = useState<string[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [correctWords, setCorrectWords] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  const startGame = () => {
    setWords(buildWordQueue(difficulty, 140));
    setWordIdx(0);
    setTyped('');
    setTimeLeft(duration);
    setCorrectWords(0);
    setCorrectChars(0);
    setTotalChars(0);
    setMistakes(0);
    finishedRef.current = false;
    setPhase('playing');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 0.2));
    }, 200);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      setPhase('results');
      const metrics = calculateTypingMetrics(totalChars, correctChars, mistakes, duration);
      const score = correctWords * 25 + Math.round(metrics.accuracy);
      recordSession(
        {
          source: 'game',
          label: 'Speed Challenge',
          mode: `${difficulty} · ${duration}s`,
          durationSeconds: duration,
          grossWpm: metrics.grossWpm,
          netWpm: metrics.netWpm,
          cpm: metrics.cpm,
          accuracy: metrics.accuracy,
          totalChars,
          correctChars,
          incorrectChars: Math.max(0, totalChars - correctChars),
          mistakes,
          keyMistakes: {},
          pairMistakes: {},
        },
        { gameId: 'speed-challenge', gameScore: score }
      );
    }
  }, [phase, timeLeft, totalChars, correctChars, mistakes, duration, correctWords, difficulty, recordSession]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const current = words[wordIdx] || '';

    if (val.endsWith(' ')) {
      const attempt = val.trim();
      if (!attempt) {
        setTyped('');
        return;
      }
      setTotalChars((c) => c + attempt.length + 1);
      if (attempt === current) {
        setCorrectWords((w) => w + 1);
        setCorrectChars((c) => c + current.length + 1);
        playKeyClick(progress.settings.keyboardSounds);
      } else {
        setMistakes((m) => m + 1);
      }
      setWordIdx((i) => i + 1);
      setTyped('');
      return;
    }
    setTyped(val);
  };

  const bestRecord = progress.gameRecords['speed-challenge'];
  const elapsed = Math.max(1, duration - timeLeft);
  const metrics = calculateTypingMetrics(totalChars, correctChars, mistakes, elapsed);
  const visibleSlice = words.slice(wordIdx, wordIdx + 12);

  return (
    <div className="space-y-6 animate-pop-in max-w-3xl">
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
            <div className="text-xs font-medium text-[#22C55E]">Game 3 · Pure Word Sprint</div>
            <h1 className="text-3xl font-display font-bold text-[#101828] dark:text-white">Speed Challenge</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Type each word and press Space to advance. Score as many clean, accurate words as possible before the clock hits zero.
            </p>
          </div>
          {bestRecord && (
            <div className="text-xs text-slate-500 tabular-nums">
              Personal best: <strong className="text-[#101828] dark:text-white">{bestRecord.highScore} pts</strong> · {bestRecord.bestWpm} WPM
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-500">Difficulty</div>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border capitalize ${
                      difficulty === d ? 'bg-[#7657F6] text-white border-[#7657F6]' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-500">Time limit</div>
              <div className="flex gap-2">
                {[30, 60, 90].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDuration(sec)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border tabular-nums ${
                      duration === sec ? 'bg-[#7657F6] text-white border-[#7657F6]' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>Start Speed Challenge</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 tabular-nums">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[11px] text-slate-500">Words</div>
                <div className="text-2xl font-display font-bold text-[#7657F6]">{correctWords}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Net WPM</div>
                <div className="text-2xl font-display font-bold">{metrics.netWpm}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Accuracy</div>
                <div className="text-2xl font-display font-bold text-[#16A34A]">{metrics.accuracy}%</div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm font-bold">
              <Clock className="w-4 h-4 text-[#4385F5]" />
              <span>{Math.ceil(timeLeft)}s</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 flex flex-wrap gap-3 font-mono text-xl leading-relaxed select-none">
            {visibleSlice.map((w, i) => {
              const isCurrent = i === 0;
              const wrongPrefix = isCurrent && typed.length > 0 && !w.startsWith(typed);
              return (
                <span
                  key={`${wordIdx + i}-${w}`}
                  className={
                    isCurrent
                      ? wrongPrefix
                        ? 'px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-950/60 text-[#EF4444]'
                        : 'px-2.5 py-1 rounded-lg bg-[#7657F6]/15 text-[#7657F6] dark:text-[#A78BFA] font-bold'
                      : 'px-2.5 py-1 text-slate-400 dark:text-slate-500'
                  }
                >
                  {w}
                </span>
              );
            })}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleInput}
            placeholder="Type highlighted word and press Space..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full px-5 py-3.5 rounded-2xl border-2 border-[#7657F6]/40 focus:border-[#7657F6] bg-white dark:bg-slate-800 text-center font-mono text-lg font-semibold focus:outline-none"
          />
        </div>
      )}

      {phase === 'results' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 animate-pop-in">
          <div>
            <div className="text-xs font-medium text-[#22C55E]">Sprint Finished</div>
            <h2 className="text-3xl font-display font-bold tabular-nums">{correctWords} correct words</h2>
          </div>
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Score</div>
              <div className="text-2xl font-display font-bold text-[#7657F6]">
                {correctWords * 25 + Math.round(metrics.accuracy)}
              </div>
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
          <div className="flex gap-3">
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
