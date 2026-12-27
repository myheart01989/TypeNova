import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Star,
  BookOpen,
  Keyboard,
} from 'lucide-react';
import { COURSE_LEVELS, getNextLesson } from '../data/curriculum';
import { useTypingStore } from '../hooks/useTypingStore';
import type { Lesson } from '../types';
import { BeginnerVisual } from './BeginnerVisual';
import { TypingArea, type TypingFinishPayload } from './TypingArea';
import { AdSenseUnit } from './AdSenseUnit';

interface LessonPlayerProps {
  lesson: Lesson;
  onBack: () => void;
  onSelectLesson: (lessonId: string) => void;
}

export function LessonPlayer({ lesson, onBack, onSelectLesson }: LessonPlayerProps) {
  const { progress, recordSession } = useTypingStore();
  const level = COURSE_LEVELS.find((l) => l.id === lesson.levelId);
  const nextLesson = getNextLesson(lesson.id);

  const hasGuide = Boolean(lesson.guideSteps && lesson.guideSteps.length > 0);
  const [stage, setStage] = useState<'guide' | 'exercise' | 'results'>(hasGuide ? 'guide' : 'exercise');
  const [guideStepIdx, setGuideStepIdx] = useState(0);
  const [result, setResult] = useState<TypingFinishPayload | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const currentGuide = hasGuide ? lesson.guideSteps![guideStepIdx] : null;
  const passed = result ? result.accuracy >= lesson.targetAccuracy : false;
  const stars = result
    ? !passed
      ? 0
      : result.accuracy >= 98 && result.netWpm >= lesson.targetWpm
        ? 3
        : result.accuracy >= 94 && result.netWpm >= lesson.targetWpm * 0.85
          ? 2
          : 1
    : 0;

  const handleFinish = (payload: TypingFinishPayload) => {
    setResult(payload);
    setStage('results');
    recordSession(
      {
        source: 'lesson',
        label: lesson.title,
        mode: `Level ${lesson.levelId}`,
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
      {
        lessonId: lesson.id,
        lessonTargetAcc: lesson.targetAccuracy,
        lessonTargetWpm: lesson.targetWpm,
      }
    );
  };

  const handleRetry = () => {
    setResult(null);
    setSessionKey((k) => k + 1);
    setStage('exercise');
  };

  const handleGoNext = () => {
    if (!nextLesson) return;
    setResult(null);
    setGuideStepIdx(0);
    setSessionKey((k) => k + 1);
    setStage(nextLesson.guideSteps && nextLesson.guideSteps.length > 0 ? 'guide' : 'exercise');
    onSelectLesson(nextLesson.id);
  };

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#7657F6] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to curriculum</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{level?.shortTitle}</span>
            <span aria-hidden="true">·</span>
            <span>Lesson {lesson.order}</span>
            <span aria-hidden="true">·</span>
            <span>Target {lesson.targetAccuracy}% accuracy</span>
            {lesson.targetWpm > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Goal {lesson.targetWpm} WPM</span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
            {lesson.title}
          </h1>
        </div>

        {hasGuide && stage !== 'results' && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setStage('guide')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                stage === 'guide'
                  ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guide</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('exercise')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                stage === 'exercise'
                  ? 'bg-white dark:bg-slate-900 text-[#101828] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Practice</span>
            </button>
          </div>
        )}
      </div>

      {/* Stage 1: Visual Beginner Guide */}
      {stage === 'guide' && currentGuide && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 max-w-4xl">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Step {guideStepIdx + 1} of {lesson.guideSteps!.length}
            </span>
            <span>{lesson.estimatedMinutes} min lesson</span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#7657F6] transition-all duration-200"
              style={{ width: `${((guideStepIdx + 1) / lesson.guideSteps!.length) * 100}%` }}
            />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">
              {currentGuide.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {currentGuide.description}
            </p>
          </div>

          <BeginnerVisual visual={currentGuide.visual} />

          <div className="rounded-xl bg-[#7657F6]/8 dark:bg-[#7657F6]/15 border border-[#7657F6]/20 px-4 py-3 text-sm text-[#101828] dark:text-slate-100">
            <strong className="font-semibold text-[#7657F6]">Friendly tip:</strong> {currentGuide.tip}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={guideStepIdx === 0}
              onClick={() => setGuideStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {guideStepIdx < lesson.guideSteps!.length - 1 ? (
              <button
                type="button"
                onClick={() => setGuideStepIdx((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
              >
                <span>Next step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStage('exercise')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-emerald-600 text-white text-sm font-semibold transition-colors"
              >
                <span>Start typing exercise</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stage 2: Interactive Typing Exercise */}
      {stage === 'exercise' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <div className="text-xs font-medium text-[#7657F6]">Objective</div>
              <p className="text-sm font-medium text-[#101828] dark:text-white">{lesson.objective}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {lesson.explanation}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 flex flex-col justify-center">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Example pattern</div>
              <div className="font-mono text-sm font-semibold text-[#101828] dark:text-white whitespace-pre-line">
                {lesson.example}
              </div>
            </div>
          </div>

          <TypingArea
            sessionKey={`${lesson.id}-${sessionKey}`}
            text={lesson.exerciseText}
            fontSize={progress.settings.fontSize}
            showVirtualKeyboard={progress.settings.showVirtualKeyboard}
            showHandGuide={progress.settings.showHandGuide}
            keyboardSounds={progress.settings.keyboardSounds}
            soundEffects={progress.settings.soundEffects}
            onFinish={handleFinish}
            onRestart={() => setResult(null)}
          />
        </div>
      )}

      {/* Stage 3: Results */}
      {stage === 'results' && result && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-10 max-w-3xl space-y-6 animate-pop-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                <CheckCircle2 className="w-5 h-5" />
                <span>{passed ? 'Lesson complete!' : 'Good warm-up — try once more'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
                {passed
                  ? stars === 3
                    ? 'Outstanding accuracy and flow!'
                    : 'Steady progress — keep building!'
                  : `Aim for ${lesson.targetAccuracy}% accuracy to earn a star.`}
              </h2>
            </div>
            <div className="flex items-center gap-1" aria-label={`${stars} out of 3 stars`}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-7 h-7 ${
                    s <= stars
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 dark:text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 tabular-nums">
            <div className="pt-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Net WPM</div>
              <div className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
                {result.netWpm}
              </div>
            </div>
            <div className="pt-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
              <div className={`text-2xl sm:text-3xl font-display font-bold ${passed ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-amber-500'}`}>
                {result.accuracy}%
              </div>
            </div>
            <div className="pt-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Mistakes</div>
              <div className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
                {result.mistakes}
              </div>
            </div>
            <div className="pt-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time</div>
              <div className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
                {Math.round(result.durationSeconds)}s
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4">
            {passed
              ? 'Great muscle memory work! Remember to keep your fingers gently resting on F and J as you move into the next lesson.'
              : 'No rush at all. Every careful repetition teaches your brain where each key lives. Click Retry and take your time.'}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry lesson</span>
            </button>
            {nextLesson && (
              <button
                type="button"
                onClick={handleGoNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
              >
                <span>Next: {nextLesson.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#101828] dark:hover:text-white px-2 py-2"
            >
              Back to levels
            </button>
          </div>
        </div>
      )}

      <AdSenseUnit placement="lessonBelow" format="auto" className="mt-8" />
    </div>
  );
}
