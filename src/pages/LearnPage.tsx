import { useState } from 'react';
import { CheckCircle2, ChevronRight, Star, BookOpen, Play } from 'lucide-react';
import { COURSE_LEVELS, getLessonById, getLessonsByLevel } from '../data/curriculum';
import { useTypingStore } from '../hooks/useTypingStore';
import { LessonPlayer } from '../components/LessonPlayer';
import { AdSenseUnit } from '../components/AdSenseUnit';

export function LearnPage() {
  const { progress, activeLessonId, openLesson, closeLesson } = useTypingStore();
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<number | 'all'>('all');

  if (activeLessonId) {
    const lesson = getLessonById(activeLessonId);
    if (lesson) {
      return (
        <LessonPlayer
          lesson={lesson}
          onBack={closeLesson}
          onSelectLesson={openLesson}
        />
      );
    }
  }

  const visibleLevels =
    selectedLevelFilter === 'all'
      ? COURSE_LEVELS
      : COURSE_LEVELS.filter((l) => l.id === selectedLevelFilter);

  const totalLessons = COURSE_LEVELS.reduce((sum, lvl) => sum + getLessonsByLevel(lvl.id).length, 0);
  const completedLessons = Object.values(progress.lessonCompletions).filter((c) => c.completed).length;
  const overallPct = Math.round((completedLessons / Math.max(1, totalLessons)) * 100);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-[#7657F6]">8-Level Structured Curriculum</div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
            Learn Typing Step by Step
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Start at Level 1 with posture and F/J bumps, or jump freely to any level that matches your experience.
          </p>
        </div>
        <div className="w-full lg:w-64 space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Course progress</span>
            <span>{completedLessons} / {totalLessons} ({overallPct}%)</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#7657F6] to-[#22C55E] transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Level Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedLevelFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
            selectedLevelFilter === 'all'
              ? 'bg-[#7657F6] text-white border-[#7657F6]'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          All Levels
        </button>
        {COURSE_LEVELS.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            onClick={() => setSelectedLevelFilter(lvl.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
              selectedLevelFilter === lvl.id
                ? 'bg-[#7657F6] text-white border-[#7657F6]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Level {lvl.id}
          </button>
        ))}
      </div>

      {/* Levels & Lessons */}
      <div className="space-y-6">
        {visibleLevels.map((level) => {
          const lessons = getLessonsByLevel(level.id);
          const doneCount = lessons.filter((l) => progress.lessonCompletions[l.id]?.completed).length;
          const pct = Math.round((doneCount / Math.max(1, lessons.length)) * 100);

          return (
            <section
              key={level.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold" style={{ color: level.accentHex === '#101828' ? undefined : level.accentHex }}>
                      {level.badgeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{level.recommendedFor}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-display font-bold text-[#101828] dark:text-white">
                    {level.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {level.description}
                  </p>
                </div>

                <div className="w-full md:w-44 space-y-1.5 shrink-0">
                  <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                    <span>{doneCount}/{lessons.length} done</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {lessons.map((lesson) => {
                  const comp = progress.lessonCompletions[lesson.id];
                  const isDone = Boolean(comp?.completed);

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => openLesson(lesson.id)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${
                            isDone
                              ? 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#4ADE80]'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : lesson.kind === 'guide' ? (
                            <BookOpen className="w-3.5 h-3.5" />
                          ) : (
                            lesson.order
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#101828] dark:text-white group-hover:text-[#7657F6] transition-colors truncate">
                            {lesson.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {lesson.estimatedMinutes} min · Target {lesson.targetAccuracy}% acc · {lesson.targetWpm} WPM
                            {comp ? ` · Best ${comp.bestWpm} WPM (${comp.bestAccuracy}%)` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {isDone && (
                          <div className="hidden sm:flex items-center gap-0.5" aria-label={`${comp.stars} stars`}>
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= comp.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7657F6]">
                          <span className="hidden sm:inline">{isDone ? 'Practice' : 'Start'}</span>
                          {isDone ? <ChevronRight className="w-4 h-4" /> : <Play className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <AdSenseUnit placement="inContent" format="horizontal" />
    </div>
  );
}
