'use client';
export default function ReserveLink({ href, tripName, className, children, placement }: {
  href: string; tripName: string; className?: string; children: React.ReactNode; placement: string;
}) {
  const url = (() => {
    try {
      const u = new URL(href);
      u.searchParams.set('utm_source', 'crestwellgetaways');
      u.searchParams.set('utm_medium', 'group_trip_page');
      u.searchParams.set('utm_campaign', tripName.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      return u.toString();
    } catch { return href; }
  })();
  return (
    <a
      href={url}
      className={className}
      onClick={() => {
        if (typeof window === 'undefined') return;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'reserve_click', trip_name: tripName, placement });
        if (typeof window.gtag === 'function') window.gtag('event', 'reserve_click', { trip_name: tripName, placement });
      }}
    >
      {children}
    </a>
  );
}
