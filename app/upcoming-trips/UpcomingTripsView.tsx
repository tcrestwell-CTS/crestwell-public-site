'use client';
import { useEffect, useMemo, useState } from 'react';
import { ga } from '@/lib/ga';
import Link from 'next/link';
import type { GroupTripSummary } from '@/lib/group-trips';
import { money, fmtDate, nights } from '@/lib/group-format';
import { finalPaymentDate } from '@/lib/payment-schedule';
import { testimonials } from '@/lib/testimonials';

// Set to false to hide per-person prices/deposits on the catalog cards (they remain on the trip pages).
const SHOW_CARD_PRICING = true;

const AVAIL: Record<string, { label: string; color: string } | undefined> = {
  available: { label: 'Spots available', color: '#2f7d57' },
  limited: { label: 'Limited availability', color: '#b7791f' },
  sold_out: { label: 'Sold out', color: '#a33a3a' },
};

const WHY = [
  { t: 'Hosted, not just booked', d: 'Every Crestwell group trip has a dedicated host who handles the details, so you can simply enjoy the journey.' },
  { t: 'Flexible payments', d: 'Reserve with a deposit and pay the balance on a schedule, with the final payment due before departure.' },
  { t: 'Trusted travel experts', d: 'ASTA member and CLIA-certified advisors who plan trips for travelers across Georgia, Tennessee, Alabama and Florida.' },
  { t: 'People who share your passion', d: 'Travel with a community of like-minded guests, from first toast to final farewell.' },
];
const STEPS = [
  { t: 'Choose your trip', d: 'Browse upcoming departures and open the one that speaks to you.' },
  { t: 'Review the details', d: 'See the itinerary, what is included, accommodations and the payment schedule.' },
  { t: 'Reserve with a deposit', d: 'Secure your spot online in a few minutes.' },
  { t: 'Pay on schedule', d: 'Complete your balance on the payment schedule shown on the trip page.' },
];

export default function UpcomingTripsView({ trips }: { trips: GroupTripSummary[] }) {
  const [coll, setColl] = useState('');
  const [year, setYear] = useState('');

  const collections = useMemo(() => Array.from(new Set(trips.map((t) => t.collection).filter(Boolean) as string[])).sort(), [trips]);
  const years = useMemo(() => Array.from(new Set(trips.map((t) => t.depart_date?.slice(0, 4)).filter(Boolean) as string[])).sort(), [trips]);
  const shown = trips.filter((t) => (!coll || t.collection === coll) && (!year || t.depart_date?.startsWith(year)));

  const listName = coll || year ? `Upcoming Group Trips: ${[coll, year].filter(Boolean).join(' ')}` : 'Upcoming Group Trips';
  useEffect(() => {
    if (shown.length === 0) return;
    ga('view_item_list', {
      item_list_name: listName,
      items: shown.map((t, i) => ({ item_id: t.slug, item_name: t.name, item_category: 'group_trip', item_category2: t.collection || undefined, index: i, price: t.from_price ?? undefined })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listName, shown.length]);

  const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" className="ut-chip" aria-pressed={active} onClick={onClick}>{children}</button>
  );

  return (
    <main className="ut">
      <style>{`
        .ut{--navy:#10283B;--gold:#D9BA80;--ivory:#FAF7F0;--slate:#526472;--white:#fff;background:var(--ivory);color:var(--slate);font-family:var(--ut-sans),system-ui,sans-serif}
        .ut h1,.ut h2,.ut h3{font-family:var(--ut-serif),Georgia,serif;color:var(--navy);font-weight:500;letter-spacing:-.01em}
        .ut .eyebrow{font-size:.74rem;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);font-weight:600}
        .ut-wrap{max-width:1200px;margin:0 auto;padding:0 clamp(18px,4vw,32px)}
        .ut-sec{padding:clamp(56px,8vw,104px) 0}
        .ut-hero{position:relative;min-height:clamp(560px,86vh,820px);display:flex;align-items:center;background:#10283B url('/images/upcoming-trips-hero.jpg') center 38%/cover no-repeat;color:#fff}
        .ut-hero:before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,40,59,.72) 0%,rgba(16,40,59,.42) 38%,rgba(16,40,59,.82) 100%)}
        .ut-hero .in{position:relative;padding:130px 0 90px;max-width:760px}
        .ut-hero h1{color:#fff;font-size:clamp(2.4rem,6vw,4.4rem);line-height:1.06;margin:16px 0 20px}
        .ut-hero p{font-size:clamp(1rem,1.6vw,1.2rem);line-height:1.7;color:rgba(255,255,255,.92);max-width:600px;margin:0}
        .ut-btns{display:flex;flex-wrap:wrap;gap:14px;margin-top:34px}
        .ut-btn{display:inline-block;padding:15px 30px;font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;font-weight:600;text-decoration:none;transition:background .2s,color .2s,border-color .2s}
        .ut-btn.pri{background:var(--gold);color:var(--navy)}.ut-btn.pri:hover{background:#e6cd9c}
        .ut-btn.sec{border:1px solid rgba(255,255,255,.7);color:#fff}.ut-btn.sec:hover{background:rgba(255,255,255,.12)}
        .ut-btn.dark{background:var(--navy);color:#fff}.ut-btn.dark:hover{background:#17384f}
        .ut-btn.out{border:1px solid var(--navy);color:var(--navy)}.ut-btn.out:hover{background:var(--navy);color:#fff}
        .ut-trust{background:#fff;border-bottom:1px solid rgba(16,40,59,.08)}
        .ut-trust .row{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:26px 0}
        .ut-trust b{display:block;color:var(--navy);font-size:.95rem;margin-bottom:2px}.ut-trust span{font-size:.85rem}
        .ut-trust .it{display:flex;gap:14px;align-items:flex-start}.ut-trust .dot{color:var(--gold);font-size:1.1rem;line-height:1.3}
        .ut-head{text-align:center;max-width:640px;margin:0 auto 36px}
        .ut-head h2{font-size:clamp(1.9rem,3.6vw,2.8rem);margin:12px 0 0}
        .ut-filters{display:flex;flex-direction:column;gap:14px;align-items:center;margin-bottom:40px}
        .ut-filter-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center}
        .ut-filter-row .lbl{font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--slate);margin-right:4px}
        .ut-chip{background:#fff;border:1px solid rgba(16,40,59,.18);color:var(--navy);padding:9px 18px;font:inherit;font-size:.85rem;cursor:pointer;border-radius:999px;transition:all .2s}
        .ut-chip:hover{border-color:var(--gold)}.ut-chip[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
        .ut-chip:focus-visible,.ut-btn:focus-visible,.ut-card:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
        .ut-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
        .ut-card{background:#fff;display:flex;flex-direction:column;text-decoration:none;color:inherit;box-shadow:0 1px 2px rgba(16,40,59,.06),0 8px 24px rgba(16,40,59,.06);transition:transform .3s,box-shadow .3s}
        .ut-card:hover{transform:translateY(-4px);box-shadow:0 2px 4px rgba(16,40,59,.06),0 16px 36px rgba(16,40,59,.12)}
        .ut-card .img{aspect-ratio:4/3;overflow:hidden;background:#dfe5ea}.ut-card img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.ut-card:hover img{transform:scale(1.04)}
        .ut-card .body{padding:24px 24px 26px;display:flex;flex-direction:column;flex-grow:1}
        .ut-card h3{font-size:1.35rem;line-height:1.25;margin:8px 0 8px}
        .ut-card .meta{font-size:.9rem;margin-bottom:14px}
        .ut-card .price{display:flex;gap:22px;padding:14px 0;border-top:1px solid rgba(16,40,59,.1);margin-bottom:12px}
        .ut-card .price small{display:block;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:var(--slate)}
        .ut-card .price strong{font-size:1.15rem;color:var(--navy);font-weight:600}
        .ut-card .plan{font-size:.82rem;margin-bottom:12px}
        .ut-card .avail{font-size:.8rem;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:18px}
        .ut-card .avail i{width:8px;height:8px;border-radius:50%;display:inline-block}
        .ut-card .cta{margin-top:auto;text-align:center;border:1px solid var(--navy);color:var(--navy);padding:13px;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;font-weight:600;transition:all .2s}
        .ut-card:hover .cta{background:var(--navy);color:#fff}
        .ut-why{background:#fff}.ut-why .g{display:grid;grid-template-columns:repeat(4,1fr);gap:36px}
        .ut-why .n{color:var(--gold);font-family:var(--ut-serif),serif;font-size:1.6rem;display:block;margin-bottom:10px}
        .ut-why h3{font-size:1.15rem;margin:0 0 8px}.ut-why p{margin:0;font-size:.92rem;line-height:1.7}
        .ut-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:30px;counter-reset:s}
        .ut-steps .s{border-top:2px solid var(--gold);padding-top:18px}
        .ut-steps .s span{font-family:var(--ut-serif),serif;color:var(--gold);font-size:1.3rem}
        .ut-steps h3{font-size:1.1rem;margin:8px 0 6px}.ut-steps p{margin:0;font-size:.9rem;line-height:1.7}
        .ut-tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
        .ut-t{background:#fff;padding:30px;border-top:2px solid var(--gold)}
        .ut-t p{font-family:var(--ut-serif),serif;font-style:italic;color:var(--navy);line-height:1.7;font-size:1rem;margin:0 0 18px}
        .ut-t b{color:var(--navy);font-size:.85rem}
        .ut-final{text-align:center}.ut-final h2{font-size:clamp(1.9rem,4vw,3rem);margin:12px 0 28px}
        @media(max-width:1023px){.ut-grid{grid-template-columns:repeat(2,1fr)}.ut-why .g,.ut-steps{grid-template-columns:repeat(2,1fr)}.ut-tgrid{grid-template-columns:1fr 1fr}}
        @media(max-width:639px){.ut-grid,.ut-tgrid,.ut-why .g,.ut-steps{grid-template-columns:1fr}.ut-trust .row{grid-template-columns:1fr;gap:16px}.ut-hero .in{padding:110px 0 64px}.ut-btn{width:100%;text-align:center}}
        @media(prefers-reduced-motion:reduce){.ut-card,.ut-card img{transition:none}.ut-card:hover{transform:none}.ut-card:hover img{transform:none}}
      `}</style>

      <section className="ut-hero" aria-label="Upcoming group trips">
        <div className="ut-wrap"><div className="in">
          <div className="eyebrow">The Crestwell Signature Experience</div>
          <h1>Extraordinary Journeys. Unforgettable Connections.</h1>
          <p>Discover curated group vacations, breathtaking destinations and incredible experiences with people who share your passion for travel.</p>
          <div className="ut-btns">
            <a href="#trips" className="ut-btn pri">Explore Upcoming Trips</a>
            <Link href="/travel-club" className="ut-btn sec">Join Our Travel Club</Link>
          </div>
        </div></div>
      </section>

      <section className="ut-trust" aria-label="Why book with Crestwell">
        <div className="ut-wrap"><div className="row">
          <div className="it"><span className="dot">✦</span><div><b>Hosted experiences</b><span>Led by a dedicated Crestwell host</span></div></div>
          <div className="it"><span className="dot">✦</span><div><b>Flexible payments</b><span>Reserve with a deposit, pay on a schedule</span></div></div>
          <div className="it"><span className="dot">✦</span><div><b>Trusted travel experts</b><span>ASTA member · CLIA-certified advisors</span></div></div>
        </div></div>
      </section>

      <section className="ut-sec" id="trips" style={{ scrollMarginTop: 72 }}>
        <div className="ut-wrap">
          <div className="ut-head"><div className="eyebrow">Upcoming Departures</div><h2>Choose Your Next Journey</h2></div>

          {(collections.length > 1 || years.length > 1) && (
            <div className="ut-filters">
              {collections.length > 1 && (
                <div className="ut-filter-row" role="group" aria-label="Filter by collection">
                  <span className="lbl">Collection</span>
                  <Chip active={!coll} onClick={() => setColl('')}>All</Chip>
                  {collections.map((c) => <Chip key={c} active={coll === c} onClick={() => setColl(c)}>{c}</Chip>)}
                </div>
              )}
              {years.length > 1 && (
                <div className="ut-filter-row" role="group" aria-label="Filter by departure year">
                  <span className="lbl">Departing</span>
                  <Chip active={!year} onClick={() => setYear('')}>Any year</Chip>
                  {years.map((y) => <Chip key={y} active={year === y} onClick={() => setYear(y)}>{y}</Chip>)}
                </div>
              )}
            </div>
          )}

          {trips.length === 0 ? (
            <p style={{ textAlign: 'center' }}>New group trips are being added. <Link href="/plan" style={{ color: 'var(--navy)', fontWeight: 600 }}>Tell us where you want to go</Link>.</p>
          ) : shown.length === 0 ? (
            <p style={{ textAlign: 'center' }}>No trips match those filters. <button type="button" className="ut-chip" onClick={() => { setColl(''); setYear(''); }}>Show all trips</button></p>
          ) : (
            <div className="ut-grid" aria-live="polite">
              {shown.map((t) => {
                const a = AVAIL[t.availability];
                const n = nights(t.depart_date, t.return_date);
                const from = money(t.from_price, t.currency);
                const dep = money(t.deposit_per_person, t.currency);
                const finalDue = t.depart_date ? fmtDate(finalPaymentDate(t.depart_date)) : null;
                return (
                  <Link key={t.slug} href={`/upcoming-trips/${t.slug}`} className="ut-card" aria-label={`${t.name} — view trip details`}
                    onClick={() => ga('select_item', { item_list_name: listName, trip_id: t.slug, trip_name: t.name, trip_collection: t.collection || undefined, departure_date: t.depart_date || undefined, items: [{ item_id: t.slug, item_name: t.name, item_category: 'group_trip', item_category2: t.collection || undefined, price: t.from_price ?? undefined }] })}>
                    <div className="img">{t.cover_image_url && <img src={t.cover_image_url} alt="" loading="lazy" />}</div>
                    <div className="body">
                      {t.collection && <div className="eyebrow">{t.collection}</div>}
                      <h3>{t.name}</h3>
                      <div className="meta">{[fmtDate(t.depart_date, { month: 'long', day: 'numeric', year: 'numeric' }), n ? `${n} nights` : null].filter(Boolean).join(' · ')}</div>
                      {SHOW_CARD_PRICING && (from || dep) && (
                        <div className="price">
                          {from && <div><small>From</small><strong>{from}</strong> <small style={{ display: 'inline' }}>pp</small></div>}
                          {dep && <div><small>Reserve with</small><strong>{dep}</strong></div>}
                        </div>
                      )}
                      {dep && finalDue && <div className="plan">Payment plan available · final balance due {finalDue}</div>}
                      {a && <div className="avail" style={{ color: a.color }}><i style={{ background: a.color }} />{a.label}</div>}
                      <span className="cta">View Trip Details</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="ut-sec ut-why">
        <div className="ut-wrap">
          <div className="ut-head"><div className="eyebrow">The Crestwell Difference</div><h2>Why Travel With Crestwell?</h2></div>
          <div className="g">
            {WHY.map((w, i) => (<div key={w.t}><span className="n">0{i + 1}</span><h3>{w.t}</h3><p>{w.d}</p></div>))}
          </div>
        </div>
      </section>

      <section className="ut-sec">
        <div className="ut-wrap">
          <div className="ut-head"><div className="eyebrow">Simple &amp; Secure</div><h2>How to Reserve Your Trip</h2></div>
          <div className="ut-steps">
            {STEPS.map((s, i) => (<div className="s" key={s.t}><span>0{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></div>))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="ut-sec" style={{ paddingTop: 0 }}>
          <div className="ut-wrap">
            <div className="ut-head"><div className="eyebrow">Traveler Stories</div><h2>What Our Travelers Say</h2></div>
            <div className="ut-tgrid">
              {testimonials.slice(0, 3).map((t, i) => (
                <figure key={i} className="ut-t" style={{ margin: 0 }}>
                  <p>“{t.quote.length > 260 ? t.quote.slice(0, 257).replace(/\s+\S*$/, '') + '…' : t.quote}”</p>
                  <figcaption><b>{t.name}</b></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="ut-sec ut-final">
        <div className="ut-wrap">
          <div className="eyebrow">Your Next Chapter</div>
          <h2>Your Next Journey Is Waiting</h2>
          <div className="ut-btns" style={{ justifyContent: 'center', marginTop: 0 }}>
            <a href="#trips" className="ut-btn dark">Explore Upcoming Trips</a>
            <Link href="/trips" className="ut-btn out">View Featured Trips</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
