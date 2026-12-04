// Single dispatch helper for NEW GA4 events. Uses the same dual pattern as the existing events:
// one plain dataLayer push (GTM) + one gtag event (the one GA4 tag in app/layout.tsx).
// The published GTM container has no GA4 tags, so this reaches GA4 exactly once.
// Never pass names, emails, phone numbers, card data or any other PII in params.

type Params = Record<string, unknown>;

export function ga(event: string, params: Params = {}): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
}

/** Fire at most once per key for this browser (survives refreshes). Use for purchases. */
export function gaOnce(key: string, event: string, params: Params = {}): void {
  if (typeof window === 'undefined' || !key) return;
  const k = `ga_once_${event}_${key}`;
  try {
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, '1');
  } catch { /* storage unavailable: still send once per page view */ }
  ga(event, params);
}
