import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Keyboard, Hand, RotateCcw, CheckCircle2 } from 'lucide-react';
import { PRACTICE_CATEGORIES, generatePracticeText } from '../data/practiceTexts';
import { useTypingStore } from '../hooks/useTypingStore';
import { TypingArea, type TypingFinishPayload } from '../components/TypingArea';

export function PracticePage() {
  const { progress, recordSession, practicePreset, clearPracticePreset, updateSettings } = useTypingStore();
  const [selectedId, setSelectedId] = useState<string | null>(practicePreset?.categoryId ?? null);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'hard' | 'expert'>('all');
  const [wordCount, setWordCount] = useState(40);
  const [durationLimit, setDurationLimit] = useState<number | undefined>(undefined);
  const [customText, setCustomText] = useState(practicePreset?.customText ?? '');
  const [seed, setSeed] = useState(1);
  const [result, setResult] = useState<TypingFinishPayload | null>(null);

  useEffect(() => {
    if (practicePreset) {
      setSelectedId(practicePreset.categoryId);
      if (practicePreset.customText) setCustomText(practicePreset.customText);
      setResult(null);
      setSeed((s) => s + 1);
      clearPracticePreset();
    }
  }, [practicePreset, clearPracticePreset]);

  const activeCategory = PRACTICE_CATEGORIES.find((c) => c.id === selectedId) ?? null;

  const filteredCategories = useMemo(() => {
    if (difficultyFilter === 'all') return PRACTICE_CATEGORIES;
    return PRACTICE_CATEGORIES.filter((c) => c.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const text = useMemo(() => {
    if (!activeCategory) return '';
    return generatePracticeText(activeCategory.id, wordCount, customText);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory?.id, wordCount, customText, seed]);

  const handleFinish = (payload: TypingFinishPayload) => {
    setResult(payload);
    if (!activeCategory) return;
    recordSession({
      source: 'practice',
      label: activeCategory.title,
      mode: activeCategory.difficulty,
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

  if (activeCategory) {
    return (
      <div className="space-y-6 animate-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#7657F6]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All practice categories</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
              {activeCategory.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{activeCategory.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ showVirtualKeyboard: !progress.settings.showVirtualKeyboard })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border ${
                progress.settings.showVirtualKeyboard
                  ? 'bg-[#7657F6]/10 border-[#7657F6]/40 text-[#7657F6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Keyboard</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ showHandGuide: !progress.settings.showHandGuide })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border ${
                progress.settings.showHandGuide
                  ? 'bg-[#7657F6]/10 border-[#7657F6]/40 text-[#7657F6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Hands</span>
            </button>
          </div>
        </div>

        {/* Practice options */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center gap-5">
          {activeCategory.id !== 'custom' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Length:</span>
              {[25, 40, 60, 100].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setWordCount(cnt);
                    setResult(null);
                    setSeed((s) => s + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums ${
                    wordCount === cnt ? 'bg-[#7657F6] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cnt}w
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Timer:</span>
            {[
              { label: 'No limit', value: undefined },
              { label: '60s', value: 60 },
              { label: '120s', value: 120 },
              { label: '180s', value: 180 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setDurationLimit(opt.value);
                  setResult(null);
                  setSeed((s) => s + 1);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  durationLimit === opt.value
                    ? 'bg-[#101828] dark:bg-white text-white dark:text-[#101828]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {activeCategory.id === 'custom' && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Paste or type any text you want to drill
            </label>
            <textarea
              rows={3}
              value={customText}
              onChange={(e) => {
                setCustomText(e.target.value);
                setResult(null);
              }}
              placeholder="Paste notes, paragraphs, vocabulary lists, or code..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm focus:outline-none focus:border-[#7657F6]"
            />
          </div>
        )}

        {!result ? (
          <TypingArea
            sessionKey={`prac-${activeCategory.id}-${wordCount}-${seed}`}
            text={text}
            durationLimitSeconds={durationLimit}
            fontSize={progress.settings.fontSize}
            showVirtualKeyboard={progress.settings.showVirtualKeyboard}
            showHandGuide={progress.settings.showHandGuide}
            keyboardSounds={progress.settings.keyboardSounds}
            soundEffects={progress.settings.soundEffects}
            onFinish={handleFinish}
            onRestart={() => setSeed((s) => s + 1)}
          />
        ) : (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 max-w-2xl space-y-6 animate-pop-in">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#22C55E]" />
              <div>
                <div className="text-xs font-medium text-[#22C55E]">Practice Session Saved</div>
                <h2 className="text-2xl font-display font-bold">{activeCategory.title}</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
              <div>
                <div className="text-xs text-slate-500">Net WPM</div>
                <div className="text-2xl font-display font-bold text-[#7657F6]">{result.netWpm}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Accuracy</div>
                <div className="text-2xl font-display font-bold text-[#16A34A]">{result.accuracy}%</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Mistakes</div>
                <div className="text-2xl font-display font-bold">{result.mistakes}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Duration</div>
                <div className="text-2xl font-display font-bold">{Math.round(result.durationSeconds)}s</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setSeed((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New drill</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setResult(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                Pick another topic
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#22C55E]">14 Focused Categories</div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
            Practice Center
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Drill common words, punctuation, numbers, business writing, programming snippets, or your own custom text.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start">
          {(['all', 'easy', 'medium', 'hard', 'expert'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                difficultyFilter === diff
                  ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedId(cat.id);
              setResult(null);
              setSeed((s) => s + 1);
            }}
            className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#7657F6]/60 p-5 flex flex-col justify-between gap-4 transition-colors group"
          >
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {cat.difficulty} · ~{cat.recommendedMinutes} min
              </div>
              <h2 className="text-base font-display font-bold text-[#101828] dark:text-white group-hover:text-[#7657F6] transition-colors">
                {cat.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {cat.description}
              </p>
            </div>
            <div className="text-xs font-semibold text-[#7657F6]">Start practice →</div>
          </button>
        ))}
      </div>
    </div>
  );
}
