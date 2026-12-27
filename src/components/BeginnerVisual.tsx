import type { LessonGuideStep } from '../types';

interface BeginnerVisualProps {
  visual?: LessonGuideStep['visual'];
}

export function BeginnerVisual({ visual = 'keyboard' }: BeginnerVisualProps) {
  if (visual === 'posture') {
    return (
      <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-6 flex flex-col sm:flex-row items-center justify-center gap-6">
        <svg viewBox="0 0 220 150" className="w-48 h-32 shrink-0 text-[#101828] dark:text-slate-200" aria-hidden="true">
          {/* Chair */}
          <path d="M55 58 L55 104 L96 104" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="74" y1="104" x2="74" y2="132" stroke="currentColor" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
          <line x1="58" y1="132" x2="90" y2="132" stroke="currentColor" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
          {/* Person head & torso */}
          <circle cx="80" cy="34" r="11" fill="#7657F6" fillOpacity="0.22" stroke="#7657F6" strokeWidth="2.5" />
          <path d="M80 46 L80 90 L110 90 L116 128" fill="none" stroke="#7657F6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arms reaching flat */}
          <path d="M82 60 L108 74 L138 74" fill="none" stroke="#4385F5" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Desk & monitor */}
          <line x1="126" y1="79" x2="205" y2="79" stroke="currentColor" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
          <rect x="166" y="34" width="32" height="24" rx="3" fill="#4385F5" fillOpacity="0.18" stroke="#4385F5" strokeWidth="2" />
          <line x1="182" y1="58" x2="182" y2="77" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" />
          {/* Keyboard */}
          <rect x="136" y="73" width="22" height="5" rx="2" fill="#22C55E" />
          {/* 90 deg angle note */}
          <path d="M104 68 L104 78 L114 78" fill="none" stroke="#22C55E" strokeWidth="1.5" strokeDasharray="2 2" />
          {/* Feet flat */}
          <line x1="112" y1="130" x2="128" y2="130" stroke="#7657F6" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>1. Sit tall with relaxed shoulders</li>
          <li>2. Keep elbows near a 90° bend</li>
          <li>3. Rest both feet flat on the floor</li>
          <li>4. Keep the screen at arm’s length</li>
        </ul>
      </div>
    );
  }

  if (visual === 'bumps') {
    return (
      <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 sm:gap-3 font-mono">
          {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'].map((k) => {
            const isBump = k === 'F' || k === 'J';
            return (
              <div
                key={k}
                className={`relative w-9 h-9 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-sm sm:text-base font-bold transition-transform ${
                  isBump
                    ? 'bg-[#7657F6] text-white border-[#6443EE] shadow-md -translate-y-1'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {k}
                {isBump && <span className="absolute bottom-1.5 w-4 h-1 rounded-full bg-white" />}
              </div>
            );
          })}
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 text-center">
          Slide your index fingers gently until you feel the two raised horizontal bumps on <strong>F</strong> and <strong>J</strong>.
        </p>
      </div>
    );
  }

  if (visual === 'navigation') {
    return (
      <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
          <div className="px-6 py-2 rounded-lg bg-[#7657F6]/15 text-[#7657F6] font-mono text-xs font-semibold border border-[#7657F6]/30">
            Spacebar
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">Adds a space between words. Tap with either thumb.</p>
        </div>
        <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
          <div className="px-5 py-2 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-xs font-semibold border border-amber-500/30">
            Backspace
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">Erases the last character if you make a typo.</p>
        </div>
        <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
          <div className="px-5 py-2 rounded-lg bg-[#4385F5]/15 text-[#4385F5] font-mono text-xs font-semibold border border-[#4385F5]/30">
            Enter ↵
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">Starts a new line or submits a form.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-6 flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1.5 items-center font-mono text-xs">
        <div className="flex gap-1 opacity-55">
          {'QWERTYUIOP'.split('').map((k) => (
            <span key={k} className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
              {k}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {'ASDFGHJKL;'.split('').map((k) => (
            <span
              key={k}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md flex items-center justify-center font-bold border ${
                k === 'G' || k === 'H'
                  ? 'bg-[#4385F5]/15 border-[#4385F5]/40 text-[#4385F5]'
                  : 'bg-[#7657F6] border-[#6443EE] text-white'
              }`}
            >
              {k}
            </span>
          ))}
        </div>
        <div className="flex gap-1 opacity-55">
          {'ZXCVBNM,./'.split('').map((k) => (
            <span key={k} className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
              {k}
            </span>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300 text-center">
        The highlighted middle row is your <strong>Home Row</strong> — left fingers rest on A S D F, right fingers on J K L ;.
      </p>
    </div>
  );
}
