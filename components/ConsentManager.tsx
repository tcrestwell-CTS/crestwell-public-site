'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GA_ID, canTrack, globalPrivacyControl, needsAnswer, onConsentChange, readChoice, saveChoices, OPEN_SETTINGS_EVENT } from '@/lib/consent';
import { captureAttribution, clearStoredAttribution } from '@/lib/attribution';

type W = Window & { gtag?: (...a: unknown[]) => void; __ctsGaCfg?: Record<string, unknown>;[k: string]: unknown };
let gaStarted = false;

function deleteCookies(prefixes: string[]) {
  const host = location.hostname.replace(/^www\./, '');
  document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => prefixes.some((p) => n.startsWith(p))).forEach((n) => {
    for (const d of ['', `; domain=${host}`, `; domain=.${host}`]) document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  });
}

// One place decides whether the single existing GA4 tag may send. Nothing here adds a second tag.
async function syncAnalytics() {
  const w = window as unknown as W;
  const allowed = await canTrack('analytics');
  w[`ga-disable-${GA_ID}`] = !allowed;
  if (allowed) {
    captureAttribution();
    if (!gaStarted && w.gtag && w.__ctsGaCfg) { gaStarted = true; w.gtag('config', GA_ID, w.__ctsGaCfg); }
  } else {
    clearStoredAttribution();
    deleteCookies(['_ga']);
  }
  if (!(await canTrack('advertising'))) deleteCookies(['_gcl_']);
}

export default function ConsentManager() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const gpc = globalPrivacyControl();

  useEffect(() => {
    let live = true;
    const run = () => { void syncAnalytics(); void needsAnswer(['analytics', 'advertising']).then((n) => live && setOpen((o) => (settings ? o : n))); };
    run();
    window.addEventListener('cts-ga-cfg', run);
    const off = onConsentChange(run);
    const openSettings = () => { setAnalytics(readChoice('analytics') === 'granted'); setAdvertising(readChoice('advertising') === 'granted'); setSettings(true); setOpen(true); };
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => { live = false; off(); window.removeEventListener('cts-ga-cfg', run); window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!open) return null;
  const choose = (a: boolean, ad: boolean) => { saveChoices({ analytics: a ? 'granted' : 'denied', advertising: ad ? 'granted' : 'denied' }); setOpen(false); setSettings(false); };
  const btn: React.CSSProperties = { padding: '11px 20px', fontSize: 13, letterSpacing: '.06em', fontWeight: 600, cursor: 'pointer', border: '1px solid var(--navy, #10283B)', background: '#fff', color: 'var(--navy, #10283B)' };
  const Toggle = ({ id, label, desc, on, set }: { id: string; label: string; desc: string; on: boolean; set: (v: boolean) => void }) => (
    <label htmlFor={id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 0', borderTop: '1px solid rgba(16,40,59,.1)', cursor: gpc ? 'default' : 'pointer' }}>
      <input id={id} type="checkbox" checked={!gpc && on} disabled={gpc} onChange={(e) => set(e.target.checked)} style={{ marginTop: 4, width: 18, height: 18 }} />
      <span><b style={{ color: 'var(--navy, #10283B)' }}>{label}</b><br /><span style={{ fontSize: 13 }}>{desc}</span></span>
    </label>
  );

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cts-consent-title" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10000, background: '#FAF7F0', borderTop: '2px solid var(--gold, #D9BA80)', boxShadow: '0 -8px 30px rgba(16,40,59,.18)', padding: '18px clamp(16px,4vw,32px)', color: '#3b4a56', fontSize: 14, lineHeight: 1.6 }}>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <h2 id="cts-consent-title" style={{ margin: '0 0 6px', fontSize: 17, color: 'var(--navy, #10283B)' }}>{settings ? 'Cookie settings' : 'Your privacy choices'}</h2>
        <p style={{ margin: '0 0 12px' }}>We use cookies to understand how visitors use the site and to measure our advertising. Necessary cookies are always on. You can change your choices at any time from “Cookie settings” in the footer. <Link href="/privacy" style={{ color: 'var(--navy, #10283B)', textDecoration: 'underline' }}>Privacy policy</Link></p>
        {settings && (
          <div style={{ marginBottom: 12 }}>
            <Toggle id="cts-c-an" label="Analytics" desc="Counts visits and measures trip views, inquiries, registrations and payments (Google Analytics)." on={analytics} set={setAnalytics} />
            <Toggle id="cts-c-ad" label="Advertising" desc="Lets Google Ads measure ad performance and personalize ads. Off unless you turn it on here." on={advertising} set={setAdvertising} />
            {gpc && <p style={{ fontSize: 13, margin: '8px 0 0' }}>Your browser’s Global Privacy Control signal keeps optional cookies off.</p>}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {settings ? (
            <button type="button" style={{ ...btn, background: 'var(--navy, #10283B)', color: '#fff' }} onClick={() => choose(analytics, advertising)}>Save choices</button>
          ) : (<>
            <button type="button" style={btn} onClick={() => choose(false, false)}>Reject all</button>
            <button type="button" style={{ ...btn, background: 'var(--navy, #10283B)', color: '#fff' }} onClick={() => choose(true, true)}>Accept all</button>
            <button type="button" style={{ ...btn, border: 'none', textDecoration: 'underline' }} onClick={() => { setAnalytics(readChoice('analytics') === 'granted'); setAdvertising(readChoice('advertising') === 'granted'); setSettings(true); }}>Cookie settings</button>
          </>)}
          {settings && !gpc && <button type="button" style={{ ...btn, border: 'none', textDecoration: 'underline' }} onClick={() => { setSettings(false); void needsAnswer(['analytics', 'advertising']).then(setOpen); }}>Back</button>}
        </div>
      </div>
    </div>
  );
}
