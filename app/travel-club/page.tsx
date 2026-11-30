import type { Metadata } from 'next';
import TravelClubForm from './TravelClubForm';

export const metadata: Metadata = {
  title: 'Crestwell Travel Club | Early Access to New Trips & Travel Ideas',
  description:
    'Join the free Crestwell Travel Club for first notice of new trips and departures, destination ideas and offers, matched to the way you like to travel.',
  alternates: { canonical: 'https://crestwellgetaways.com/travel-club' },
};

export default function TravelClubPage() {
  return (
    <>
      <section style={{ background: 'var(--navy)', paddingTop: 'clamp(96px, 12vw, 140px)', paddingBottom: 'clamp(40px, 6vw, 72px)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 clamp(18px, 5vw, 32px)' }}>
          <div className="overline" style={{ marginBottom: 16 }}>Free to Join</div>
          <h1 className="font-display" style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', fontWeight: 300, color: 'white', lineHeight: 1.1, marginBottom: 20 }}>
            Crestwell Travel Club
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem', maxWidth: 560, lineHeight: 1.75 }}>
            Be first to know about new trips and departures, plus destination ideas and offers when we have them. Tell us how you like to travel and we&apos;ll keep it relevant.
          </p>
        </div>
      </section>
      <section style={{ background: 'var(--cream)', padding: 'clamp(40px, 6vw, 72px) 0' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 clamp(18px, 5vw, 32px)' }}>
          <TravelClubForm />
        </div>
      </section>
    </>
  );
}
