import { useEffect, useRef } from 'react';
import {
  ADSENSE_CONFIG,
  type AdPlacement,
  getAdSlotId,
  loadAdSenseScript,
} from '../config/adsense';

interface AdSenseUnitProps {
  placement: AdPlacement;
  format?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  fullWidthResponsive?: boolean;
  className?: string;
}

/**
 * Reusable, policy-compliant responsive Google AdSense slot.
 * Renders nothing (zero reserved empty space, zero network requests)
 * until VITE_ADSENSE_ENABLED=true and valid publisher + slot IDs are configured.
 */
export function AdSenseUnit({
  placement,
  format = 'auto',
  fullWidthResponsive = true,
  className = '',
}: AdSenseUnitProps) {
  const slotId = getAdSlotId(placement);
  const pushedRef = useRef(false);
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    if (!slotId || pushedRef.current) return;
    let cancelled = false;

    loadAdSenseScript().then((loaded) => {
      if (cancelled || !loaded || pushedRef.current || !insRef.current) return;
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // Ad blockers or repeat initialization errors should never disrupt typing practice
      }
    });

    return () => {
      cancelled = true;
    };
  }, [slotId]);

  // Keep space completely hidden before Google approval or without valid env vars
  if (!slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full overflow-hidden rounded-2xl border border-slate-200/70 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/50 px-3 py-2.5 ${className}`}
    >
      <div className="text-[10px] font-medium tracking-wide text-slate-400 dark:text-slate-500 text-center mb-1.5 select-none">
        Advertisement
      </div>
      <ins
        ref={insRef}
        className={`adsbygoogle block w-full ${placement === 'sidebar' ? 'min-h-[120px]' : 'min-h-[90px]'}`}
        data-ad-client={ADSENSE_CONFIG.clientId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </aside>
  );
}
