import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Flame, Clock } from 'lucide-react';
import { COMMON_100_WORDS, COMMON_EXTENDED_WORDS, DIFFICULT_WORDS } from '../../data/practiceTexts';
import { useTypingStore } from '../../hooks/useTypingStore';
import { playErrorSound, playKeyClick, playSuccessChime } from '../../utils/sound';
import { calculateTypingMetrics } from '../../utils/typingMath';

type Difficulty = 'easy' | 'medium' | 'hard';

const DIFF_CONFIG: Record<Difficulty, { seconds: number; totalTime: number; pool: string[]; label: string }> = {
  easy: { seconds: 7, totalTime: 45, pool: COMMON_100_WORDS.filter((w) => w.length >= 2 && w.length <= 5), label: 'Easy (7s/word)' },
  medium: { seconds: 5, totalTime: 60, pool: COMMON_EXTENDED_WORDS.filter((w) => w.length >= 3 && w.length <= 8), label: 'Medium (5s/word)' },
  hard: { seconds: 3.8, totalTime: 60, pool: [...COMMON_EXTENDED_WORDS.filter((w) => w.length >= 5), ...DIFFICULT_WORDS], label: 'Hard (3.8s/word)' },
};

function pickWord(pool: string[], exclude?: string): string {
  for (let i = 0; i < 6; i++) {
    const w = pool[Math.floor(Math.random() * pool.length)];
    if (w !== exclude) return w;
  }
  return pool[0];
}

export function WordRushGame({ onBack }: { onBack: () => void }) {
  const { progress, recordSession } = useTypingStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [currentWord, setCurrentWord] = useState('');
  const [typed, setTyped] = useState('');
  const [wordTimeLeft, setWordTimeLeft] = useState(5);
  const [totalLeft, setTotalLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wordsCleared, setWordsCleared] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [missedWords, setMissedWords] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  const cfg = DIFF_CONFIG[difficulty];

  const startGame = () => {
    const first = pickWord(cfg.pool);
    setCurrentWord(first);
    setTyped('');
    setWordTimeLeft(cfg.seconds);
    setTotalLeft(cfg.totalTime);
    setScore(0);
    setCombo(0);
    setWordsCleared(0);
    setCorrectChars(0);
    setTotalChars(0);
    setMistakes(0);
    setMissedWords(0);
    finishedRef.current = false;
    setPhase('playing');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTotalLeft((t) => Math.max(0, t - 0.1));
      setWordTimeLeft((wt) => {
        if (wt <= 0.1) {
          setCombo(0);
          setMissedWords((m) => m + 1);
          playErrorSound(progress.settings.soundEffects);
          setCurrentWord((prev) => pickWord(cfg.pool, prev));
          setTyped('');
          return cfg.seconds;
        }
        return wt - 0.1;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, cfg.seconds, cfg.pool, progress.settings.soundEffects]);

  useEffect(() => {
    if (phase === 'playing' && totalLeft <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      setPhase('results');
      const metrics = calculateTypingMetrics(totalChars, correctChars, mistakes, cfg.totalTime);
      recordSession(
        {
          source: 'game',
          label: 'Word Rush',
          mode: difficulty,
          durationSeconds: cfg.totalTime,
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
        { gameId: 'word-rush', gameScore: score }
      );
    }
  }, [phase, totalLeft, totalChars, correctChars, mistakes, cfg.totalTime, difficulty, score, recordSession]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\s+/g, '');
    if (val.length > typed.length) {
      const idx = val.length - 1;
      setTotalChars((c) => c + 1);
      if (val[idx] === currentWord[idx]) {
        setCorrectChars((c) => c + 1);
        playKeyClick(progress.settings.keyboardSounds);
      } else {
        setMistakes((m) => m + 1);
        playErrorSound(progress.settings.soundEffects);
      }
    }
    setTyped(val);

    if (val === currentWord) {
      const nextCombo = combo + 1;
      const bonus = Math.round(10 + nextCombo * 3 + wordTimeLeft * 4);
      setScore((s) => s + bonus);
      setCombo(nextCombo);
      setWordsCleared((w) => w + 1);
      playSuccessChime(progress.settings.soundEffects);
      setCurrentWord(pickWord(cfg.pool, currentWord));
      setTyped('');
      setWordTimeLeft(cfg.seconds);
    }
  };

  const bestRecord = progress.gameRecords['word-rush'];
  const metrics = calculateTypingMetrics(totalChars, correctChars, mistakes, Math.max(1, cfg.totalTime - totalLeft));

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
            <div className="text-xs font-medium text-[#7657F6]">Game 1 · Reflex & Rhythm</div>
            <h1 className="text-3xl font-display font-bold text-[#101828] dark:text-white">Word Rush</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Type each word cleanly before its timer bar empties. Keep streaks alive to multiply your score!
            </p>
          </div>

          {bestRecord && (
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Personal best: <strong className="text-[#101828] dark:text-white">{bestRecord.highScore} pts</strong> · Best {bestRecord.bestWpm} WPM · {bestRecord.plays} plays
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Difficulty</div>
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
                  {DIFF_CONFIG[d].label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>Start Word Rush</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 tabular-nums">
            <div className="flex items-center gap-5">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Score</div>
                <div className="text-2xl font-display font-bold text-[#7657F6]">{score}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Combo</div>
                <div className="text-2xl font-display font-bold inline-flex items-center gap-1 text-amber-500">
                  <Flame className="w-5 h-5" />
                  <span>{combo}x</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Words</div>
                <div className="text-2xl font-display font-bold text-[#101828] dark:text-white">{wordsCleared}</div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm font-bold">
              <Clock className="w-4 h-4 text-[#4385F5]" />
              <span>{Math.ceil(totalLeft)}s</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-500 tabular-nums">
              <span>Word timer</span>
              <span>{wordTimeLeft.toFixed(1)}s</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${wordTimeLeft / cfg.seconds < 0.3 ? 'bg-[#EF4444]' : 'bg-gradient-to-r from-[#7657F6] to-[#4385F5]'}`}
                style={{ width: `${Math.max(0, (wordTimeLeft / cfg.seconds) * 100)}%` }}
              />
            </div>
          </div>

          <div className="py-8 text-center">
            <div className="text-4xl sm:text-5xl font-mono font-bold tracking-wide select-none">
              {currentWord.split('').map((ch, idx) => {
                const isTyped = idx < typed.length;
                const ok = isTyped && typed[idx] === ch;
                return (
                  <span
                    key={idx}
                    className={
                      !isTyped
                        ? 'text-slate-300 dark:text-slate-600'
                        : ok
                          ? 'text-[#22C55E]'
                          : 'text-[#EF4444] underline'
                    }
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleInput}
            placeholder="Type the word above..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full px-5 py-3.5 rounded-2xl border-2 border-[#7657F6]/40 focus:border-[#7657F6] bg-slate-50 dark:bg-slate-800 text-center font-mono text-xl font-semibold text-[#101828] dark:text-white focus:outline-none"
          />
        </div>
      )}

      {phase === 'results' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 animate-pop-in">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#22C55E]">Round Complete</div>
            <h2 className="text-3xl font-display font-bold text-[#101828] dark:text-white tabular-nums">
              {score} points
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Words cleared</div>
              <div className="text-2xl font-display font-bold">{wordsCleared}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Missed</div>
              <div className="text-2xl font-display font-bold">{missedWords}</div>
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
