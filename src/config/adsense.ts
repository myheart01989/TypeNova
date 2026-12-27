export type AdPlacement =
  | 'header'
  | 'sidebar'
  | 'lessonBelow'
  | 'inContent'
  | 'footer';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

const PUBLISHER_ID_REGEX = /^ca-pub-\d{16}$/;
const SLOT_ID_REGEX = /^\d{8,20}$/;

function readEnv(key: string): string {
  const value = import.meta.env?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

export const ADSENSE_CONFIG = {
  enabled: readEnv('VITE_ADSENSE_ENABLED').toLowerCase() === 'true',
  autoAdsEnabled: readEnv('VITE_ADSENSE_AUTO_ADS').toLowerCase() === 'true',
  clientId: readEnv('VITE_ADSENSE_CLIENT_ID'),
  slots: {
    header: readEnv('VITE_ADSENSE_SLOT_HEADER'),
    sidebar: readEnv('VITE_ADSENSE_SLOT_SIDEBAR'),
    lessonBelow: readEnv('VITE_ADSENSE_SLOT_LESSON_BELOW'),
    inContent: readEnv('VITE_ADSENSE_SLOT_IN_CONTENT'),
    footer: readEnv('VITE_ADSENSE_SLOT_FOOTER'),
  } as Record<AdPlacement, string>,
};

export function isValidPublisherId(id: string = ADSENSE_CONFIG.clientId): boolean {
  return PUBLISHER_ID_REGEX.test(id);
}

export function isValidSlotId(slotId: string): boolean {
  return SLOT_ID_REGEX.test(slotId);
}

/**
 * Returns true only when the site owner has explicitly enabled AdSense
 * (after Google approval) and provided a valid ca-pub publisher ID.
 */
export function isAdSenseReady(): boolean {
  return ADSENSE_CONFIG.enabled && isValidPublisherId(ADSENSE_CONFIG.clientId);
}

export function isAutoAdsReady(): boolean {
  return isAdSenseReady() && ADSENSE_CONFIG.autoAdsEnabled;
}

export function getAdSlotId(placement: AdPlacement): string | null {
  if (!isAdSenseReady()) return null;
  const slotId = ADSENSE_CONFIG.slots[placement];
  return isValidSlotId(slotId) ? slotId : null;
}

let scriptPromise: Promise<boolean> | null = null;

/**
 * Lazily injects the official Google AdSense script once when properly configured.
 * Does nothing when AdSense is disabled or awaiting approval.
 */
export function loadAdSenseScript(): Promise<boolean> {
  if (typeof window === 'undefined' || !isAdSenseReady()) {
    return Promise.resolve(false);
  }

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-typenova-adsense="true"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) {
    return Promise.resolve(true);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.typenovaAdsense = 'true';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CONFIG.clientId)}`;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return scriptPromise;
}
