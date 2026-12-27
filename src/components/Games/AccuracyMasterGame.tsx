import { useState } from 'react';
import { ArrowLeft, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { LONG_SENTENCES, SHORT_SENTENCES, SYMBOL_PUNCTUATION_TEXTS } from '../../data/practiceTexts';
import { useTypingStore } from '../../hooks/useTypingStore';
import { TypingArea, type TypingFinishPayload } from '../TypingArea';

type Difficulty = 'easy' | 'medium' | 'hard';

function pickPassage(diff: Difficulty): string {
  const pool =
    diff === 'easy'
      ? SHORT_SENTENCES
      : diff === 'medium'
        ? LONG_SENTENCES
        : [...LONG_SENTENCES, ...SYMBOL_PUNCTUATION_TEXTS];
  const picks = [pool[Math.floor(Math.random() * pool.length)]];
  const second = pool[(Math.floor(Math.random() * pool.length) + 1) % pool.length];
  if (second !== picks[0]) picks.push(second);
  return picks.join(' ');
}

export function AccuracyMasterGame({ onBack }: { onBack: () => void }) {
  const { progress, recordSession } = useTypingStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [passage, setPassage] = useState('');
  const [result, setResult] = useState<TypingFinishPayload | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const startGame = () => {
    setPassage(pickPassage(difficulty));
    setResult(null);
    setSessionKey((k) => k + 1);
    setPhase('playing');
  };

  const handleFinish = (payload: TypingFinishPayload) => {
    setResult(payload);
    setPhase('results');
    const score = Math.round(payload.accuracy * 10 - payload.mistakes * 25 + payload.netWpm * 2);
    recordSession(
      {
        source: 'game',
        label: 'Accuracy Master',
        mode: difficulty,
        durationSeconds: payload.durationSeconds,
        grossWpm: payload.grossWpm,
        netWpm: payload.netWpm,
        cpm: payload.cpm,
        accuracy: payload.accuracy,
        totalChars: payload.totalChars,
        correctChars: payload.correctChars,
        incorrectChars: payload.incorrectChars,
        mistakes: payload.mistakes,
        keyMistakes: payload.keyMistakes,
        pairMistakes: payload.pairMistakes,
        samples: payload.samples,
      },
      { gameId: 'accuracy-master', gameScore: Math.max(0, score) }
    );
  };

  const bestRecord = progress.gameRecords['accuracy-master'];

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
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 max-w-2xl">
          <div className="space-y-2">
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Game 4 · Precision Focus</div>
            <h1 className="text-3xl font-display font-bold text-[#101828] dark:text-white">Accuracy Master</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              No rushing—every single keystroke counts. Complete the sentences with the highest accuracy possible. Bonus points reward zero-mistake runs.
            </p>
          </div>
          {bestRecord && (
            <div className="text-xs text-slate-500 tabular-nums">
              Personal best: <strong className="text-[#101828] dark:text-white">{bestRecord.bestAccuracy}% accuracy</strong> · {bestRecord.highScore} pts
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border capitalize ${
                  difficulty === d ? 'bg-[#7657F6] text-white border-[#7657F6]' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#22C55E] hover:bg-emerald-600 text-white text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>Start Accuracy Master</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <TypingArea
          sessionKey={`acc-${sessionKey}`}
          text={passage}
          fontSize={progress.settings.fontSize}
          showVirtualKeyboard={false}
          showHandGuide={false}
          keyboardSounds={progress.settings.keyboardSounds}
          soundEffects={progress.settings.soundEffects}
          onFinish={handleFinish}
        />
      )}

      {phase === 'results' && result && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 max-w-2xl animate-pop-in">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[#22C55E]" />
            <div>
              <div className="text-xs font-medium text-[#22C55E]">Precision Score</div>
              <h2 className="text-3xl font-display font-bold tabular-nums">{result.accuracy}% accuracy</h2>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Mistakes</div>
              <div className="text-2xl font-display font-bold">{result.mistakes}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Net WPM</div>
              <div className="text-2xl font-display font-bold">{result.netWpm}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Points</div>
              <div className="text-2xl font-display font-bold text-[#7657F6]">
                {Math.max(0, Math.round(result.accuracy * 10 - result.mistakes * 25 + result.netWpm * 2))}
              </div>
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
