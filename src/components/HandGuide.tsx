import type { FingerId } from '../types';
import { FINGER_INFO } from '../data/keyboardData';

interface HandGuideProps {
  activeFinger: FingerId | null;
  secondaryFinger?: FingerId | null;
  instructionText?: string | null;
  compact?: boolean;
}

export function HandGuide({
  activeFinger,
  secondaryFinger = null,
  instructionText,
  compact = false,
}: HandGuideProps) {
  const isActive = (finger: FingerId) => activeFinger === finger || secondaryFinger === finger;
  const fillFor = (finger: FingerId) => {
    if (isActive(finger)) return FINGER_INFO[finger].hex;
    return 'currentColor';
  };
  const opacityFor = (finger: FingerId) => (isActive(finger) ? 1 : 0.14);

  const thumbActive = activeFinger === 'thumb';

  return (
    <div className={`flex flex-col items-center ${compact ? 'gap-2' : 'gap-3'}`}>
      {instructionText && (
        <p className="text-sm font-medium text-[#101828] dark:text-slate-100 text-center">
          {instructionText}
        </p>
      )}
      <div className="flex items-center justify-center gap-6 sm:gap-10 text-[#101828] dark:text-slate-200 select-none" aria-hidden="true">
        {/* Left Hand SVG */}
        <div className="flex flex-col items-center gap-1">
          <svg
            viewBox="0 0 140 120"
            className={compact ? 'w-24 h-20' : 'w-32 h-24 sm:w-36 sm:h-28'}
          >
            {/* Palm */}
            <rect
              x="26"
              y="56"
              width="82"
              height="52"
              rx="22"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1.5"
            />
            {/* Left Pinky */}
            <rect
              x="22"
              y="28"
              width="15"
              height="40"
              rx="7.5"
              fill={fillFor('left-pinky')}
              fillOpacity={opacityFor('left-pinky')}
              stroke={isActive('left-pinky') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('left-pinky') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Left Ring */}
            <rect
              x="41"
              y="14"
              width="16"
              height="52"
              rx="8"
              fill={fillFor('left-ring')}
              fillOpacity={opacityFor('left-ring')}
              stroke={isActive('left-ring') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('left-ring') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Left Middle */}
            <rect
              x="61"
              y="6"
              width="17"
              height="58"
              rx="8.5"
              fill={fillFor('left-middle')}
              fillOpacity={opacityFor('left-middle')}
              stroke={isActive('left-middle') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('left-middle') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Left Index */}
            <rect
              x="82"
              y="16"
              width="17"
              height="50"
              rx="8.5"
              fill={fillFor('left-index')}
              fillOpacity={opacityFor('left-index')}
              stroke={isActive('left-index') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('left-index') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Left Thumb */}
            <rect
              x="104"
              y="54"
              width="18"
              height="38"
              rx="9"
              transform="rotate(28 113 73)"
              fill={thumbActive ? FINGER_INFO.thumb.hex : 'currentColor'}
              fillOpacity={thumbActive ? 1 : 0.14}
              stroke={thumbActive ? '#101828' : 'currentColor'}
              strokeOpacity={thumbActive ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Labels inside fingertips when active */}
            {isActive('left-pinky') && <circle cx="29.5" cy="36" r="3" fill="#ffffff" />}
            {isActive('left-ring') && <circle cx="49" cy="22" r="3" fill="#ffffff" />}
            {isActive('left-middle') && <circle cx="69.5" cy="14" r="3" fill="#ffffff" />}
            {isActive('left-index') && <circle cx="90.5" cy="24" r="3" fill="#ffffff" />}
          </svg>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Left Hand</span>
        </div>

        {/* Right Hand SVG */}
        <div className="flex flex-col items-center gap-1">
          <svg
            viewBox="0 0 140 120"
            className={compact ? 'w-24 h-20' : 'w-32 h-24 sm:w-36 sm:h-28'}
          >
            {/* Palm */}
            <rect
              x="32"
              y="56"
              width="82"
              height="52"
              rx="22"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1.5"
            />
            {/* Right Thumb */}
            <rect
              x="18"
              y="54"
              width="18"
              height="38"
              rx="9"
              transform="rotate(-28 27 73)"
              fill={thumbActive ? FINGER_INFO.thumb.hex : 'currentColor'}
              fillOpacity={thumbActive ? 1 : 0.14}
              stroke={thumbActive ? '#101828' : 'currentColor'}
              strokeOpacity={thumbActive ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Right Index */}
            <rect
              x="41"
              y="16"
              width="17"
              height="50"
              rx="8.5"
              fill={fillFor('right-index')}
              fillOpacity={opacityFor('right-index')}
              stroke={isActive('right-index') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('right-index') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Right Middle */}
            <rect
              x="62"
              y="6"
              width="17"
              height="58"
              rx="8.5"
              fill={fillFor('right-middle')}
              fillOpacity={opacityFor('right-middle')}
              stroke={isActive('right-middle') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('right-middle') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Right Ring */}
            <rect
              x="83"
              y="14"
              width="16"
              height="52"
              rx="8"
              fill={fillFor('right-ring')}
              fillOpacity={opacityFor('right-ring')}
              stroke={isActive('right-ring') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('right-ring') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {/* Right Pinky */}
            <rect
              x="103"
              y="28"
              width="15"
              height="40"
              rx="7.5"
              fill={fillFor('right-pinky')}
              fillOpacity={opacityFor('right-pinky')}
              stroke={isActive('right-pinky') ? '#101828' : 'currentColor'}
              strokeOpacity={isActive('right-pinky') ? 0.3 : 0.2}
              strokeWidth="1.5"
              className="transition-all duration-150"
            />
            {isActive('right-index') && <circle cx="49.5" cy="24" r="3" fill="#ffffff" />}
            {isActive('right-middle') && <circle cx="70.5" cy="14" r="3" fill="#ffffff" />}
            {isActive('right-ring') && <circle cx="91" cy="22" r="3" fill="#ffffff" />}
            {isActive('right-pinky') && <circle cx="110.5" cy="36" r="3" fill="#ffffff" />}
          </svg>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Right Hand</span>
        </div>
      </div>
    </div>
  );
}
