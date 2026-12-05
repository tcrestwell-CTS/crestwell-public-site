// Regional, per-purpose consent for the public website. Mirrors the CTS CRM booking app (src/lib/consent.ts):
// consent is requested in the EU/EEA, UK, Switzerland, Canada and wherever the region can't be determined;
// elsewhere analytics may run unless the visitor opts out. Global Privacy Control always means "denied".
// Choices are stored on THIS origin only (crestwellgetaways.com); the booking app keeps its own.

export type Purpose = 'analytics' | 'advertising';
export type Choice = 'granted' | 'denied';

export const GA_ID = 'G-PSD3RNQKRH';
const SIGNALS: Record<Purpose, string[]> = {
  analytics: ['analytics_storage'],
  advertising: ['ad_storage', 'ad_user_data', 'ad_personalization'],
};
const MAX_AGE_DAYS: Record<Choice, number> = { denied: 183, granted: 365 };
const DAY_MS = 86_400_000;
const CHANGE_EVENT = 'cts-consent-change';
const CONSENT_COUNTRIES = 'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA'.split(',');
const keyOf = (p: Purpose) => `cookie_consent_${p}`;
const unsaved: Partial<Record<Purpose, Choice>> = {};
let region: Promise<boolean> | undefined;

type W = Window & { gtag?: (...a: unknown[]) => void };
const gtag = (...a: unknown[]) => (window as W).gtag?.(...a);

export const globalPrivacyControl = (): boolean =>
  typeof navigator !== 'undefined' && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

async function lookupRegion(): Promise<boolean> {
  try {
    const res = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return true;
    const trace = await res.text();
    const host = trace.match(/^h=(.+)$/m)?.[1]?.trim().toLowerCase().replace(/:\d+$/, '');
    if (host !== location.hostname) return true; // can't trust the answer: ask
    const country = trace.match(/^loc=([A-Z0-9]{2})$/m)?.[1];
    if (!country || country === 'XX' || country === 'T1') return true;
    return CONSENT_COUNTRIES.includes(country);
  } catch { return true; }
}
const isConsentRequiredRegion = () => (region ??= lookupRegion());

function stored(purpose: Purpose): { choice: Choice; stale: boolean } | null {
  const pending = unsaved[purpose];
  if (pending) return { choice: pending, stale: false };
  try {
    const s = JSON.parse(localStorage.getItem(keyOf(purpose)) ?? 'null');
    if ((s?.choice !== 'granted' && s?.choice !== 'denied') || typeof s.at !== 'number') return null;
    return { choice: s.choice, stale: Date.now() - s.at >= MAX_AGE_DAYS[s.choice as Choice] * DAY_MS };
  } catch { return null; }
}

/** The visitor's saved answer (GPC always wins). An expired "granted" no longer counts. */
export function readChoice(purpose: Purpose): Choice | null {
  if (globalPrivacyControl()) return 'denied';
  const a = stored(purpose);
  return a && !(a.stale && a.choice === 'granted') ? a.choice : null;
}

export async function canTrack(purpose: Purpose): Promise<boolean> {
  const c = readChoice(purpose);
  if (c !== null) return c === 'granted';
  const required = await isConsentRequiredRegion();
  const latest = readChoice(purpose);
  return latest !== null ? latest === 'granted' : !required;
}

export async function needsAnswer(purposes: Purpose[]): Promise<boolean> {
  const required = await isConsentRequiredRegion();
  return required && !globalPrivacyControl() && purposes.some((p) => stored(p)?.stale ?? true);
}

export function applySignals(purpose: Purpose, choice: Choice) {
  if (globalPrivacyControl()) choice = 'denied';
  if (purpose === 'advertising' && choice === 'denied') gtag('set', 'user_data', null);
  gtag('consent', 'update', Object.fromEntries(SIGNALS[purpose].map((s) => [s, choice])));
}

/** Persists only the purposes passed in, so one answer never stands in for another. */
export function saveChoices(choices: Partial<Record<Purpose, Choice>>) {
  for (const [purpose, choice] of Object.entries(choices) as [Purpose, Choice][]) {
    try { localStorage.setItem(keyOf(purpose), JSON.stringify({ choice, at: Date.now() })); delete unsaved[purpose]; }
    catch { unsaved[purpose] = choice; }
    applySignals(purpose, readChoice(purpose) ?? choice);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function onConsentChange(listener: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === null || e.key.startsWith('cookie_consent_')) listener(); };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => { window.removeEventListener(CHANGE_EVENT, listener); window.removeEventListener('storage', onStorage); };
}

export const OPEN_SETTINGS_EVENT = 'cts-open-consent';
