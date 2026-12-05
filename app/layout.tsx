import type { Metadata } from 'next';
import Script from 'next/script';
import ConsentManager from '@/components/ConsentManager';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnalyticsEvents from '@/components/AnalyticsEvents';
import { headers } from 'next/headers';

async function NavbarFooterWrapper({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const pathname = headersList.get('x-invoke-path') || headersList.get('x-pathname') || '';
  const isDisplay = pathname === '/display' || pathname.startsWith('/display/') || pathname === '/win' || pathname.startsWith('/win/');
  if (isDisplay) return <main style={{ margin: 0, padding: 0 }}>{children}</main>;
  return (
    <>
      <Navbar />
      <main style={{ paddingBottom: 0 }}>{children}</main>
      <Footer />
    </>
  );
}

const SITE_URL = 'https://crestwellgetaways.com';
const OG_IMAGE = 'https://crestwellgetaways.com/images/og-crestwell.png';

// Fix: Title trimmed to under 60 chars
export const metadata: Metadata = {
  metadataBase: new URL('https://crestwellgetaways.com'),
  title: {
    template: '%s',
    default: 'Crestwell Travel Services | Cruises, Resorts & Group Travel',
  },
  description: 'Boutique travel agency in Chattanooga specializing in cruises, all-inclusive resorts, and group vacations across GA, TN & AL.',
  keywords: ['travel agency', 'cruises', 'all-inclusive', 'family vacations', 'Georgia', 'Tennessee', 'Alabama', 'Chattanooga'],
};

// JSON-LD: Organization + TravelAgency (expanded with LocalBusiness fields)
const jsonLdOrganization = {
  '@context': 'https://schema.org',
  '@type': ['TravelAgency', 'LocalBusiness'],
  name: 'Crestwell Travel Services',
  alternateName: 'Crestwell Getaways',
  url: SITE_URL,
  logo: OG_IMAGE,
  image: OG_IMAGE,
  telephone: '+18885086893',
  email: 'info@crestwellgetaways.com',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Chattanooga',
    addressRegion: 'TN',
    addressCountry: 'US',
  },
  areaServed: [
    { '@type': 'State', name: 'Georgia' },
    { '@type': 'State', name: 'Tennessee' },
    { '@type': 'State', name: 'Alabama' },
    { '@type': 'State', name: 'Florida' },
  ],
  description: 'Boutique travel agency in Chattanooga specializing in cruises, all-inclusive resorts, and group vacations for families and couples across the Southeast.',
  knowsAbout: ['Cruise Vacations', 'All-Inclusive Resorts', 'Group Travel', 'Family Vacations', 'Solo Travel'],
  sameAs: [
    'https://www.facebook.com/profile.php?id=61572819131364',
    'https://www.instagram.com/crestwelltravel',
    'https://www.linkedin.com/company/crestwell-travel-services',
    'https://www.tiktok.com/@crestwelltravel',
  ],
};

// JSON-LD: WebSite
const jsonLdWebsite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Crestwell Travel Services',
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

// JSON-LD: FAQ schema for common travel questions
const jsonLdFaq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Does Crestwell Travel Services charge a fee?',
      acceptedAnswer: { '@type': 'Answer', text: 'No — our travel planning services are complimentary. We are compensated by the cruise lines and resorts we book, so there is no extra cost to you.' },
    },
    {
      '@type': 'Question',
      name: 'What areas does Crestwell Travel Services serve?',
      acceptedAnswer: { '@type': 'Answer', text: 'We primarily serve clients in Georgia, Tennessee, Alabama, and Florida, but we plan vacations for travelers across the entire United States.' },
    },
    {
      '@type': 'Question',
      name: 'Can Crestwell plan group and corporate travel?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yes — we specialize in group travel coordination including corporate retreats, family reunions, church groups, and milestone celebrations of any size.' },
    },
    {
      '@type': 'Question',
      name: 'How long does it take to get a cruise quote?',
      acceptedAnswer: { '@type': 'Answer', text: 'Most quote requests are responded to within one business day. Simply fill out our quote request form and a travel advisor will reach out to discuss your options.' },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Consent Mode defaults + saved choices. Must run before GTM and gtag.js. Mirrors the CTS CRM regional strategy. */}
        <script dangerouslySetInnerHTML={{ __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window['ga-disable-G-PSD3RNQKRH'] = true; // lifted by ConsentManager once analytics is permitted
          // Outside consent regions: analytics + ad measurement storage allowed unless the visitor opts out.
          // Ad personalization / user data stay denied everywhere until the visitor turns Advertising on.
          gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'denied',ad_personalization:'denied'});
          gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500,
            region:'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA'.split(',')});
          (function(){
            var signals={analytics:['analytics_storage'],advertising:['ad_storage','ad_user_data','ad_personalization']};
            for (var purpose in signals){
              var choice=null;
              try{var s=JSON.parse(localStorage.getItem('cookie_consent_'+purpose)||'null');
                if(s&&(s.choice==='denied'||(s.choice==='granted'&&Date.now()-s.at<365*86400000)))choice=s.choice;}catch(e){}
              if(navigator.globalPrivacyControl===true)choice='denied';
              if(!choice)continue;
              var u={};signals[purpose].forEach(function(k){u[k]=choice;});gtag('consent','update',u);
            }
          })();
        ` }} />
        {/* Google Tag Manager */}
        <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-P3HVW4HR');` }} />
        {/* End Google Tag Manager */}
        <meta charSet="utf-8" />
        <meta name="description" content="Boutique travel agency in Chattanooga specializing in cruises, all-inclusive resorts, and group vacations across GA, TN & AL." />
        <meta name="robots" content="index, follow" />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

        {/* Google Search Console */}
        <meta name="google-site-verification" content="B9Gt4g3dHtK4WGm22Iv_ucUai4QFAa-eRjlI7tMAuNY" />

        {/* Open Graph — base tags only; page-level layouts override title/description/image/url */}
        <meta property="og:site_name" content="Crestwell Travel Services" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Crestwell Travel Services | Cruises & Resorts" />
        <meta name="twitter:description" content="Boutique travel agency in Chattanooga specializing in cruises, all-inclusive resorts, and group vacations." />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Google Analytics GA4 */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-PSD3RNQKRH" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            var cfg = { page_path: window.location.pathname, linker: { domains: ['crestwellgetaways.com', 'www.crestwellgetaways.com', 'app.crestwelltravels.com'], accept_incoming: true }, allow_google_signals: false };
            try {
              var q = new URLSearchParams(window.location.search);
              // Internal testing switch: visit any page with ?cts_internal=1 once per browser (?cts_internal=0 turns it off).
              if (q.get('cts_internal') === '1') localStorage.setItem('cts_internal', '1');
              if (q.get('cts_internal') === '0') localStorage.removeItem('cts_internal');
              var prod = /^(www\.)?crestwellgetaways\.com$/.test(window.location.hostname);
              // GA4 'Internal traffic' rule/filter matches traffic_type=internal (manual admin setup).
              if (localStorage.getItem('cts_internal') === '1' || !prod) cfg.traffic_type = 'internal';
              // Never send the secure payment-link token to GA4.
              if (q.has('token')) {
                q.delete('token');
                var safe = window.location.origin + window.location.pathname + (q.toString() ? '?' + q.toString() : '');
                cfg.page_location = safe;
                gtag('set', 'page_location', safe);
              }
            } catch (e) {}
            // The one GA4 config call is made by ConsentManager once analytics is permitted (no second tag, no second config).
            window.__ctsGaCfg = cfg;
            window.dispatchEvent(new Event('cts-ga-cfg'));
          `}
        </Script>

      {/* TrustBox script */}
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <script type="text/javascript" src="//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js" async></script>
      {/* End TrustBox script */}
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript dangerouslySetInnerHTML={{ __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-P3HVW4HR" height="0" width="0" style="display:none;visibility:hidden"></iframe>` }} />
        {/* End Google Tag Manager (noscript) */}
        <AnalyticsEvents />
        <ConsentManager />
        <NavbarFooterWrapper>
          {children}
        </NavbarFooterWrapper>
        <Script
          id="bbb-seal"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              var bbb = bbb || [];
              bbb.push(["bbbid", "chattanooga"]);
              bbb.push(["bid", "80012178"]);
              bbb.push(["chk", "C5735AFA23"]);
              bbb.push(["pos", "bottom-left"]);
              (function () {
                var scheme = (("https:" == document.location.protocol) ? "https://" : "http://");
                var bbb = document.createElement("script");
                bbb.type = "text/javascript";
                bbb.async = true;
                bbb.src = scheme + "seal-chattanooga.bbb.org/badge/badge.min.js";
                var s = document.getElementsByTagName("script")[0];
                s.parentNode.insertBefore(bbb, s);
              })();
            `,
          }}
        />
      {/* GetYourGuide Analytics */}
      <Script
        src="https://widget.getyourguide.com/dist/pa.umd.production.min.js"
        data-gyg-partner-id="IOXL78H"
        strategy="afterInteractive"
      />
      </body>
    </html>
  );
}
