import type { FingerId, KeyDefinition } from '../types';

export interface FingerInfo {
  id: FingerId;
  label: string;
  shortLabel: string;
  hand: 'left' | 'right' | 'both';
  colorClass: string;
  borderClass: string;
  activeBgClass: string;
  hex: string;
}

export const FINGER_INFO: Record<FingerId, FingerInfo> = {
  'left-pinky': {
    id: 'left-pinky',
    label: 'left pinky finger',
    shortLabel: 'L Pinky',
    hand: 'left',
    colorClass: 'bg-rose-50 dark:bg-rose-950/40',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
    activeBgClass: 'bg-rose-500 text-white border-rose-600',
    hex: '#F43F5E',
  },
  'left-ring': {
    id: 'left-ring',
    label: 'left ring finger',
    shortLabel: 'L Ring',
    hand: 'left',
    colorClass: 'bg-amber-50 dark:bg-amber-950/40',
    borderClass: 'border-amber-200 dark:border-amber-800/70',
    activeBgClass: 'bg-amber-500 text-white border-amber-600',
    hex: '#F59E0B',
  },
  'left-middle': {
    id: 'left-middle',
    label: 'left middle finger',
    shortLabel: 'L Middle',
    hand: 'left',
    colorClass: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderClass: 'border-emerald-200 dark:border-emerald-800/70',
    activeBgClass: 'bg-emerald-500 text-white border-emerald-600',
    hex: '#10B981',
  },
  'left-index': {
    id: 'left-index',
    label: 'left index finger',
    shortLabel: 'L Index',
    hand: 'left',
    colorClass: 'bg-sky-50 dark:bg-sky-950/40',
    borderClass: 'border-sky-200 dark:border-sky-800/70',
    activeBgClass: 'bg-[#4385F5] text-white border-blue-600',
    hex: '#4385F5',
  },
  thumb: {
    id: 'thumb',
    label: 'either thumb',
    shortLabel: 'Thumb',
    hand: 'both',
    colorClass: 'bg-slate-100 dark:bg-slate-800/80',
    borderClass: 'border-slate-300 dark:border-slate-700',
    activeBgClass: 'bg-[#7657F6] text-white border-violet-700',
    hex: '#7657F6',
  },
  'right-index': {
    id: 'right-index',
    label: 'right index finger',
    shortLabel: 'R Index',
    hand: 'right',
    colorClass: 'bg-violet-50 dark:bg-violet-950/40',
    borderClass: 'border-violet-200 dark:border-violet-800/70',
    activeBgClass: 'bg-[#7657F6] text-white border-violet-700',
    hex: '#7657F6',
  },
  'right-middle': {
    id: 'right-middle',
    label: 'right middle finger',
    shortLabel: 'R Middle',
    hand: 'right',
    colorClass: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderClass: 'border-emerald-200 dark:border-emerald-800/70',
    activeBgClass: 'bg-emerald-500 text-white border-emerald-600',
    hex: '#10B981',
  },
  'right-ring': {
    id: 'right-ring',
    label: 'right ring finger',
    shortLabel: 'R Ring',
    hand: 'right',
    colorClass: 'bg-amber-50 dark:bg-amber-950/40',
    borderClass: 'border-amber-200 dark:border-amber-800/70',
    activeBgClass: 'bg-amber-500 text-white border-amber-600',
    hex: '#F59E0B',
  },
  'right-pinky': {
    id: 'right-pinky',
    label: 'right pinky finger',
    shortLabel: 'R Pinky',
    hand: 'right',
    colorClass: 'bg-rose-50 dark:bg-rose-950/40',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
    activeBgClass: 'bg-rose-500 text-white border-rose-600',
    hex: '#F43F5E',
  },
};

export const KEYBOARD_ROWS: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', finger: 'left-pinky', hand: 'left' },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'left-pinky', hand: 'left' },
    { code: 'Digit2', label: '2', shiftLabel: '@', finger: 'left-ring', hand: 'left' },
    { code: 'Digit3', label: '3', shiftLabel: '#', finger: 'left-middle', hand: 'left' },
    { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'left-index', hand: 'left' },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'left-index', hand: 'left' },
    { code: 'Digit6', label: '6', shiftLabel: '^', finger: 'right-index', hand: 'right' },
    { code: 'Digit7', label: '7', shiftLabel: '&', finger: 'right-index', hand: 'right' },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 'right-middle', hand: 'right' },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 'right-ring', hand: 'right' },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 'right-pinky', hand: 'right' },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 'right-pinky', hand: 'right' },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 'right-pinky', hand: 'right' },
    { code: 'Backspace', label: 'Backspace', finger: 'right-pinky', hand: 'right', width: 2, isModifier: true },
  ],
  [
    { code: 'Tab', label: 'Tab', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', finger: 'left-ring', hand: 'left' },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', finger: 'left-middle', hand: 'left' },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', finger: 'left-index', hand: 'left' },
    { code: 'KeyT', label: 't', shiftLabel: 'T', finger: 'left-index', hand: 'left' },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', finger: 'right-index', hand: 'right' },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', finger: 'right-index', hand: 'right' },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', finger: 'right-middle', hand: 'right' },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', finger: 'right-ring', hand: 'right' },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', finger: 'right-pinky', hand: 'right' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 'right-pinky', hand: 'right' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 'right-pinky', hand: 'right' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', finger: 'right-pinky', hand: 'right', width: 1.5 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', finger: 'left-pinky', hand: 'left', width: 1.75, isModifier: true },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyS', label: 's', shiftLabel: 'S', finger: 'left-ring', hand: 'left' },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', finger: 'left-middle', hand: 'left' },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', finger: 'left-index', hand: 'left', isHomeBump: true },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', finger: 'left-index', hand: 'left' },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', finger: 'right-index', hand: 'right' },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', finger: 'right-index', hand: 'right', isHomeBump: true },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', finger: 'right-middle', hand: 'right' },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', finger: 'right-ring', hand: 'right' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 'right-pinky', hand: 'right' },
    { code: 'Quote', label: "'", shiftLabel: '"', finger: 'right-pinky', hand: 'right' },
    { code: 'Enter', label: 'Enter', finger: 'right-pinky', hand: 'right', width: 2.25, isModifier: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', finger: 'left-pinky', hand: 'left', width: 2.25, isModifier: true },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', finger: 'left-pinky', hand: 'left' },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', finger: 'left-ring', hand: 'left' },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', finger: 'left-middle', hand: 'left' },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', finger: 'left-index', hand: 'left' },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', finger: 'left-index', hand: 'left' },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', finger: 'right-index', hand: 'right' },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', finger: 'right-index', hand: 'right' },
    { code: 'Comma', label: ',', shiftLabel: '<', finger: 'right-middle', hand: 'right' },
    { code: 'Period', label: '.', shiftLabel: '>', finger: 'right-ring', hand: 'right' },
    { code: 'Slash', label: '/', shiftLabel: '?', finger: 'right-pinky', hand: 'right' },
    { code: 'ShiftRight', label: 'Shift', finger: 'right-pinky', hand: 'right', width: 2.75, isModifier: true },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { code: 'AltLeft', label: 'Alt', finger: 'thumb', hand: 'left', width: 1.5, isModifier: true },
    { code: 'Space', label: 'Space', finger: 'thumb', hand: 'both', width: 7.5 },
    { code: 'AltRight', label: 'Alt', finger: 'thumb', hand: 'right', width: 1.5, isModifier: true },
    { code: 'ControlRight', label: 'Ctrl', finger: 'right-pinky', hand: 'right', width: 1.5, isModifier: true },
  ],
];

const CHAR_MAP = new Map<string, { key: KeyDefinition; needsShift: boolean; shiftKeyCode?: 'ShiftLeft' | 'ShiftRight' }>();

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.isModifier) continue;
    if (key.code === 'Space') {
      CHAR_MAP.set(' ', { key, needsShift: false });
      continue;
    }
    CHAR_MAP.set(key.label, { key, needsShift: false });
    if (key.shiftLabel) {
      const shiftKeyCode: 'ShiftLeft' | 'ShiftRight' = key.hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
      CHAR_MAP.set(key.shiftLabel, { key, needsShift: true, shiftKeyCode });
    }
  }
}

export const ENTER_KEY = KEYBOARD_ROWS[2].find((k) => k.code === 'Enter')!;
export const BACKSPACE_KEY = KEYBOARD_ROWS[0].find((k) => k.code === 'Backspace')!;

export interface KeyInstruction {
  key: KeyDefinition;
  needsShift: boolean;
  shiftKeyCode?: 'ShiftLeft' | 'ShiftRight';
  instructionText: string;
  displayKey: string;
}

export function getInstructionForChar(char: string | undefined): KeyInstruction | null {
  if (!char) return null;
  if (char === '\n') {
    return {
      key: ENTER_KEY,
      needsShift: false,
      displayKey: 'Enter',
      instructionText: 'Use your right pinky finger to press Enter.',
    };
  }
  const match = CHAR_MAP.get(char);
  if (!match) return null;

  const fingerInfo = FINGER_INFO[match.key.finger];
  const displayKey = char === ' ' ? 'Spacebar' : char.toUpperCase() === char && char.toLowerCase() !== char ? char : match.needsShift ? char : char.toUpperCase();

  if (match.needsShift) {
    const shiftSide = match.shiftKeyCode === 'ShiftLeft' ? 'left pinky' : 'right pinky';
    return {
      key: match.key,
      needsShift: true,
      shiftKeyCode: match.shiftKeyCode,
      displayKey: char,
      instructionText: `Hold Shift with your ${shiftSide}, then press ${char} with your ${fingerInfo.label}.`,
    };
  }

  if (char === ' ') {
    return {
      key: match.key,
      needsShift: false,
      displayKey: 'Spacebar',
      instructionText: 'Tap the Spacebar gently with either thumb.',
    };
  }

  return {
    key: match.key,
    needsShift: false,
    displayKey,
    instructionText: `Use your ${fingerInfo.label} to press ${displayKey}.`,
  };
}

export function findKeyForChar(char: string): KeyDefinition | null {
  if (char === '\n') return ENTER_KEY;
  return CHAR_MAP.get(char)?.key ?? null;
}

export const HOME_ROW_KEYS = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'];
