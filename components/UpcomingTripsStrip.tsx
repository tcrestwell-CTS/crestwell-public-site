'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { GroupTripSummary } from '@/lib/group-trips';
import { ga } from '@/lib/ga';

const date = (d: string | null) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null);
const nights = (a: string | null, b: string | null) => (a && b ? Math.round((+new Date(b + 'T12:00:00') - +new Date(a + 'T12:00:00')) / 86400000) : null);

// Bookable group trips straight from the CRM. Renders nothing until at least one trip is listed,
// so the homepage never promises trips that don't exist.
export default function UpcomingTripsStrip() {
  const [trips, setTrips] = useState<GroupTripSummary[]>([]);
  useEffect(() => {
    fetch('/api/upcoming-trips').then((r) => (r.ok ? r.json() : { trips: [] })).then((d) => setTrips((d.trips || []).slice(0, 3))).catch(() => {});
  }, []);
  if (trips.length === 0) return null;
  return (
    <section style={{ background: 'var(--cream)', padding: 'clamp(48px,6vw,80px) clamp(16px,5vw,32px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap', marginBottom: 32 }}>
          <div>
            <div className="overline" style={{ marginBottom: 10 }}>Book a Spot Today</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(1.9rem,3.5vw,2.8rem)', fontWeight: 300, color: 'var(--navy)', margin: 0 }}>Upcoming Group Trips</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0', maxWidth: 520, lineHeight: 1.7 }}>Hosted by Crestwell. See dates, what’s included and how to reserve.</p>
          </div>
          <Link href="/upcoming-trips" style={{ color: 'var(--navy)', fontWeight: 600, textDecoration: 'none', borderBottom: '1px solid var(--gold)', paddingBottom: 2 }}>View all trips →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 24 }}>
          {trips.map((t) => (
            <Link key={t.slug} href={`/upcoming-trips/${t.slug}`} onClick={() => ga('select_item', { item_list_name: 'Homepage Upcoming Group Trips', placement: 'homepage_strip', trip_id: t.slug, trip_name: t.name, trip_collection: t.collection || undefined, departure_date: t.depart_date || undefined, items: [{ item_id: t.slug, item_name: t.name, item_category: 'group_trip', item_category2: t.collection || undefined }] })} className="card-hover" style={{ background: 'white', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 30px rgba(13,27,42,0.06)' }}>
              {t.cover_image_url && <img src={t.cover_image_url} alt={t.name} loading="lazy" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} />}
              <div style={{ padding: '22px 24px 26px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                {t.collection && <span style={{ fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)' }}>{t.collection}</span>}
                <h3 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 400, color: 'var(--navy)', margin: '6px 0 8px' }}>{t.name}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--slate)', marginBottom: 14 }}>{[date(t.depart_date), nights(t.depart_date, t.return_date) ? `${nights(t.depart_date, t.return_date)} nights` : null].filter(Boolean).join(' · ')}</div>
                {t.availability !== 'available' && t.availability !== 'unknown' && (
                  <div style={{ marginBottom: 12, fontSize: 12, fontWeight: 700, color: t.availability === 'sold_out' ? '#a33' : 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{t.availability === 'sold_out' ? 'Sold out' : 'Limited spots'}</div>
                )}
                <span style={{ marginTop: 'auto', display: 'block', textAlign: 'center', background: 'var(--navy)', color: '#fff', padding: '12px 18px', fontWeight: 600, fontSize: 14 }}>Learn More</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
