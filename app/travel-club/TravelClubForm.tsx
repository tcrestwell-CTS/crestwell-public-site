'use client';
import { useState } from 'react';
import { getAttribution } from '@/lib/utm-capture';
import TurnstileWidget from '@/components/TurnstileWidget';

const INTERESTS = [
  { v: 'cruise', l: 'Cruises' },
  { v: 'resort', l: 'All-inclusive resorts' },
  { v: 'international', l: 'International travel' },
  { v: 'luxury', l: 'Luxury travel' },
  { v: 'group', l: 'Group trips' },
];
const TRAVELERS = [
  { v: 'solo', l: 'Solo' }, { v: 'couples', l: 'Couples' },
  { v: 'family', l: 'Family' }, { v: 'friends', l: 'Friends / group' },
];
const BUDGETS = [
  { v: 'budget', l: 'Value-focused' }, { v: 'moderate', l: 'Mid-range' }, { v: 'luxury', l: 'Luxury' },
];

const field: React.CSSProperties = { width: '100%', padding: '12px 14px', border: '1px solid #d9d4c7', background: 'white', fontSize: '0.95rem', fontFamily: 'inherit', boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--slate)', marginBottom: 6 };

export default function TravelClubForm() {
  const [cfToken, setCfToken] = useState('');
  const [cfReset, setCfReset] = useState(0);
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', traveler_type: '', budget_style: '', preferred_destinations: '', travel_timeframe: '', website: '' });
  const [interests, setInterests] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));
  const toggle = (v: string) => setInterests(a => (a.includes(v) ? a.filter(x => x !== v) : [...a, v]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!consent) { setError('Please tick the box to confirm you would like to receive emails.'); return; }
    setBusy(true);
    try {
      const a = getAttribution();
    setCfReset((n) => n + 1);
      const res = await fetch('/api/travel-club', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cf_turnstile_token: cfToken, ...form, ...a, travel_interests: interests, marketing_consent: true, source: 'travel-club-page' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Something went wrong. Please try again.');
      // Count only a newly created CRM record: not a bot (honeypot filled) and not an already-existing member.
      if (typeof window !== 'undefined' && data?.success && !data?.existing && !form.website) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'sign_up', method: 'travel_club', form_type: 'travel_club' });
        if (typeof window.gtag === 'function') window.gtag('event', 'sign_up', { method: 'travel_club', form_type: 'travel_club' });
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div style={{ background: 'white', padding: 'clamp(28px, 5vw, 48px)', textAlign: 'center', borderTop: '3px solid var(--gold)' }}>
        <h2 className="font-display" style={{ fontWeight: 300, color: 'var(--navy)', fontSize: '1.8rem', marginBottom: 12 }}>You&apos;re in!</h2>
        <p style={{ color: 'var(--slate)', lineHeight: 1.7 }}>
          Check your inbox for a welcome note. We&apos;ll be in touch when new trips are announced. Planning something sooner?{' '}
          <a href="/request-quote?source=travel-club" style={{ color: 'var(--navy)', fontWeight: 600 }}>Request a free quote</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ background: 'white', padding: 'clamp(22px, 4vw, 40px)', display: 'grid', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div><label style={label} htmlFor="tc-first">First name</label><input id="tc-first" style={field} value={form.first_name} onChange={set('first_name')} autoComplete="given-name" /></div>
        <div><label style={label} htmlFor="tc-last">Last name</label><input id="tc-last" style={field} value={form.last_name} onChange={set('last_name')} autoComplete="family-name" /></div>
      </div>
      <div><label style={label} htmlFor="tc-email">Email *</label><input id="tc-email" type="email" required style={field} value={form.email} onChange={set('email')} autoComplete="email" /></div>
      <div><label style={label} htmlFor="tc-phone">Phone (optional)</label><input id="tc-phone" type="tel" style={field} value={form.phone} onChange={set('phone')} autoComplete="tel" /></div>

      <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend style={label}>What do you like to travel on? (pick any)</legend>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {INTERESTS.map(i => (
            <label key={i.v} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', border: `1px solid ${interests.includes(i.v) ? 'var(--gold)' : '#d9d4c7'}`, background: interests.includes(i.v) ? 'rgba(201,168,76,0.12)' : 'white', cursor: 'pointer', fontSize: '0.88rem' }}>
              <input type="checkbox" checked={interests.includes(i.v)} onChange={() => toggle(i.v)} /> {i.l}
            </label>
          ))}
        </div>
      </fieldset>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div><label style={label} htmlFor="tc-who">Who do you usually travel with?</label>
          <select id="tc-who" style={field} value={form.traveler_type} onChange={set('traveler_type')}><option value="">Select…</option>{TRAVELERS.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}</select></div>
        <div><label style={label} htmlFor="tc-budget">Travel style</label>
          <select id="tc-budget" style={field} value={form.budget_style} onChange={set('budget_style')}><option value="">Select…</option>{BUDGETS.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}</select></div>
      </div>
      <div><label style={label} htmlFor="tc-dest">Dream destinations</label><input id="tc-dest" style={field} placeholder="Alaska, Greece, Caribbean…" value={form.preferred_destinations} onChange={set('preferred_destinations')} /></div>
      <div><label style={label} htmlFor="tc-when">When are you hoping to travel?</label><input id="tc-when" style={field} placeholder="Summer 2027, flexible…" value={form.travel_timeframe} onChange={set('travel_timeframe')} /></div>

      {/* honeypot */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} value={form.website} onChange={set('website')} name="website" />

      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.85rem', color: 'var(--slate)', lineHeight: 1.5 }}>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop: 3 }} />
        <span>I agree to receive emails from Crestwell Travel Services about new trips, offers and travel ideas. I can unsubscribe at any time.</span>
      </label>

      {error && <p role="alert" style={{ color: '#b91c1c', fontSize: '0.88rem', margin: 0 }}>{error}</p>}
      <div style={{ margin: '12px 0' }}><TurnstileWidget action="travel_club" onToken={setCfToken} resetSignal={cfReset} /></div>
      <button type="submit" disabled={(busy) || !cfToken} className="btn-primary" style={{ justifySelf: 'start', opacity: busy ? 0.6 : 1 }}>{busy ? 'Joining…' : 'Join the Travel Club'}</button>
    </form>
  );
}
