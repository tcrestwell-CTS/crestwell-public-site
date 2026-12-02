import type { Metadata } from 'next';
import Link from 'next/link';
import { getGroupTrips, fmtDate, nights } from '@/lib/group-trips';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Upcoming Group Trips | Crestwell Travel Services',
  description: 'Hosted group trips and cruises from Crestwell Travel Services, with dates, deposits and live availability.',
  alternates: { canonical: 'https://crestwellgetaways.com/upcoming-trips' },
};

export default async function Page() {
  const trips = await getGroupTrips();
  return (
    <main style={{ background: 'var(--cream)', padding: '120px 22px 80px', minHeight: '70vh' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--navy)' }}>Upcoming Group Trips</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 560 }}>Travel with a Crestwell host. Reserve with a deposit and pay the balance on a schedule.</p>
        <p style={{ marginTop: 12, fontSize: 15 }}><Link href="/trips" style={{ color: 'var(--navy)', fontWeight: 600 }}>Browse all featured trips →</Link></p>
        {trips.length === 0 ? (
          <p style={{ marginTop: 32 }}>New group trips are being added. <Link href="/plan" style={{ color: 'var(--navy)', fontWeight: 600 }}>Tell us where you want to go</Link>.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 22, marginTop: 32 }}>
            {trips.map((t) => (
              <Link key={t.slug} href={`/upcoming-trips/${t.slug}`} style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 14px rgba(13,27,42,.08)' }}>
                {t.cover_image_url && <img src={t.cover_image_url} alt={t.name} style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} />}
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  {t.collection && <div style={{ fontSize: 11, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--slate)' }}>{t.collection}</div>}
                  <h2 style={{ fontSize: 20, margin: '6px 0', color: 'var(--navy)' }}>{t.name}</h2>
                  <div style={{ fontSize: 14, color: 'var(--slate)' }}>{[fmtDate(t.depart_date, { month: 'short', day: 'numeric', year: 'numeric' }), nights(t.depart_date, t.return_date) ? `${nights(t.depart_date, t.return_date)} nights` : null].filter(Boolean).join(' · ')}</div>
                  {t.availability !== 'available' && t.availability !== 'unknown' && (
                    <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: t.availability === 'sold_out' ? '#a33' : 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{t.availability === 'sold_out' ? 'Sold out' : 'Limited spots'}</div>
                  )}
                  <div style={{ flexGrow: 1, minHeight: 16 }} /><span style={{ display: 'block', textAlign: 'center', background: 'var(--navy)', color: '#fff', padding: '12px 18px', fontWeight: 600, fontSize: 14 }}>Learn More</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
