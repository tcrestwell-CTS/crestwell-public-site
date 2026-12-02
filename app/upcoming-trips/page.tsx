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
    <main style={{ background: 'var(--cream)', minHeight: '70vh' }}>
      <section style={{ position: 'relative', minHeight: 'clamp(420px, 62vh, 620px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '110px 22px 56px', backgroundImage: "url('/images/upcoming-trips-hero.jpg')", backgroundSize: 'cover', backgroundPosition: 'center 40%' }}>
        <div aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 130, background: 'linear-gradient(rgba(13,27,42,.7), rgba(13,27,42,0))' }} />
        <div style={{ position: 'relative', background: 'rgba(13,27,42,.56)', textShadow: '0 1px 12px rgba(0,0,0,.45)', color: '#fff', textAlign: 'center', padding: 'clamp(26px,4vw,48px) clamp(24px,5vw,64px)', maxWidth: 720, width: '100%', borderRadius: 4 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem,5vw,3.6rem)', fontWeight: 300, color: '#fff', margin: 0, lineHeight: 1.1 }}>Upcoming Group Trips</h1>
          <p style={{ margin: '14px auto 0', maxWidth: 520, fontSize: 'clamp(15px,2vw,18px)', lineHeight: 1.6, opacity: .95 }}>Travel with a Crestwell host. Reserve with a deposit and pay the balance on a schedule.</p>
          <p style={{ margin: '18px 0 0', fontSize: 15 }}><Link href="/trips" style={{ color: 'var(--gold-light, #e3c27a)', fontWeight: 600, textDecoration: 'none', borderBottom: '1px solid currentColor' }}>Browse all featured trips →</Link></p>
        </div>
      </section>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '56px 22px 80px' }}>
        {trips.length === 0 ? (
          <p>New group trips are being added. <Link href="/plan" style={{ color: 'var(--navy)', fontWeight: 600 }}>Tell us where you want to go</Link>.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 22 }}>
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
