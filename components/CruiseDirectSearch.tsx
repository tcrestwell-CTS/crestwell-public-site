'use client';
import { useState } from 'react';
import Link from 'next/link';
import options from '@/lib/cruise-search-options.json';

type Sailing = {
  id: string; line: string; ship: string; name: string | null; region: string | null;
  embark_date: string | null; nights: number | null; embark_port: string | null;
  price_from: number | null; ports: string[]; image_url: string | null;
};
type S = 'idle' | 'loading' | 'results' | 'empty' | 'error';

const DURATIONS = [
  { label: '0 - 4 Nights', min: 0, max: 4 },
  { label: '5 - 7 Nights', min: 5, max: 7 },
  { label: '8 - 11 Nights', min: 8, max: 11 },
  { label: '12+ Nights', min: 12, max: null as number | null },
];

const fmt = (d: string | null) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

function track(event: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
}

export default function CruiseDirectSearch() {
  const [dest, setDest] = useState('');
  const [port, setPort] = useState('');
  const [line, setLine] = useState('');
  const [date, setDate] = useState('');
  const [dur, setDur] = useState('');
  const [state, setState] = useState<S>('idle');
  const [msg, setMsg] = useState('');
  const [sailings, setSailings] = useState<Sailing[]>([]);

  const months = (() => {
    const out: { value: string; label: string }[] = [];
    const d = new Date(); d.setDate(1);
    for (let i = 0; i < 24; i++) {
      out.push({ value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) });
      d.setMonth(d.getMonth() + 1);
    }
    return out;
  })();

  const summary = [dest, port, line, months.find((m) => m.value === date)?.label, DURATIONS[Number(dur)]?.label].filter(Boolean).join(' · ');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dest && !port.trim() && !line && !date && dur === '') {
      setState('error'); setMsg('Choose at least one option: destination, departure port, cruise line, date or length.'); return;
    }
    setState('loading'); setMsg('');
    const d = dur === '' ? null : DURATIONS[Number(dur)];
    track('cruise_search', { destination: dest || undefined, cruise_line: line || undefined, month: date || undefined, duration: d?.label });
    try {
      const r = await fetch('/api/cruise-search', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination: dest, port: port.trim(), cruise_line: line, month: date || null, nights_min: d ? d.min : null, nights_max: d ? d.max : null }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { setState('error'); setMsg(data.error || 'Search is unavailable right now. Please try again, or request a quote and an advisor will help.'); return; }
      const list: Sailing[] = Array.isArray(data.sailings) ? data.sailings : [];
      setSailings(list); setState(list.length ? 'results' : 'empty');
    } catch { setState('error'); setMsg('Search is unavailable right now. Please try again, or request a quote and an advisor will help.'); }
  }

  const quoteHref = (s?: Sailing) => {
    const p = new URLSearchParams({ trip_type: 'Cruise Vacation', lead_source: 'cruises_search' });
    if (s) {
      if (s.line) p.set('line', s.line); if (s.ship) p.set('ship', s.ship);
      if (s.embark_date) p.set('date_from', s.embark_date); if (s.embark_port) p.set('destination', s.embark_port);
      if (s.nights != null) p.set('duration', `${s.nights} nights`); if (s.price_from != null) p.set('price_from', String(s.price_from));
    } else if (summary) p.set('notes', `Cruise search: ${summary}`);
    return `/request-quote?${p.toString()}`;
  };

  return (
    <>
      <section style={{ background: 'var(--warm-white)', padding: '28px 32px 36px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <form onSubmit={submit} style={{ background: '#dfe5f5', borderRadius: 10, padding: 16 }}>
            <div className="cw-bar-row">
              <label className="cw-bar-field"><span className="cw-bar-label">Destination</span>
                <select value={dest} onChange={(e) => setDest(e.target.value)} className="cw-bar-input">
                  <option value="">Destinations</option>{options.destinations.map((x) => <option key={x} value={x}>{x}</option>)}
                </select></label>
              <label className="cw-bar-field"><span className="cw-bar-label">Departure Port</span>
                <input list="cw-ports" value={port} onChange={(e) => setPort(e.target.value)} placeholder="Departure Ports" className="cw-bar-input" autoComplete="off" />
                <datalist id="cw-ports">{options.ports.map((x) => <option key={x} value={x} />)}</datalist></label>
              <label className="cw-bar-field"><span className="cw-bar-label">Cruise Line</span>
                <select value={line} onChange={(e) => setLine(e.target.value)} className="cw-bar-input">
                  <option value="">Cruise Lines</option>{options.vendors.map((x) => <option key={x} value={x}>{x}</option>)}
                </select></label>
              <label className="cw-bar-field"><span className="cw-bar-label">Travel Date</span>
                <select value={date} onChange={(e) => setDate(e.target.value)} className="cw-bar-input">
                  <option value="">Any date</option>{months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select></label>
              <label className="cw-bar-field"><span className="cw-bar-label">Duration</span>
                <select value={dur} onChange={(e) => setDur(e.target.value)} className="cw-bar-input">
                  <option value="">Any length</option>{DURATIONS.map((d, i) => <option key={d.label} value={i}>{d.label}</option>)}
                </select></label>
              <button type="submit" disabled={state === 'loading'} className="cw-bar-btn">{state === 'loading' ? 'Searching…' : 'Search Cruises'}</button>
            </div>
          </form>
        </div>
      </section>

      {state === 'loading' && <section style={{ background: 'var(--cream)', padding: '56px 32px', textAlign: 'center', color: 'var(--text-secondary)' }}>Searching live sailings…</section>}

      {state === 'error' && (
        <section style={{ background: 'var(--cream)', padding: '48px 32px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto 20px', lineHeight: 1.7 }}>{msg}</p>
          <Link href={quoteHref()} className="btn-primary" style={{ textDecoration: 'none' }}>Talk to a Specialist</Link>
        </section>
      )}

      {state === 'empty' && (
        <section style={{ background: 'var(--cream)', padding: '56px 32px', textAlign: 'center' }}>
          <h2 className="font-display" style={{ fontSize: '1.8rem', fontWeight: 300, color: 'var(--navy)', marginBottom: 12 }}>No sailings match those filters</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto 24px', lineHeight: 1.7 }}>Try a wider date or length, or let an advisor search for you. Some of the best fits never appear in an automated search.</p>
          <Link href={quoteHref()} className="btn-primary" style={{ textDecoration: 'none' }}>Get a Free Cruise Quote</Link>
        </section>
      )}

      {state === 'results' && (
        <section style={{ background: 'var(--cream)', padding: '56px 32px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ marginBottom: 28 }}>
              <div className="overline" style={{ marginBottom: 8 }}>{sailings.length} sailing{sailings.length === 1 ? '' : 's'} · lowest price first</div>
              <div style={{ color: 'var(--slate)', fontSize: '0.85rem' }}>{summary}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 22 }}>
              {sailings.map((s) => (
                <div key={s.id} style={{ background: 'white', padding: '26px 24px', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 30px rgba(13,27,42,0.06)' }}>
                  <span style={{ fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)' }}>{s.line}</span>
                  <h3 className="font-display" style={{ fontSize: '1.3rem', fontWeight: 400, color: 'var(--navy)', margin: '4px 0 12px' }}>{s.ship}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                    {s.nights != null && <span className="cw-chip">⏱ {s.nights} night{s.nights === 1 ? '' : 's'}</span>}
                    {s.embark_date && <span className="cw-chip">📅 {fmt(s.embark_date)}</span>}
                    {s.embark_port && <span className="cw-chip">📍 {s.embark_port}</span>}
                  </div>
                  {s.ports.length > 0 && <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, flexGrow: 1, marginBottom: 14 }}>{s.ports.join(' · ')}</p>}
                  <div style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: 14 }}>{s.price_from != null ? `From $${Math.round(s.price_from).toLocaleString()} per person` : 'Pricing on request'}</div>
                  <Link href={quoteHref(s)} onClick={() => track('cruise_search_quote_click', { cruise: `${s.line} ${s.ship}`.trim() })} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>Get exact pricing from your advisor</Link>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--slate)', marginTop: 24 }}>Prices are per person, based on double occupancy, and can change. An advisor confirms exact pricing and availability.</p>
          </div>
        </section>
      )}

      <style>{`
        .cw-bar-row { display: flex; gap: 12px; align-items: stretch; }
        .cw-bar-label { font-size: 12px; color: #5b6275; letter-spacing: .02em; }
        .cw-bar-input { border: 0; outline: 0; background: transparent; font-size: 17px; padding: 4px 0 0; width: 100%; font-family: var(--font-body); color: #222; }
        .cw-bar-field { flex: 1; min-width: 0; background: #fff; border-radius: 6px; padding: 9px 14px 10px; display: flex; flex-direction: column; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
        .cw-bar-btn { background: linear-gradient(180deg,#5b7cf0,#3f62e0); color: #fff; border: 0; border-radius: 6px; padding: 0 30px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; font-size: 15px; cursor: pointer; box-shadow: 0 4px 12px rgba(63,98,224,.35); }
        .cw-bar-btn:disabled { opacity: .7; cursor: not-allowed; }
        .cw-chip { padding: 4px 10px; font-size: 0.72rem; background: var(--cream); color: var(--navy); border: 1px solid rgba(13,27,42,0.1); }
        @media (max-width: 1000px) { .cw-bar-row { flex-wrap: wrap; } .cw-bar-field { flex: 1 1 45%; } .cw-bar-btn { flex: 1 1 100%; } }
        @media (max-width: 640px) { .cw-bar-row { flex-direction: column; } .cw-bar-field { flex: none; } .cw-bar-btn { padding: 14px; } }
      `}</style>
    </>
  );
}
