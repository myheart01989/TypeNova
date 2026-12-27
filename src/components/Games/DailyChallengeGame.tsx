import { useState } from 'react';
import { ArrowLeft, CalendarCheck, Play, RotateCcw, Award } from 'lucide-react';
import { getDailyChallengePassage } from '../../data/practiceTexts';
import { useTypingStore } from '../../hooks/useTypingStore';
import { getTodayKey } from '../../utils/typingMath';
import { TypingArea, type TypingFinishPayload } from '../TypingArea';

export function DailyChallengeGame({ onBack }: { onBack: () => void }) {
  const { progress, recordSession } = useTypingStore();
  const todayKey = getTodayKey();
  const daily = getDailyChallengePassage(todayKey);
  const existingRecord = progress.dailyChallengeRecords[todayKey];

  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [result, setResult] = useState<TypingFinishPayload | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const handleFinish = (payload: TypingFinishPayload) => {
    setResult(payload);
    setPhase('results');
    const score = Math.round(payload.netWpm * (payload.accuracy / 100) * 10);
    recordSession(
      {
        source: 'daily',
        label: daily.title,
        mode: todayKey,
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
      { gameId: 'daily-challenge', gameScore: score, dailyDateKey: todayKey, xpBonus: 60 }
    );
  };

  return (
    <div className="space-y-6 animate-pop-in max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#7657F6]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back</span>
      </button>

      {phase === 'intro' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#7657F6]">
            <CalendarCheck className="w-4 h-4" />
            <span>{todayKey} · +60 bonus XP</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold text-[#101828] dark:text-white">{daily.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              One curated passage every calendar day. Complete it cleanly to protect your streak and record your daily personal best.
            </p>
          </div>
          {existingRecord && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2 tabular-nums">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                Completed today! Best: <strong>{existingRecord.score} pts</strong> · {existingRecord.wpm} WPM · {existingRecord.accuracy}% accuracy
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setSessionKey((k) => k + 1);
              setPhase('playing');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>{existingRecord ? 'Beat today’s record' : 'Start today’s challenge'}</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <TypingArea
          sessionKey={`daily-${todayKey}-${sessionKey}`}
          text={daily.text}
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
          <div>
            <div className="text-xs font-medium text-[#22C55E]">Daily Challenge Complete (+60 Bonus XP)</div>
            <h2 className="text-3xl font-display font-bold tabular-nums">
              {Math.round(result.netWpm * (result.accuracy / 100) * 10)} pts
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Net WPM</div>
              <div className="text-2xl font-display font-bold">{result.netWpm}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Accuracy</div>
              <div className="text-2xl font-display font-bold text-[#16A34A]">{result.accuracy}%</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Mistakes</div>
              <div className="text-2xl font-display font-bold">{result.mistakes}</div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setSessionKey((k) => k + 1);
                setPhase('playing');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry challenge</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
