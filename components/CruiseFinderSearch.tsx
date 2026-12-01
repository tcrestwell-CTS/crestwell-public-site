'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import options from '@/lib/cruise-search-options.json';

// ── Types ──────────────────────────────────────────────────────────────────
// Mirrors the shape returned by app/api/triton/route.ts (score already
// stripped server-side, so it isn't part of this type).

type TritonResult = {
  id: string;
  rank: number;
  line: string;
  ship: string;
  embark_date: string;
  embark_port: string;
  nights: number;
  price_from: number | null;
  why_it_fits: string;
  caveats: string | null;
  client_blurb?: string;
};

type TritonApiResponse = {
  agent?: string;
  query?: string;
  criteria?: Record<string, unknown>;
  results: TritonResult[];
  meta?: Record<string, unknown>;
};

type SearchState = 'idle' | 'loading' | 'results' | 'empty' | 'error' | 'rate_limited';

const EXAMPLE_QUERIES = [
  'Adults-only Caribbean cruise for our anniversary in March, balcony cabin',
  '7-night Alaska cruise this summer for a family of 4, need a kids club',
  'Short 3–4 night Bahamas getaway from Florida in the next two months',
];

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function ctaHref(query: string, searchedAt: string, r?: TritonResult): string {
  const params = new URLSearchParams();
  params.set('trip_type', 'Cruise Vacation');
  params.set('triton_query', query);
  params.set('searched_at', searchedAt);
  if (r) {
    if (r.line) params.set('line', r.line);
    if (r.ship) params.set('ship', r.ship);
    if (r.embark_date) params.set('date_from', r.embark_date);
    if (r.embark_port) params.set('destination', r.embark_port);
    if (r.nights != null) params.set('duration', `${r.nights} night${r.nights === 1 ? '' : 's'}`);
    if (r.price_from != null) params.set('price_from', String(r.price_from));
  }
  return `/request-quote?${params.toString()}`;
}


const SEARCH_STAGES = [
  { at: 0, label: 'Understanding your request' },
  { at: 4, label: 'Searching sailings across cruise lines' },
  { at: 12, label: 'Comparing itineraries and prices' },
  { at: 20, label: 'Choosing your best matches' },
];

function SearchProgress() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 200);
    return () => clearInterval(id);
  }, []);

  // Eases toward 95% (never reaches 100 until results arrive); ~63% at 20s
  const pct = Math.min(95, 95 * (1 - Math.exp(-elapsed / 20)));
  let active = 0;
  SEARCH_STAGES.forEach((st, i) => { if (elapsed >= st.at) active = i; });

  return (
    <div role="status" aria-live="polite" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'left' }}>
      <div style={{ position: 'relative', height: 44, marginBottom: 4 }}>
        <div className="cw-ship" style={{ left: `${pct}%` }} aria-hidden="true">🚢</div>
        <div className="cw-waves" aria-hidden="true" />
      </div>
      <div className="cw-track" aria-hidden="true">
        <div className="cw-fill" style={{ width: `${pct}%` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--slate)' }}>
        <span>Setting sail</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <ul style={{ listStyle: 'none', margin: '28px 0 0', padding: 0 }}>
        {SEARCH_STAGES.map((st, i) => {
          const done = i < active;
          const current = i === active;
          return (
            <li key={st.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 0', fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: done || current ? 'var(--navy)' : 'var(--slate-light)', fontWeight: current ? 500 : 400, transition: 'color 0.3s' }}>
              <span className={current ? 'cw-dot cw-dot-active' : 'cw-dot'} style={{ background: done ? 'var(--gold)' : current ? 'var(--gold-light)' : 'transparent', borderColor: done || current ? 'var(--gold)' : '#d1d9e0' }}>
                {done ? '✓' : ''}
              </span>
              {st.label}{current ? '…' : ''}
            </li>
          );
        })}
      </ul>
      <p style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--slate)', lineHeight: 1.6 }}>
        Checking Royal Caribbean, Carnival, NCL, Disney, MSC and more. This usually takes about 20–30 seconds.
      </p>
    </div>
  );
}

// Click tracking for the "get a quote" CTAs. Deliberately NOT generate_lead:
// a click is not a lead (the quote form fires generate_lead on a real submit,
// with lead_source "triton"), so counting both would double-count.
function trackQuoteClick(location: 'result_card' | 'none_fit' | 'no_matches' | 'error', cruise?: string): void {
  if (typeof window === 'undefined') return;
  const payload: Record<string, unknown> = {
    event: 'cruise_finder_quote_click',
    cta_location: location,
    cruise: cruise || undefined,
  };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'cruise_finder_quote_click', {
      event_category: 'engagement',
      cta_location: location,
      cruise: cruise || undefined,
    });
  }
}

export default function CruiseFinderSearch({ variant = 'hero' }: { variant?: 'hero' | 'bar' }) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<SearchState>('idle');
  const [results, setResults] = useState<TritonResult[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchedAt, setSearchedAt] = useState('');
  const [lastQuery, setLastQuery] = useState('');

  // Dropdown fields (bar variant) are turned into a plain-language request for Triton.
  const [fDest, setFDest] = useState('');
  const [fPort, setFPort] = useState('');
  const [fLine, setFLine] = useState('');
  const [fDate, setFDate] = useState('');
  const [fDur, setFDur] = useState('');
  const monthOptions = (() => {
    const out: string[] = [];
    const d = new Date(); d.setDate(1);
    for (let i = 0; i < 24; i++) { out.push(d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })); d.setMonth(d.getMonth() + 1); }
    return out;
  })();

  function composeQuery(): string {
    const parts = [
      fDest ? `${fDest} cruise` : 'Cruise',
      fPort ? `departing from ${fPort}` : '',
      fLine ? `on ${fLine}` : '',
      fDate ? `sailing in ${fDate}` : '',
      fDur ? `${fDur} nights` : '',
    ].filter(Boolean);
    return parts.join(', ').replace('Cruise,', 'Cruise');
  }

  async function handleBarSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fDest && !fPort && !fLine && !fDate && !fDur) {
      setState('error');
      setErrorMessage('Choose at least one option: a destination, departure port, cruise line, date or length.');
      return;
    }
    const q = composeQuery();
    setQuery(q);
    await handleSubmit(e, q.length < 10 ? `${q} cruise options` : q);
  }

  async function handleSubmit(e: React.FormEvent, override?: string) {
    e.preventDefault();
    const q = (override ?? query).trim();
    if (q.length < 10) {
      setState('error');
      setErrorMessage('Tell us a little more — at least a few words about who’s going and when.');
      return;
    }

    setState('loading');
    setErrorMessage('');
    const now = new Date().toISOString();

    try {
      const res = await fetch('/api/triton', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setState('rate_limited');
        setErrorMessage(data.error || "You've reached the search limit for now — please try again in a bit.");
        return;
      }

      if (!res.ok) {
        setState('error');
        setErrorMessage('Something went wrong on our end. Please try again, or request a quote directly.');
        return;
      }

      const payload = data as TritonApiResponse;
      const finalResults = Array.isArray(payload.results) ? payload.results : [];
      setResults(finalResults);
      setSearchedAt(now);
      setLastQuery(q);
      setState(finalResults.length > 0 ? 'results' : 'empty');
    } catch {
      setState('error');
      setErrorMessage('Something went wrong on our end. Please try again, or request a quote directly.');
    }
  }

  return (
    <>
      {/* ── COMPACT BAR (used on /cruises; same look as the previous search widget) ── */}
      {variant === 'bar' && (
        <section style={{ background: 'var(--warm-white)', padding: '28px 32px 36px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <form onSubmit={handleBarSubmit} style={{ background: '#dfe5f5', borderRadius: 10, padding: 16 }}>
              <div className="cw-bar-row">
                <label className="cw-bar-field">
                  <span className="cw-bar-label">Destination</span>
                  <select value={fDest} onChange={e => setFDest(e.target.value)} className="cw-bar-input">
                    <option value="">Destinations</option>
                    {options.destinations.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label className="cw-bar-field">
                  <span className="cw-bar-label">Departure Port</span>
                  <input list="cw-ports" value={fPort} onChange={e => setFPort(e.target.value)} placeholder="Departure Ports" className="cw-bar-input" autoComplete="off" />
                  <datalist id="cw-ports">{options.ports.map(x => <option key={x} value={x} />)}</datalist>
                </label>
                <label className="cw-bar-field">
                  <span className="cw-bar-label">Cruise Line</span>
                  <select value={fLine} onChange={e => setFLine(e.target.value)} className="cw-bar-input">
                    <option value="">Cruise Lines</option>
                    {options.vendors.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label className="cw-bar-field">
                  <span className="cw-bar-label">Travel Date</span>
                  <select value={fDate} onChange={e => setFDate(e.target.value)} className="cw-bar-input">
                    <option value="">Any date</option>
                    {monthOptions.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label className="cw-bar-field">
                  <span className="cw-bar-label">Duration</span>
                  <select value={fDur} onChange={e => setFDur(e.target.value)} className="cw-bar-input">
                    <option value="">Any length</option>
                    <option value="2 to 4">0 - 4 Nights</option>
                    <option value="5 to 7">5 - 7 Nights</option>
                    <option value="8 to 11">8 - 11 Nights</option>
                    <option value="12 or more">12+ Nights</option>
                  </select>
                </label>
                <button type="submit" disabled={state === 'loading'} className="cw-bar-btn">
                  {state === 'loading' ? 'Searching…' : 'Search Cruises'}
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* ── HERO / SEARCH ── */}
      {variant === 'hero' && (
      <section style={{
        position: 'relative', minHeight: '60vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--navy)', overflow: 'hidden', padding: '80px 24px',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1548574505-5e239809ee19?w=1800&q=80)',
          backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.25,
        }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(13,27,42,0.3) 0%, rgba(13,27,42,0.8) 100%)' }} />
        <div style={{ position: 'relative', textAlign: 'center', maxWidth: 720, zIndex: 1, width: '100%' }}>
          <div className="overline" style={{ marginBottom: 18 }}>Cruise Finder</div>
          <h1 className="font-display" style={{
            fontSize: 'clamp(2.2rem, 5.5vw, 3.6rem)', fontWeight: 300,
            color: 'white', lineHeight: 1.15, marginBottom: 20,
          }}>
            Three hand-picked cruises.<br />
            <em style={{ color: 'var(--gold-light)' }}>One quick question.</em>
          </h1>
          <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.75, marginBottom: 40, maxWidth: 560, margin: '0 auto 40px' }}>
            Tell us who&apos;s going and when — your advisor&apos;s shortlist, free, in about a minute.
          </p>

          <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
            <textarea
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Kid and teen friendly cruises leaving Florida the week of Christmas…"
              rows={3}
              maxLength={500}
              style={{
                width: '100%', padding: '18px 20px', fontSize: '1rem',
                fontFamily: 'var(--font-body)', color: 'var(--navy)',
                background: 'white', border: '2px solid transparent',
                outline: 'none', resize: 'vertical', minHeight: 84,
                boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = 'transparent'; }}
            />

            {/* Example chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
              {EXAMPLE_QUERIES.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuery(ex)}
                  style={{
                    padding: '7px 14px', fontSize: '0.72rem',
                    fontFamily: 'var(--font-body)', letterSpacing: '0.02em',
                    color: 'rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(201,168,76,0.35)', cursor: 'pointer',
                    transition: 'all 0.2s', textAlign: 'left',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.15)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; }}
                >
                  {ex}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={state === 'loading'}
                style={{ minWidth: 220, opacity: state === 'loading' ? 0.7 : 1, cursor: state === 'loading' ? 'not-allowed' : 'pointer' }}
              >
                {state === 'loading' ? 'Searching…' : 'Find My Cruises'}
              </button>
            </div>
          </form>
        </div>
      </section>
      )}

      {/* ── LOADING ── */}
      {state === 'loading' && (
        <section style={{ background: 'var(--cream)', padding: '80px 32px', textAlign: 'center' }}>
          <SearchProgress />
        </section>
      )}

      {/* ── ERROR / RATE LIMITED ── */}
      {(state === 'error' || state === 'rate_limited') && (
        <section style={{ background: 'var(--cream)', padding: '64px 32px', textAlign: 'center' }}>
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 24 }}>
              {errorMessage || 'Something went wrong. Please try again.'}
            </p>
            <Link href={ctaHref(query.trim() || 'General cruise inquiry', new Date().toISOString())} onClick={() => trackQuoteClick('error')} className="btn-primary" style={{ textDecoration: 'none' }}>
              Get exact pricing from your advisor
            </Link>
          </div>
        </section>
      )}

      {/* ── EMPTY RESULTS ── */}
      {state === 'empty' && (
        <section style={{ background: 'var(--cream)', padding: '80px 32px', textAlign: 'center' }}>
          <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <div className="overline" style={{ marginBottom: 16 }}>No Exact Matches</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 300, color: 'var(--navy)', marginBottom: 16 }}>
              We didn&apos;t find a clean match — but that doesn&apos;t mean one doesn&apos;t exist.
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 32 }}>
              Sailings shift constantly and some of the best fits never show up in an automated search. Tell your advisor what you told us here, and a real person will dig deeper.
            </p>
            <Link href={ctaHref(lastQuery, searchedAt)} onClick={() => trackQuoteClick('no_matches')} className="btn-primary" style={{ textDecoration: 'none' }}>
              Get exact pricing from your advisor
            </Link>
          </div>
        </section>
      )}

      {/* ── RESULTS ── */}
      {state === 'results' && (
        <section style={{ background: 'var(--cream)', padding: '80px 32px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <div className="overline" style={{ marginBottom: 12 }}>Your Advisor&apos;s Shortlist</div>
              <h2 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', fontWeight: 300, color: 'var(--navy)' }}>
                {results.length} Cruise{results.length === 1 ? '' : 's'} Worth a Look
              </h2>
            </div>

            <div className="cw-finder-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
              {results.map((r) => (
                <div key={r.id} style={{ background: 'white', padding: '32px 28px', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 30px rgba(13,27,42,0.06)' }}>
                  <div style={{ marginBottom: 4 }}>
                    <span style={{ fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                      {r.line}
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 400, color: 'var(--navy)', marginBottom: 14 }}>
                    {r.ship}
                  </h3>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                    {r.embark_port && (
                      <span style={{ padding: '4px 10px', fontSize: '0.72rem', background: 'var(--cream)', color: 'var(--navy)', border: '1px solid rgba(13,27,42,0.1)' }}>
                        📍 {r.embark_port}
                      </span>
                    )}
                    {r.embark_date && (
                      <span style={{ padding: '4px 10px', fontSize: '0.72rem', background: 'var(--cream)', color: 'var(--navy)', border: '1px solid rgba(13,27,42,0.1)' }}>
                        📅 {formatDate(r.embark_date)}
                      </span>
                    )}
                    {r.nights != null && (
                      <span style={{ padding: '4px 10px', fontSize: '0.72rem', background: 'var(--cream)', color: 'var(--navy)', border: '1px solid rgba(13,27,42,0.1)' }}>
                        ⏱ {r.nights} night{r.nights === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--navy)', marginBottom: 16, fontFamily: 'var(--font-body)' }}>
                    {r.price_from != null ? `From $${r.price_from.toLocaleString()} per person` : 'Pricing on request'}
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: r.caveats ? 14 : 24, flexGrow: 1 }}>
                    {r.why_it_fits}
                  </p>

                  {r.caveats && (
                    <div style={{ background: 'var(--cream)', borderLeft: '3px solid var(--gold)', padding: '10px 14px', marginBottom: 24, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      <strong style={{ color: 'var(--navy)' }}>Good to know:</strong> {r.caveats}
                    </div>
                  )}

                  <Link href={ctaHref(lastQuery, searchedAt, r)} onClick={() => trackQuoteClick('result_card', `${r.line} ${r.ship}`.trim())} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>
                    Get exact pricing from your advisor
                  </Link>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link
                href={ctaHref(lastQuery, searchedAt)}
                onClick={() => trackQuoteClick('none_fit')}
                style={{
                  fontSize: '0.8rem', color: 'var(--navy)', textDecoration: 'none',
                  borderBottom: '1px solid var(--gold)', paddingBottom: 2,
                  fontFamily: 'var(--font-body)',
                }}
              >
                None of these fit? Tell us more and we'll dig deeper →
              </Link>
            </div>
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
        .cw-bar-chip { font-size: 12px; color: #3a4a86; background: rgba(255,255,255,.6); border: 1px solid rgba(63,98,224,.25); border-radius: 99px; padding: 6px 12px; cursor: pointer; text-align: left; }
        .cw-bar-chip:hover { background: #fff; }
        @media (max-width: 1000px) { .cw-bar-row { flex-wrap: wrap; } .cw-bar-field { flex: 1 1 45%; } .cw-bar-btn { flex: 1 1 100%; } }
        @media (max-width: 640px) { .cw-bar-row { flex-direction: column; } .cw-bar-field { flex: none; } .cw-bar-btn { padding: 14px; } }
        .cw-track { height: 6px; background: rgba(13,27,42,0.1); border-radius: 3px; overflow: hidden; }
        .cw-fill {
          height: 100%; border-radius: 3px; transition: width 0.4s linear;
          background: linear-gradient(90deg, var(--gold), var(--gold-light), var(--gold));
          background-size: 200% 100%; animation: cwShimmer 2s linear infinite;
        }
        .cw-ship {
          position: absolute; bottom: 6px; font-size: 1.7rem; line-height: 1;
          transform: translateX(-50%); transition: left 0.4s linear;
          animation: cwBob 2.4s ease-in-out infinite;
        }
        .cw-waves {
          position: absolute; left: 0; right: 0; bottom: 0; height: 6px;
          background: radial-gradient(circle at 6px 0, transparent 5px, rgba(201,168,76,0.35) 5.5px, rgba(201,168,76,0.35) 7px, transparent 7.5px) 0 0 / 12px 6px repeat-x;
          animation: cwWave 1.6s linear infinite; opacity: 0.8;
        }
        .cw-dot {
          width: 18px; height: 18px; border-radius: 50%; border: 2px solid; flex-shrink: 0;
          display: inline-flex; align-items: center; justify-content: center;
          font-size: 0.65rem; color: var(--navy); font-weight: 700;
        }
        .cw-dot-active { animation: cwPulse 1.4s ease-in-out infinite; }
        @keyframes cwShimmer { to { background-position: -200% 0; } }
        @keyframes cwBob { 0%,100% { margin-bottom: 0; rotate: -2deg; } 50% { margin-bottom: 3px; rotate: 2deg; } }
        @keyframes cwWave { to { background-position: 12px 0; } }
        @keyframes cwPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(201,168,76,0.5); } 50% { box-shadow: 0 0 0 6px rgba(201,168,76,0); } }
        @media (prefers-reduced-motion: reduce) {
          .cw-fill, .cw-ship, .cw-waves, .cw-dot-active { animation: none; }
        }

        @media (max-width: 640px) {
          .cw-finder-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}
