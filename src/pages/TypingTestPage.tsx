import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { RotateCcw, Trophy, Keyboard, Hand, Info } from 'lucide-react';
import { generateTestText } from '../data/practiceTexts';
import { useTypingStore } from '../hooks/useTypingStore';
import type { TestMode } from '../types';
import { generateImprovementAdvice, getSummaryStats } from '../utils/typingMath';
import { TypingArea, type TypingFinishPayload } from '../components/TypingArea';

const DURATIONS = [
  { label: '15s', seconds: 15 },
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '5m', seconds: 300 },
  { label: '10m', seconds: 600 },
];

const TEST_MODES: Array<{ id: TestMode; label: string }> = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
  { id: 'expert', label: 'Expert' },
  { id: 'random-words', label: 'Random Words' },
  { id: 'sentences', label: 'Sentences' },
  { id: 'paragraphs', label: 'Paragraphs' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'punctuation', label: 'Punctuation' },
  { id: 'custom', label: 'Custom Text' },
];

export function TypingTestPage() {
  const { progress, recordSession, updateSettings } = useTypingStore();
  const [duration, setDuration] = useState(progress.settings.defaultTestDuration);
  const [mode, setMode] = useState<TestMode>(progress.settings.difficulty);
  const [customText, setCustomText] = useState('Type or paste your own practice passage right here to measure speed and accuracy.');
  const [seed, setSeed] = useState(1);
  const [result, setResult] = useState<TypingFinishPayload | null>(null);
  const [previousBestWpm, setPreviousBestWpm] = useState(0);

  const stats = useMemo(() => getSummaryStats(progress), [progress]);

  const activeText = useMemo(
    () => generateTestText(mode, duration, customText),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, duration, customText, seed]
  );

  const handleReset = (nextMode = mode, nextDuration = duration) => {
    setMode(nextMode);
    setDuration(nextDuration);
    setResult(null);
    setSeed((s) => s + 1);
  };

  const handleFinish = (payload: TypingFinishPayload) => {
    setPreviousBestWpm(stats.bestWpm);
    setResult(payload);
    recordSession({
      source: 'test',
      label: `Typing Test (${mode})`,
      mode: `${mode} · ${duration}s`,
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
    });
  };

  const weakKeyList = result
    ? Object.entries(result.keyMistakes)
        .sort((a, b) => b[1] - a[1])
        .map(([k]) => k)
    : [];

  const advice = result
    ? generateImprovementAdvice(result.netWpm, result.accuracy, result.mistakes, weakKeyList)
    : [];

  const isNewRecord = Boolean(result && result.netWpm > previousBestWpm && result.totalChars >= 20);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#4385F5]">Speed & Accuracy Assessment</div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
              Typing Test
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ showVirtualKeyboard: !progress.settings.showVirtualKeyboard })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                progress.settings.showVirtualKeyboard
                  ? 'bg-[#7657F6]/10 border-[#7657F6]/40 text-[#7657F6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Keyboard</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ showHandGuide: !progress.settings.showHandGuide })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                progress.settings.showHandGuide
                  ? 'bg-[#7657F6]/10 border-[#7657F6]/40 text-[#7657F6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Hands</span>
            </button>
          </div>
        </div>

        {/* Duration & Mode Bar */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1.5">Time:</span>
            {DURATIONS.map((d) => (
              <button
                key={d.seconds}
                type="button"
                onClick={() => handleReset(mode, d.seconds)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                  duration === d.seconds
                    ? 'bg-[#7657F6] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1.5">Mode:</span>
            {TEST_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleReset(m.id, duration)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === m.id
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'custom' && !result && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Custom passage (paste your own text below)
            </label>
            <textarea
              rows={3}
              value={customText}
              onChange={(e) => {
                setCustomText(e.target.value);
                setSeed((s) => s + 1);
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm text-[#101828] dark:text-white focus:outline-none focus:border-[#7657F6]"
            />
          </div>
        )}
      </div>

      {/* Active Test or Results */}
      {!result ? (
        <TypingArea
          sessionKey={`test-${mode}-${duration}-${seed}`}
          text={activeText}
          durationLimitSeconds={duration}
          fontSize={progress.settings.fontSize}
          showVirtualKeyboard={progress.settings.showVirtualKeyboard}
          showHandGuide={progress.settings.showHandGuide}
          keyboardSounds={progress.settings.keyboardSounds}
          soundEffects={progress.settings.soundEffects}
          onFinish={handleFinish}
          onRestart={() => setSeed((s) => s + 1)}
        />
      ) : (
        <div className="space-y-6 animate-pop-in">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                {isNewRecord && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                    <Trophy className="w-4 h-4" />
                    <span>New Personal Best!</span>
                  </div>
                )}
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
                  Test Complete
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {duration}s · {mode} mode · {result.totalChars} characters typed
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleReset(mode, duration)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Take another test</span>
              </button>
            </div>

            {/* Key Score Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-5 border-y border-slate-200 dark:border-slate-800 tabular-nums">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Net WPM</div>
                <div className="text-3xl font-display font-bold text-[#7657F6]">{result.netWpm}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Gross WPM</div>
                <div className="text-3xl font-display font-bold text-[#101828] dark:text-white">{result.grossWpm}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
                <div className={`text-3xl font-display font-bold ${result.accuracy >= 95 ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-amber-500'}`}>
                  {result.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Mistakes</div>
                <div className="text-3xl font-display font-bold text-[#101828] dark:text-white">{result.mistakes}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Correct Chars</div>
                <div className="text-3xl font-display font-bold text-[#16A34A] dark:text-[#4ADE80]">{result.correctChars}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">vs Best WPM</div>
                <div className="text-2xl font-display font-bold text-[#101828] dark:text-white">
                  {previousBestWpm > 0
                    ? `${result.netWpm - previousBestWpm >= 0 ? '+' : ''}${(result.netWpm - previousBestWpm).toFixed(1)}`
                    : 'First'}
                </div>
              </div>
            </div>

            {/* Formula explanation */}
            <div className="flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#4385F5]" />
              <span>
                <strong>How scores are calculated:</strong> Gross WPM = (total characters ÷ 5) ÷ minutes. Net WPM subtracts uncorrected errors per minute ({result.incorrectChars} remaining error{result.incorrectChars === 1 ? '' : 's'}). Accuracy = correct characters ÷ total characters × 100.
              </span>
            </div>

            {/* Speed Chart */}
            {result.samples.length >= 2 && (
              <div className="space-y-2">
                <h3 className="text-sm font-display font-semibold text-[#101828] dark:text-white">
                  Speed & Accuracy Over This Test
                </h3>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.samples} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                      <XAxis dataKey="second" tickFormatter={(v) => `${v}s`} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: progress.settings.theme === 'dark' ? '#0F172A' : '#FFFFFF',
                          borderColor: progress.settings.theme === 'dark' ? '#334155' : '#E2E8F0',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Line type="monotone" dataKey="wpm" name="Net WPM" stroke="#7657F6" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#22C55E" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Personalized Advice */}
            <div className="space-y-2 pt-2">
              <h3 className="text-sm font-display font-semibold text-[#101828] dark:text-white">
                Personalized Tips
              </h3>
              <ul className="space-y-2">
                {advice.map((tip, idx) => (
                  <li key={idx} className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
