import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, AlertTriangle, Keyboard } from 'lucide-react';
import { findKeyForChar } from '../data/keyboardData';
import type { WpmSample } from '../types';
import { playErrorSound, playKeyClick } from '../utils/sound';
import { calculateTypingMetrics, formatTimer } from '../utils/typingMath';
import { VirtualKeyboard } from './VirtualKeyboard';

export interface TypingFinishPayload {
  durationSeconds: number;
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  totalChars: number;
  correctChars: number;
  incorrectChars: number;
  mistakes: number;
  keyMistakes: Record<string, number>;
  pairMistakes: Record<string, number>;
  samples: WpmSample[];
  completedAllText: boolean;
}

interface TypingAreaProps {
  text: string;
  durationLimitSeconds?: number; // if undefined, finishes when text ends
  fontSize?: 'small' | 'medium' | 'large';
  showVirtualKeyboard?: boolean;
  showHandGuide?: boolean;
  keyboardSounds?: boolean;
  soundEffects?: boolean;
  allowBackspace?: boolean;
  autoFocus?: boolean;
  compactHeader?: boolean;
  onFinish: (payload: TypingFinishPayload) => void;
  onRestart?: () => void;
  onLiveStats?: (stats: { wpm: number; netWpm: number; accuracy: number; elapsed: number; progress: number }) => void;
  sessionKey?: string | number;
}

export function TypingArea({
  text,
  durationLimitSeconds,
  fontSize = 'medium',
  showVirtualKeyboard = true,
  showHandGuide = true,
  keyboardSounds = false,
  soundEffects = true,
  allowBackspace = true,
  autoFocus = true,
  compactHeader = false,
  onFinish,
  onRestart,
  onLiveStats,
  sessionKey,
}: TypingAreaProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const textBoxRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);

  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pausedAccumMs, setPausedAccumMs] = useState(0);
  const pauseStartRef = useRef<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [keyMistakes, setKeyMistakes] = useState<Record<string, number>>({});
  const [pairMistakes, setPairMistakes] = useState<Record<string, number>>({});
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [lastFeedback, setLastFeedback] = useState<{ code: string; ok: boolean; stamp: number } | null>(null);
  const [samples, setSamples] = useState<WpmSample[]>([]);
  const lastSampleSecRef = useRef(0);
  const finishedRef = useRef(false);

  // Reset when sessionKey or text changes
  useEffect(() => {
    setTyped('');
    setStartedAt(null);
    setElapsedSeconds(0);
    setPaused(false);
    setPausedAccumMs(0);
    pauseStartRef.current = null;
    setFinished(false);
    finishedRef.current = false;
    setTotalMistakes(0);
    setKeyMistakes({});
    setPairMistakes({});
    setLastFeedback(null);
    setSamples([]);
    lastSampleSecRef.current = 0;
    if (autoFocus) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [sessionKey, text, autoFocus]);

  const chars = useMemo(() => text.split(''), [text]);

  const liveCounts = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === chars[i]) correct++;
      else incorrect++;
    }
    return { correct, incorrect };
  }, [typed, chars]);

  const metrics = useMemo(
    () => calculateTypingMetrics(typed.length, liveCounts.correct, liveCounts.incorrect, elapsedSeconds),
    [typed.length, liveCounts.correct, liveCounts.incorrect, elapsedSeconds]
  );

  const finalize = useCallback(
    (finalTyped: string, finalElapsed: number, finalTotalMistakes: number, finalKeyMistakes: Record<string, number>, finalPairMistakes: Record<string, number>, finalSamples: WpmSample[], completedAll: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setFinished(true);

      let correct = 0;
      let incorrect = 0;
      for (let i = 0; i < finalTyped.length; i++) {
        if (finalTyped[i] === chars[i]) correct++;
        else incorrect++;
      }

      const safeElapsed = Math.max(finalElapsed, 1);
      const calc = calculateTypingMetrics(finalTyped.length, correct, incorrect, safeElapsed);

      const finalCurve = [...finalSamples];
      const sec = Math.max(1, Math.round(safeElapsed));
      if (finalCurve.length === 0 || finalCurve[finalCurve.length - 1].second < sec) {
        finalCurve.push({ second: sec, wpm: calc.netWpm, accuracy: calc.accuracy });
      }

      onFinish({
        durationSeconds: safeElapsed,
        grossWpm: calc.grossWpm,
        netWpm: calc.netWpm,
        cpm: calc.cpm,
        accuracy: calc.accuracy,
        totalChars: finalTyped.length,
        correctChars: correct,
        incorrectChars: incorrect,
        mistakes: finalTotalMistakes,
        keyMistakes: finalKeyMistakes,
        pairMistakes: finalPairMistakes,
        samples: finalCurve,
        completedAllText: completedAll,
      });
    },
    [chars, onFinish]
  );

  // Refs for timer loop
  const stateRef = useRef({
    typed,
    elapsedSeconds,
    totalMistakes,
    keyMistakes,
    pairMistakes,
    samples,
    liveCounts,
    metrics,
  });
  stateRef.current = { typed, elapsedSeconds, totalMistakes, keyMistakes, pairMistakes, samples, liveCounts, metrics };

  // Timer tick
  useEffect(() => {
    if (!startedAt || paused || finished) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      const secs = (now - startedAt - pausedAccumMs) / 1000;
      setElapsedSeconds(secs);

      const cur = stateRef.current;
      const wholeSec = Math.floor(secs);
      if (wholeSec >= lastSampleSecRef.current + 2 || (durationLimitSeconds && durationLimitSeconds <= 30 && wholeSec >= lastSampleSecRef.current + 1)) {
        lastSampleSecRef.current = wholeSec;
        const point: WpmSample = {
          second: wholeSec,
          wpm: cur.metrics.netWpm,
          accuracy: cur.metrics.accuracy,
        };
        setSamples((prev) => [...prev, point]);
      }

      if (onLiveStats) {
        onLiveStats({
          wpm: cur.metrics.grossWpm,
          netWpm: cur.metrics.netWpm,
          accuracy: cur.metrics.accuracy,
          elapsed: secs,
          progress: durationLimitSeconds
            ? Math.min(100, (secs / durationLimitSeconds) * 100)
            : Math.min(100, (cur.typed.length / Math.max(1, chars.length)) * 100),
        });
      }

      if (durationLimitSeconds && secs >= durationLimitSeconds) {
        finalize(
          cur.typed,
          durationLimitSeconds,
          cur.totalMistakes,
          cur.keyMistakes,
          cur.pairMistakes,
          cur.samples,
          false
        );
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [startedAt, paused, pausedAccumMs, finished, durationLimitSeconds, finalize, chars.length, onLiveStats]);

  // Auto-scroll active caret into view inside typing box
  useEffect(() => {
    const active = activeCharRef.current;
    const box = textBoxRef.current;
    if (!active || !box) return;
    const activeTop = active.offsetTop;
    const boxScroll = box.scrollTop;
    const boxHeight = box.clientHeight;
    if (activeTop > boxScroll + boxHeight - 64 || activeTop < boxScroll + 16) {
      box.scrollTo({
        top: Math.max(0, activeTop - boxHeight / 2 + 20),
        behavior: 'smooth',
      });
    }
  }, [typed.length]);

  // Physical keyboard press tracking for visual keyboard feedback
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.getModifierState) {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
    };
    const onKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const togglePause = () => {
    if (!startedAt || finished) return;
    if (!paused) {
      pauseStartRef.current = Date.now();
      setPaused(true);
    } else {
      if (pauseStartRef.current) {
        setPausedAccumMs((prev) => prev + (Date.now() - pauseStartRef.current!));
        pauseStartRef.current = null;
      }
      setPaused(false);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  };

  const handleRestart = () => {
    setTyped('');
    setStartedAt(null);
    setElapsedSeconds(0);
    setPaused(false);
    setPausedAccumMs(0);
    pauseStartRef.current = null;
    setFinished(false);
    finishedRef.current = false;
    setTotalMistakes(0);
    setKeyMistakes({});
    setPairMistakes({});
    setLastFeedback(null);
    setSamples([]);
    lastSampleSecRef.current = 0;
    onRestart?.();
    window.setTimeout(() => inputRef.current?.focus(), 30);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (paused || finished) return;
    const nextVal = e.target.value;

    // Prevent typing beyond text length
    if (nextVal.length > chars.length) {
      return;
    }

    // Handle backspace
    if (nextVal.length < typed.length) {
      if (!allowBackspace) return;
      setTyped(nextVal);
      return;
    }

    // Start timer on first character
    let activeStart = startedAt;
    if (!activeStart) {
      activeStart = Date.now();
      setStartedAt(activeStart);
    }

    // Evaluate newly typed character(s)
    const addedCount = nextVal.length - typed.length;
    let nextMistakes = totalMistakes;
    const nextKeyMistakes = { ...keyMistakes };
    const nextPairMistakes = { ...pairMistakes };
    let lastCode = '';
    let lastOk = true;

    for (let i = 0; i < addedCount; i++) {
      const idx = typed.length + i;
      const expected = chars[idx];
      const actual = nextVal[idx];
      const keyDef = findKeyForChar(expected);
      lastCode = keyDef?.code ?? '';

      if (actual === expected) {
        lastOk = true;
      } else {
        lastOk = false;
        nextMistakes += 1;
        const normExpected = expected === '\n' ? 'Enter' : expected;
        const normActual = actual === '\n' ? 'Enter' : actual;
        nextKeyMistakes[normExpected] = (nextKeyMistakes[normExpected] ?? 0) + 1;
        const pairKey = `${normExpected === ' ' ? '␣' : normExpected}→${normActual === ' ' ? '␣' : normActual}`;
        nextPairMistakes[pairKey] = (nextPairMistakes[pairKey] ?? 0) + 1;
      }
    }

    if (lastOk) {
      playKeyClick(keyboardSounds);
    } else {
      playErrorSound(soundEffects || keyboardSounds);
    }

    setLastFeedback({ code: lastCode, ok: lastOk, stamp: Date.now() });
    setTotalMistakes(nextMistakes);
    setKeyMistakes(nextKeyMistakes);
    setPairMistakes(nextPairMistakes);
    setTyped(nextVal);

    if (nextVal.length === chars.length) {
      const finalElapsed = (Date.now() - activeStart - pausedAccumMs) / 1000;
      finalize(nextVal, finalElapsed, nextMistakes, nextKeyMistakes, nextPairMistakes, samples, true);
    }
  };

  const handleKeyDownInput = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      return;
    }
    if (e.key === 'Escape' && startedAt && !finished) {
      e.preventDefault();
      togglePause();
    }
  };

  const remaining = durationLimitSeconds ? Math.max(0, durationLimitSeconds - elapsedSeconds) : null;
  const progressPct = durationLimitSeconds
    ? Math.min(100, (elapsedSeconds / durationLimitSeconds) * 100)
    : Math.min(100, (typed.length / Math.max(1, chars.length)) * 100);

  const fontSizeClass =
    fontSize === 'small'
      ? 'text-lg sm:text-xl leading-[2.0]'
      : fontSize === 'large'
        ? 'text-2xl sm:text-3xl leading-[1.9]'
        : 'text-xl sm:text-2xl leading-[1.95]';

  const nextChar = typed.length < chars.length ? chars[typed.length] : undefined;

  return (
    <div className="w-full space-y-5">
      {/* Live Stats Strip */}
      <div className={`flex flex-wrap items-center justify-between gap-4 ${compactHeader ? '' : 'pb-3 border-b border-slate-200 dark:border-slate-800'}`}>
        <div className="flex flex-wrap items-center gap-6 sm:gap-8 tabular-nums">
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Net WPM</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">
              {metrics.netWpm}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Accuracy</div>
            <div
              className={`text-xl sm:text-2xl font-display font-bold ${
                metrics.accuracy >= 95
                  ? 'text-[#16A34A] dark:text-[#22C55E]'
                  : metrics.accuracy >= 88
                    ? 'text-[#101828] dark:text-white'
                    : 'text-[#EF4444]'
              }`}
            >
              {metrics.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">CPM</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">
              {metrics.cpm}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Mistakes</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-[#101828] dark:text-white">
              {totalMistakes}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {durationLimitSeconds ? 'Time Left' : 'Time'}
            </div>
            <div className="text-xl sm:text-2xl font-display font-bold text-[#7657F6] font-mono">
              {formatTimer(remaining !== null ? remaining : elapsedSeconds)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {startedAt && !finished && (
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden" role="progressbar" aria-valuenow={Math.round(progressPct)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full bg-gradient-to-r from-[#7657F6] to-[#4385F5] transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {capsLockOn && (
        <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl px-3.5 py-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Caps Lock is turned on. You may want to press Caps Lock off before typing lowercase letters.</span>
        </div>
      )}

      {/* Typing Stage */}
      <div
        className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden cursor-text"
        onClick={() => {
          if (!paused && !finished) inputRef.current?.focus();
        }}
      >
        <textarea
          ref={inputRef}
          value={typed}
          onChange={handleInputChange}
          onKeyDown={handleKeyDownInput}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onPaste={(e) => e.preventDefault()}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Typing practice input area"
          className="absolute inset-0 w-full h-full opacity-0 resize-none cursor-text z-10"
        />

        <div
          ref={textBoxRef}
          className={`relative z-0 max-h-[220px] sm:max-h-[250px] overflow-y-auto px-6 sm:px-8 py-6 sm:py-7 font-mono select-none break-words whitespace-pre-wrap ${fontSizeClass}`}
        >
          {chars.map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            const isCorrect = isTyped && typed[idx] === char;
            const isIncorrect = isTyped && typed[idx] !== char;

            const displayChar = char === '\n' ? '↵\n' : char === ' ' && isIncorrect ? '·' : char;

            return (
              <span
                key={idx}
                ref={isCurrent ? activeCharRef : undefined}
                className={
                  isCorrect
                    ? 'text-[#16A34A] dark:text-[#4ADE80]'
                    : isIncorrect
                      ? 'text-[#EF4444] bg-red-100 dark:bg-red-950/70 rounded-xs underline decoration-[#EF4444] decoration-2 underline-offset-4'
                      : isCurrent
                        ? 'relative text-[#101828] dark:text-white bg-[#7657F6]/15 dark:bg-[#7657F6]/30 rounded-xs border-b-2 border-[#7657F6]'
                        : 'text-slate-400 dark:text-slate-500'
                }
              >
                {displayChar}
              </span>
            );
          })}
        </div>

        {!isFocused && !finished && !paused && (
          <div className="absolute inset-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-[2px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101828] dark:bg-white text-white dark:text-[#101828] text-sm font-medium shadow-md">
              <Keyboard className="w-4 h-4" />
              <span>Click here to continue typing</span>
            </div>
          </div>
        )}

        {paused && !finished && (
          <div className="absolute inset-0 z-20 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
            <p className="text-base font-display font-semibold text-[#101828] dark:text-white">Session paused</p>
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-medium transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Resume typing</span>
            </button>
          </div>
        )}
      </div>

      {/* Subtle status line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {startedAt
            ? `${liveCounts.correct} correct · ${liveCounts.incorrect} uncorrected · ${typed.length} / ${chars.length} chars`
            : 'Start typing on your physical keyboard to begin the timer automatically.'}
        </span>
        {nextChar !== undefined && !finished && (
          <span>
            Next key:{' '}
            <strong className="font-mono text-[#101828] dark:text-white">
              {nextChar === ' ' ? 'Space' : nextChar === '\n' ? 'Enter' : nextChar}
            </strong>
          </span>
        )}
      </div>

      {showVirtualKeyboard && (
        <div className="pt-2">
          <VirtualKeyboard
            nextChar={finished ? undefined : nextChar}
            lastFeedback={lastFeedback}
            pressedCodes={pressedCodes}
            showHandGuide={showHandGuide}
          />
        </div>
      )}
    </div>
  );
}
