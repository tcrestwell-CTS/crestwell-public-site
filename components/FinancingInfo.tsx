import Link from 'next/link';

// Public landing for /financing when no personal application link is present.
export default function FinancingInfo() {
  return (
    <div style={{ background: 'var(--cream)', minHeight: '100vh', paddingTop: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ maxWidth: 560, width: '100%', margin: '40px', background: 'white', boxShadow: '0 4px 40px rgba(13,27,42,0.08)', border: '1px solid rgba(13,27,42,0.1)', padding: '48px 40px', textAlign: 'center' }}>
        <h1 className="font-display" style={{ fontSize: '1.9rem', fontWeight: 300, color: 'var(--navy)', marginBottom: 12 }}>
          Travel Financing
        </h1>
        <p style={{ color: 'var(--slate)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 20 }}>
          Spread the cost of your trip with in-house travel financing from Crestwell Travel Services.
          Pre-qualification is a quick review, and we&rsquo;ll walk you through the options and terms.
        </p>
        <p style={{ color: 'var(--slate)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 32 }}>
          Applications are started from a private link sent by your travel specialist.
          Tell us about your trip and we&rsquo;ll send you one.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/request-quote" className="btn-navy" style={{ textDecoration: 'none' }}>Request a Quote</Link>
          <a href="tel:8885086893" style={{ padding: '12px 20px', border: '1px solid var(--navy)', color: 'var(--navy)', textDecoration: 'none', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>Call 888.508.6893</a>
        </div>
      </div>
    </div>
  );
}
