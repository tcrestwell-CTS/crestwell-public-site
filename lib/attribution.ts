// Separate first-touch and latest-touch marketing attribution, stored only with analytics consent.
// Legacy keys used by lib/utm-capture.ts (utm_*, gclid, cts_landing_page, cts_referrer) are still written
// so every existing form keeps working. NOTHING here is sent to the CRM or GA4 yet: that handoff needs
// CRM coordination (see the GA4 implementation report).

const OWN_HOSTS = ['crestwellgetaways.com', 'www.crestwellgetaways.com', 'app.crestwelltravels.com'];
// utm_source values we put on our own links. They are navigation, not acquisition, and must never be recorded.
const INTERNAL_SOURCES = ['site_popup', 'black_friday_page', 'crestwellgetaways'];
const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid'] as const;
export const FIRST_KEY = 'cts_first_touch';
export const LATEST_KEY = 'cts_latest_touch';

export type Touch = {
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string; utm_term?: string;
  gclid?: string; gbraid?: string; wbraid?: string;
  landing_page: string; referrer?: string; at: string;
};

function externalReferrer(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    const h = new URL(document.referrer).hostname;
    return OWN_HOSTS.includes(h) ? undefined : h.replace(/^www\./, '');
  } catch { return undefined; }
}

export function captureAttribution(): void {
  try {
    const q = new URLSearchParams(window.location.search);
    const internal = INTERNAL_SOURCES.includes(q.get('utm_source') || '');
    const touch: Touch = { landing_page: window.location.pathname, at: new Date().toISOString() };
    let hasCampaign = false;
    if (!internal) {
      for (const k of [...CAMPAIGN_KEYS, ...CLICK_IDS]) { const v = q.get(k); if (v) { touch[k] = v.slice(0, 200); hasCampaign = true; } }
    }
    const ref = externalReferrer();
    if (ref) touch.referrer = ref;

    // First touch: written once, never overwritten by a later campaign.
    if (!localStorage.getItem(FIRST_KEY)) localStorage.setItem(FIRST_KEY, JSON.stringify(touch));
    // Latest touch: only a visit that carries a campaign or an external referrer replaces it.
    if (hasCampaign || ref) localStorage.setItem(LATEST_KEY, JSON.stringify(touch));

    // Legacy keys (existing behaviour): campaign values = latest touch; landing page/referrer = first touch.
    if (!internal) for (const k of [...CAMPAIGN_KEYS, 'gclid'] as const) { const v = q.get(k); if (v) localStorage.setItem(k, v); }
    if (!localStorage.getItem('cts_landing_page')) {
      localStorage.setItem('cts_landing_page', window.location.pathname);
      if (ref) localStorage.setItem('cts_referrer', ref);
    }
  } catch { /* storage unavailable */ }
}

export function clearStoredAttribution(): void {
  try {
    [FIRST_KEY, LATEST_KEY, 'gclid', ...CAMPAIGN_KEYS, 'cts_landing_page', 'cts_referrer'].forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}

export function readTouches(): { first: Touch | null; latest: Touch | null } {
  const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null') as Touch | null; } catch { return null; } };
  return { first: read(FIRST_KEY), latest: read(LATEST_KEY) };
}
