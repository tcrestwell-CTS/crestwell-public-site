'use client';
import Link from 'next/link';
import Image from 'next/image';
import CookieSettingsLink from './CookieSettingsLink';

const GYG_LINK = 'https://www.getyourguide.com?partner_id=IOXL78H&cmp=share_to_earn';

const ACCREDITATIONS = [
  {
    src: '/images/ASTAHorizontalCMYK0247817c-a713-4d83-9e60-913564067b77.png',
    alt: 'ASTA — American Society of Travel Advisors',
    width: 140,
    height: 60,
  },
  {
    src: '/images/CLIA-Cruise-Lines-International-Association-Logo.jpg',
    alt: 'CLIA — Cruise Lines International Association',
    width: 80,
    height: 60,
  },
  {
    src: '/images/TRUE-Image.jpg',
    alt: 'TRUE Certification',
    width: 100,
    height: 60,
  },
  {
    src: '/images/Carnival-Expert-Diamond-Level-Graduate_logo.jpg',
    alt: 'Carnival Expert — Diamond Level Graduate',
    width: 160,
    height: 60,
  },
  {
    src: '/images/c7e7a302-e75d-491e-9dd2-b7990834a0a0.jpg',
    alt: "Norwegian Cruise Line — Master's Degree",
    width: 70,
    height: 60,
  },
];

export default function Footer() {
  return (
    <footer style={{ background: 'var(--navy)', color: 'white' }}>
      {/* Top accent line */}
      <div style={{ height: 2, background: 'linear-gradient(90deg, transparent, var(--gold), transparent)' }} />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 32px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 48, marginBottom: 56 }}>

          {/* Brand */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 500, color: 'white', letterSpacing: '0.02em', lineHeight: 1 }}>
                Crestwell
              </div>
              <div style={{ fontSize: '0.6rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--gold)', fontFamily: 'var(--font-body)', marginTop: 4 }}>
                Travel Services
              </div>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.7, maxWidth: 260 }}>
              See the World One Port at a Time. Personalized travel experiences for families, couples, and groups across the Southeast.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <div className="overline" style={{ marginBottom: 20 }}>Navigate</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Home', href: '/' },
                { label: 'Upcoming Trips', href: '/upcoming-trips' },
                { label: 'Travel Club', href: '/travel-club' },
                { label: 'Excursions', href: '/excursions' },
                { label: 'Domestic Travel', href: '/domestic-travel' },
                { label: 'Vacations by Rail', href: '/vacations-by-rail' },
                { label: 'Destinations', href: '/destinations' },
                { label: 'Request a Quote', href: '/request-quote' },
                { label: 'Signature Experiences', href: '/signature-experiences' },
                { label: 'Manage Your Reservation', href: 'https://app.crestwelltravels.com/client/login', external: true },
                { label: 'Travel Tips', href: '/blog' },
                { label: 'About Us', href: '/about' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Contact', href: '/contact' },
              ].map(item => (
                <li key={item.href}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--gold)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}>
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--gold)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}>
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <div className="overline" style={{ marginBottom: 20 }}>Services</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Cruises', href: '/cruises' },
                { label: 'All-Inclusive Resorts', href: '/all-inclusive' },
                { label: 'Group Travel', href: '/group-travel' },
                { label: 'Luxury Travel', href: '/luxury-cruises' },
                { label: 'Veterans & Military Family Travel', href: '/veterans' },
                { label: 'Solo Travel', href: '/solo-travel' },
                { label: 'Car Rental', href: '/car-rental' },
                { label: 'Financing', href: '/financing' },
                { label: 'The Circle', href: '/the-circle' },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href}
                    style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--gold)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>


          {/* Cities */}
          <div>
            <div className="overline" style={{ marginBottom: 20 }}>Serving</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Atlanta, GA', href: '/travel-agent-atlanta' },
                { label: 'Nashville, TN', href: '/travel-agent-nashville' },
                { label: 'Birmingham, AL', href: '/travel-agent-birmingham' },
                { label: 'Chattanooga, TN', href: '/travel-agent-chattanooga' },
                { label: 'Huntsville, AL', href: '/travel-agent-huntsville' },
                { label: 'Knoxville, TN', href: '/travel-agent-knoxville' },
                { label: 'Memphis, TN', href: '/travel-agent-memphis' },
                { label: 'Savannah, GA', href: '/travel-agent-savannah' },
                { label: 'Tampa, FL', href: '/travel-agent-tampa' },
                { label: 'Orlando, FL', href: '/travel-agent-orlando' },
                { label: 'Jacksonville, FL', href: '/travel-agent-jacksonville' },
                { label: 'Pensacola, FL', href: '/travel-agent-pensacola' },
              ].map(item => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <div className="overline" style={{ marginBottom: 20 }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--slate-light)', marginBottom: 4 }}>Phone</div>
                <a href="tel:8885086893" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', textDecoration: 'none' }}>
                  888.508.6893
                </a>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--slate-light)', marginBottom: 4 }}>Email</div>
                <a href="mailto:info@crestwellgetaways.com" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', textDecoration: 'none' }}>
                  info@crestwellgetaways.com
                </a>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--slate-light)', marginBottom: 4 }}>Service Area</div>
                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem' }}>Georgia · Tennessee · Alabama · Florida</div>
              </div>
              <Link href="/request-quote" className="btn-primary" style={{ display: 'inline-block', marginTop: 8, textDecoration: 'none', textAlign: 'center' }}>
                Get a Quote
              </Link>
            </div>
          </div>
        </div>

        {/* Accreditations */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 32, marginBottom: 32 }}>
          <div className="overline" style={{ marginBottom: 24, textAlign: 'center' }}>Accreditations & Certifications</div>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 32,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            {ACCREDITATIONS.map(({ src, alt, width, height }) => (
              <div
                key={src}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px 16px',
                  background: 'rgba(255,255,255,0.92)',
                  borderRadius: 4,
                  minWidth: 80,
                }}
              >
                <Image
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  style={{ objectFit: 'contain', height: 48, width: 'auto' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* NAP Trust Block — local SEO signals */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, alignItems: 'start' }}>
          <div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8, fontFamily: 'var(--font-body)' }}>Contact</div>
            <address style={{ fontStyle: 'normal', fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.8 }}>
              <div>Chattanooga, TN</div>
              <a href="tel:+18885086893" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>888.508.6893</a><br />
              <a href="mailto:info@crestwellgetaways.com" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>info@crestwellgetaways.com</a>
            </address>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8, fontFamily: 'var(--font-body)' }}>Service Areas</div>
            <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, margin: 0 }}>
              Georgia · Tennessee · Alabama · Florida<br />
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>Serving clients nationwide</span>
            </p>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8, fontFamily: 'var(--font-body)' }}>Accreditations</div>
            <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, margin: 0 }}>
              ASTA Member · CLIA Certified<br />
              Carnival Diamond · NCL Master&apos;s Degree
            </p>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8, fontFamily: 'var(--font-body)' }}>Legal</div>
            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', lineHeight: 1.7, margin: 0 }}>
              Seller of Travel laws may apply for bookings to CA, FL, HI & WA. Prices subject to availability.
            </p>
          </div>
        </div>
      </div>

      {/* GetYourGuide Partner Banner */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '20px 32px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>
            Tours &amp; Experiences powered by
          </span>
          <a
            href={GYG_LINK}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', padding: '7px 16px', borderRadius: 6 }}
          >
            <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#FF5533', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', fontFamily: 'var(--font-body)', letterSpacing: '0.03em' }}>GetYourGuide</span>
          </a>
        </div>
      </div>

      {/* Bottom bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>
            © {new Date().getFullYear()} Crestwell Travel Services. All rights reserved.
            {' · '}Fla. Seller of Travel Ref. No. ST46414
          </p>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { label: 'Terms & Conditions', href: '/terms' },
              { label: 'Privacy Policy', href: '/privacy' },
            ].map(item => (
              <Link
                key={item.href}
                href={item.href}
                style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--gold)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}>
                {item.label}
              </Link>
            ))}
            <CookieSettingsLink style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }} />
          </div>
        </div>
      </div>
    </footer>
  );
}

