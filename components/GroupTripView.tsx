import type { GroupTrip } from '@/lib/group-trips';
import { money, fmtDate, nights } from '@/lib/group-trips';
import ReserveLink from './ReserveLink';
import TripViewTracker from './TripViewTracker';
import PaymentPlan from './PaymentPlan';
import { finalPaymentDate } from '@/lib/payment-schedule';
import { looksLikeHtml, sanitizeRichText } from '@/lib/rich-text';

const navy = 'var(--navy)', gold = 'var(--gold)';

function Section({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="gt-acc" style={{ borderTop: '1px solid rgba(13,27,42,.12)' }}>
      <summary style={{ cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', fontWeight: 600, fontSize: 16, color: navy }}>
        {title}<span aria-hidden style={{ color: gold, fontSize: 20 }}>+</span>
      </summary>
      <div style={{ padding: '0 0 22px', color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7 }}>{children}</div>
    </details>
  );
}

export default function GroupTripView({ t }: { t: GroupTrip }) {
  const n = nights(t.depart_date, t.return_date);
  const finalDue = t.final_payment_due || (t.depart_date ? finalPaymentDate(t.depart_date) : null);
  const dep = money(t.deposit_per_person, t.currency);
  const from = money(t.from_price, t.currency);
  const soldOut = t.availability === 'sold_out';
  const ports = Array.isArray(t.ports_of_call) ? t.ports_of_call.join(' · ') : t.ports_of_call;
  const itinerary = (t.itinerary ?? []).filter((d) => d.title || d.description);
  const hasPolicy = !!t.terms;
  const btn: React.CSSProperties = { display: 'block', textAlign: 'center', padding: '15px 20px', borderRadius: 10, fontWeight: 700, textDecoration: 'none', fontSize: 16 };
  const reserveLabel = soldOut ? 'Sold out — ask about the waitlist' : 'Reserve My Spot';
  // Short plain-text excerpt of the description for the hero overlay (full text stays below).
  const plain = (t.description || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const blurb = plain.length > 240 ? plain.slice(0, 237).replace(/\s+\S*$/, '') + '…' : plain;
  const reserveHref = soldOut ? `/contact?trip=${encodeURIComponent(t.name)}` : t.booking_url;

  return (
    <article style={{ background: 'var(--cream)', paddingBottom: 96 }}>
      <TripViewTracker slug={t.slug} name={t.name} collection={t.collection} departDate={t.depart_date} price={t.from_price} currency={t.currency} />
      <style>{`.gt-acc summary::-webkit-details-marker{display:none}.gt-acc[open] summary span{transform:rotate(45deg)}@media(min-width:900px){.gt-bar{display:none!important}}.gt-rich h2{font-size:22px;color:var(--navy);margin:22px 0 10px;line-height:1.3}.gt-rich h3{font-size:18px;color:var(--navy);margin:18px 0 8px}.gt-rich p{margin:0 0 14px}.gt-rich p:last-child{margin-bottom:0}.gt-rich ul,.gt-rich ol{margin:0 0 14px;padding-left:22px}.gt-rich li{margin:4px 0}.gt-rich hr{border:0;border-top:1px solid var(--border,#e5e7eb);margin:22px 0}.gt-rich strong{color:var(--text-primary,inherit)}.gt-rich a{color:var(--navy);text-decoration:underline}`}</style>
      {/* Full-width hero: image with the title, trip facts and a short description overlaid */}
      <header style={{ position: 'relative', minHeight: 'clamp(440px, 68vh, 720px)', display: 'flex', alignItems: 'flex-end', background: navy, overflow: 'hidden' }}>
        {t.cover_image_url && <img src={t.cover_image_url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(13,27,42,.55) 0%, rgba(13,27,42,.15) 30%, rgba(13,27,42,.82) 100%)' }} />
        <div style={{ position: 'relative', width: '100%', maxWidth: 1000, margin: '0 auto', padding: '120px 22px 40px', color: '#fff' }}>
          {t.collection && <div style={{ letterSpacing: '.18em', fontSize: 12, textTransform: 'uppercase', color: 'var(--gold-light, #e3c27a)', fontWeight: 700 }}>Crestwell {t.collection}</div>}
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px,6vw,64px)', color: '#fff', margin: '10px 0 10px', lineHeight: 1.05, textShadow: '0 2px 18px rgba(0,0,0,.35)' }}>{t.name}</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: .95 }}>
            {[n ? `${n} nights` : null, 'Hosted group trip', fmtDate(t.depart_date) && `Departs ${fmtDate(t.depart_date)}`].filter(Boolean).join(' · ')}
          </p>
          {(t.ship_name || t.depart_port || ports) && (
            <p style={{ margin: '6px 0 0', fontSize: 14, opacity: .85 }}>{[t.ship_name, t.depart_port && `Departs ${t.depart_port}`, ports].filter(Boolean).join(' · ')}</p>
          )}
          {blurb && <p style={{ margin: '16px 0 0', maxWidth: 680, fontSize: 'clamp(15px,2vw,18px)', lineHeight: 1.6, opacity: .95 }}>{blurb}</p>}
        </div>
      </header>

      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <div style={{ padding: '28px 22px 0' }}>

          {(from || dep) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 28 }}>
              {from && <div><div style={{ fontSize: 13, color: 'var(--slate)' }}>Starting from</div><div style={{ fontSize: 32, fontWeight: 700, color: navy }}>{from}</div><div style={{ fontSize: 13, color: 'var(--slate)' }}>Per person{t.taxes_fees_per_person ? ` + ${money(t.taxes_fees_per_person, t.currency)} taxes & fees` : ''}</div></div>}
              {dep && <div><div style={{ fontSize: 13, color: 'var(--slate)' }}>Reserve with</div><div style={{ fontSize: 32, fontWeight: 700, color: navy }}>{dep}</div><div style={{ fontSize: 13, color: 'var(--slate)' }}>Initial deposit per person</div></div>}
            </div>
          )}

          {finalDue && (
            <div style={{ background: '#fff', border: '1px solid rgba(13,27,42,.1)', borderRadius: 12, padding: '14px 16px', marginTop: 20 }}>
              <strong style={{ color: navy }}>Pay over time</strong>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>Secure your spot with the deposit. Pay the rest in monthly payments. The final balance is due by {fmtDate(finalDue)}.</div>
            </div>
          )}

          <div style={{ display: 'grid', gap: 10, margin: '22px 0 30px' }}>
            <ReserveLink href={reserveHref} tripName={t.name} tripId={t.slug} collection={t.collection} departDate={t.depart_date} price={t.from_price} currency={t.currency} placement="hero" className="gt-cta" >
              <span style={{ ...btn, background: navy, color: '#fff' }}>{reserveLabel}</span>
            </ReserveLink>
            <a href={t.details_url} style={{ ...btn, border: `1px solid ${navy}`, color: navy, fontWeight: 600 }}>View full trip details</a>
          </div>

          {t.description && (looksLikeHtml(t.description)
            ? <div className="gt-rich" style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 28 }} dangerouslySetInnerHTML={{ __html: sanitizeRichText(t.description) }} />
            : <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 28, whiteSpace: 'pre-line' }}>{t.description}</p>)}

          {t.gallery.length > 0 && (
            <>
              <h2 style={{ fontSize: 20, color: navy, margin: '8px 0 14px' }}>Your Experience</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 28 }}>
                {t.gallery.slice(0, 3).map((g, i) => (
                  <figure key={i} style={{ margin: 0 }}>
                    <img src={g.url} alt={g.caption || t.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 14 }} />
                    {g.caption && <figcaption style={{ fontSize: 13, color: 'var(--slate)', marginTop: 6 }}>{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </>
          )}

          <div style={{ borderBottom: '1px solid rgba(13,27,42,.12)' }}>
            {itinerary.length > 0 && (
              <Section title="Day-by-day itinerary">
                {itinerary.map((d, i) => <div key={i} className="gt-rich" style={{ margin: '0 0 12px' }}><strong style={{ color: navy }}>{d.day ? `Day ${d.day}` : ''}{d.day && d.title ? ' · ' : ''}{d.title}</strong>{d.description ? (looksLikeHtml(d.description) ? <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(d.description) }} /> : <><br />{d.description}</>) : null}</div>)}
              </Section>
            )}
            {t.included.length > 0 && (
              <Section title="What's included">
                <ul style={{ margin: 0, paddingLeft: 20 }}>{t.included.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </Section>
            )}
            {t.cabin_options.length > 0 && (
              <Section title="Cabins and accommodations">
                {t.cabin_options.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px dashed rgba(13,27,42,.12)' }}>
                    <div>
                      <strong style={{ color: navy }}>{c.category_name}</strong>{c.badge ? <span style={{ marginLeft: 8, fontSize: 11, background: 'var(--gold-pale)', padding: '2px 8px', borderRadius: 99 }}>{c.badge}</span> : null}
                      {c.description && (looksLikeHtml(c.description) ? <div className="gt-rich" style={{ fontSize: 14 }} dangerouslySetInnerHTML={{ __html: sanitizeRichText(c.description) }} /> : <div style={{ fontSize: 14 }}>{c.description}</div>)}
                      <div style={{ fontSize: 13, color: 'var(--slate)' }}>
                        {c.sleeps_max ? `Sleeps up to ${c.sleeps_max}` : ''}{c.remaining != null && !c.sold_out && c.remaining <= 3 ? ` · Only ${c.remaining} left` : ''}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {c.sold_out ? <strong style={{ color: '#a33' }}>Sold out</strong> : <><strong style={{ color: navy }}>{money(c.price_per_person, t.currency)}</strong><div style={{ fontSize: 12, color: 'var(--slate)' }}>per person{c.price_period === 'per_night' ? ' / night' : ''}</div></>}
                    </div>
                  </div>
                ))}
              </Section>
            )}
            {dep && t.depart_date && t.cabin_options.some((c) => !c.sold_out && c.price_per_person != null) && (
              <Section title="Payment schedule">
                <PaymentPlan
                  options={t.cabin_options.filter((c) => c.price_per_person != null).map((c) => ({ id: c.id, name: c.category_name, price: c.price_per_person as number, sold_out: c.sold_out }))}
                  taxes={t.taxes_fees_per_person ?? 0}
                  deposit={t.deposit_per_person as number}
                  departDate={t.depart_date}
                  currency={t.currency}
                />
              </Section>
            )}
            {t.host?.name && (
              <Section title="Meet your trip host">
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  {t.host.avatar_url && <img src={t.host.avatar_url} alt={t.host.name} style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />}
                  <div><strong style={{ color: navy }}>{t.host.name}</strong><div>{t.host.agency}</div>
                    <div style={{ fontSize: 13, color: 'var(--slate)' }}>{[t.host.asta_number && `ASTA ${t.host.asta_number}`, t.host.clia_number && `CLIA ${t.host.clia_number}`].filter(Boolean).join(' · ')}</div></div>
                </div>
              </Section>
            )}
            {hasPolicy && <Section title="Cancellation and travel protection"><div style={{ whiteSpace: 'pre-line' }}>{t.terms}</div></Section>}
            {t.sections.map((x, i) => (
              <Section key={i} title={x.title}><div style={{ whiteSpace: 'pre-line' }}>{x.content}</div></Section>
            ))}
          </div>

          {t.contact?.phone && <p style={{ fontSize: 14, color: 'var(--slate)', marginTop: 22 }}>Questions? Call {t.contact.phone}{t.contact.email ? ` or email ${t.contact.email}` : ''}.</p>}
        </div>
      </div>

      <div className="gt-bar" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: '#fff', borderTop: '1px solid rgba(13,27,42,.12)', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 9999 }}>
        <div>{dep && !soldOut && <><div style={{ fontSize: 12, color: 'var(--slate)' }}>Reserve from</div><div style={{ fontSize: 20, fontWeight: 700, color: navy }}>{dep}</div></>}</div>
        <ReserveLink href={reserveHref} tripName={t.name} tripId={t.slug} collection={t.collection} departDate={t.depart_date} price={t.from_price} currency={t.currency} placement="sticky_mobile"><span style={{ display: 'block', background: navy, color: '#fff', padding: '13px 22px', borderRadius: 10, fontWeight: 700 }}>{soldOut ? 'Join waitlist' : 'Reserve My Spot'}</span></ReserveLink>
      </div>
    </article>
  );
}
