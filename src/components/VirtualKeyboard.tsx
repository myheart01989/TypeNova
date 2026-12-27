import { useMemo } from 'react';
import {
  FINGER_INFO,
  KEYBOARD_ROWS,
  getInstructionForChar,
} from '../data/keyboardData';
import type { KeyDefinition } from '../types';
import { HandGuide } from './HandGuide';

interface VirtualKeyboardProps {
  nextChar?: string;
  highlightChars?: string[];
  lastFeedback?: { code: string; ok: boolean; stamp: number } | null;
  pressedCodes?: Set<string>;
  keyHeatmap?: Record<string, number>; // optional error counts per lowercase char
  showHandGuide?: boolean;
  showFingerColors?: boolean;
  compact?: boolean;
}

export function VirtualKeyboard({
  nextChar,
  highlightChars,
  lastFeedback,
  pressedCodes,
  keyHeatmap,
  showHandGuide = true,
  showFingerColors = true,
  compact = false,
}: VirtualKeyboardProps) {
  const instruction = useMemo(() => getInstructionForChar(nextChar), [nextChar]);
  const showShifted = Boolean(instruction?.needsShift);

  const highlightSet = useMemo(() => {
    const s = new Set<string>();
    if (highlightChars) {
      for (const ch of highlightChars) {
        s.add(ch.toLowerCase());
      }
    }
    return s;
  }, [highlightChars]);

  const maxHeat = useMemo(() => {
    if (!keyHeatmap) return 0;
    return Math.max(0, ...Object.values(keyHeatmap));
  }, [keyHeatmap]);

  const getKeyClasses = (keyDef: KeyDefinition): string => {
    const isTarget = instruction?.key.code === keyDef.code;
    const isTargetShift = instruction?.shiftKeyCode === keyDef.code;
    const isHighlighted =
      highlightSet.has(keyDef.label.toLowerCase()) ||
      (keyDef.code === 'Space' && highlightSet.has(' '));
    const isPressed = pressedCodes?.has(keyDef.code);
    const isLastOk = lastFeedback?.code === keyDef.code && lastFeedback.ok;
    const isLastErr = lastFeedback?.code === keyDef.code && !lastFeedback.ok;

    if (isLastErr) {
      return 'bg-[#EF4444] text-white border-red-600 shadow-sm translate-y-[1px]';
    }
    if (isLastOk && isPressed) {
      return 'bg-[#22C55E] text-white border-emerald-600 shadow-sm translate-y-[1px]';
    }
    if (isTarget || isTargetShift) {
      return `${FINGER_INFO[keyDef.finger].activeBgClass} shadow-md ring-2 ring-[#7657F6]/35 dark:ring-[#7657F6]/60`;
    }
    if (isHighlighted) {
      return 'bg-[#7657F6]/15 dark:bg-[#7657F6]/30 border-[#7657F6]/60 text-[#101828] dark:text-white';
    }
    if (isPressed) {
      return 'bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 translate-y-[1px] text-[#101828] dark:text-white';
    }

    if (keyHeatmap && maxHeat > 0 && !keyDef.isModifier) {
      const mistakes = keyHeatmap[keyDef.label.toLowerCase()] ?? 0;
      if (mistakes > 0) {
        const ratio = mistakes / maxHeat;
        if (ratio >= 0.65) return 'bg-red-100 dark:bg-red-950/60 border-red-300 dark:border-red-700 text-red-900 dark:text-red-200';
        if (ratio >= 0.35) return 'bg-amber-100 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200';
        return 'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200 dark:border-yellow-800 text-yellow-900 dark:text-yellow-200';
      }
    }

    if (showFingerColors && !keyDef.isModifier) {
      const finger = FINGER_INFO[keyDef.finger];
      return `${finger.colorClass} ${finger.borderClass} text-[#101828] dark:text-slate-100`;
    }

    return 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-[#101828] dark:text-slate-200';
  };

  return (
    <div className="w-full space-y-4">
      <div className="w-full overflow-x-auto pb-1">
        <div
          className={`mx-auto min-w-[600px] max-w-[880px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 ${
            compact ? 'p-2.5' : 'p-3 sm:p-4'
          }`}
          role="region"
          aria-label="Interactive virtual QWERTY keyboard"
        >
          <div className="flex flex-col gap-1.5">
            {KEYBOARD_ROWS.map((row, rowIdx) => (
              <div key={rowIdx} className="flex gap-1.5 w-full">
                {row.map((keyDef) => {
                  const widthWeight = keyDef.width ?? 1;
                  const primaryText = keyDef.code === 'Space'
                    ? 'Space'
                    : keyDef.isModifier
                      ? keyDef.label
                      : showShifted && keyDef.shiftLabel
                        ? keyDef.shiftLabel
                        : keyDef.label.length === 1
                          ? keyDef.label.toUpperCase()
                          : keyDef.label;

                  const secondaryText =
                    !keyDef.isModifier && keyDef.shiftLabel && !/^[a-z]$/.test(keyDef.label)
                      ? showShifted
                        ? keyDef.label
                        : keyDef.shiftLabel
                      : null;

                  const mistakeCount = keyHeatmap && !keyDef.isModifier ? keyHeatmap[keyDef.label.toLowerCase()] ?? 0 : 0;

                  return (
                    <div
                      key={keyDef.code}
                      style={{ flexGrow: widthWeight, flexBasis: 0 }}
                      className={`relative flex flex-col items-center justify-center rounded-lg border font-mono select-none transition-all duration-100 ${
                        compact ? 'h-9 text-[11px]' : 'h-10 sm:h-11 text-xs sm:text-sm'
                      } font-semibold ${getKeyClasses(keyDef)}`}
                      title={
                        mistakeCount > 0
                          ? `${keyDef.label.toUpperCase()}: ${mistakeCount} mistake${mistakeCount === 1 ? '' : 's'}`
                          : `${keyDef.label} · ${FINGER_INFO[keyDef.finger].label}`
                      }
                    >
                      {secondaryText && (
                        <span className="text-[9px] leading-none opacity-65 mb-0.5">{secondaryText}</span>
                      )}
                      <span className={keyDef.isModifier ? 'text-[10px] sm:text-[11px] font-sans font-medium tracking-tight' : 'leading-none'}>
                        {primaryText}
                      </span>
                      {keyDef.isHomeBump && (
                        <span
                          className="absolute bottom-1 w-3 h-0.5 rounded-full bg-current opacity-60"
                          aria-hidden="true"
                        />
                      )}
                      {mistakeCount > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-sans font-bold flex items-center justify-center tabular-nums">
                          {mistakeCount > 99 ? '99+' : mistakeCount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {showFingerColors && !keyHeatmap && (
            <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              {(['left-pinky', 'left-ring', 'left-middle', 'left-index', 'right-index', 'thumb'] as const).map((id) => (
                <span key={id} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ backgroundColor: FINGER_INFO[id].hex }}
                    aria-hidden="true"
                  />
                  <span>
                    {id === 'left-pinky'
                      ? 'Pinky'
                      : id === 'left-ring'
                        ? 'Ring'
                        : id === 'left-middle'
                          ? 'Middle'
                          : id === 'left-index'
                            ? 'Left Index'
                            : id === 'right-index'
                              ? 'Right Index'
                              : 'Thumbs'}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {showHandGuide && (
        <HandGuide
          activeFinger={instruction?.key.finger ?? null}
          secondaryFinger={instruction?.shiftKeyCode ? (instruction.shiftKeyCode === 'ShiftLeft' ? 'left-pinky' : 'right-pinky') : null}
          instructionText={instruction?.instructionText ?? (nextChar === undefined ? 'Place your fingers lightly on A S D F and J K L ; to begin.' : null)}
          compact={compact}
        />
      )}
    </div>
  );
}
