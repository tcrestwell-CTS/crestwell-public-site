'use client';
export default function ReserveLink({ href, tripName, className, children, placement, tripId, collection, departDate, price, currency }: {
  href: string; tripName: string; className?: string; children: React.ReactNode; placement: string;
  tripId?: string; collection?: string | null; departDate?: string | null; price?: number | null; currency?: string | null;
}) {
  // No internal utm_* here: they would overwrite the visitor's real acquisition source on app.crestwelltravels.com.
  // Cross-domain continuity comes from the GA4 linker (_gl) added to this link at click time.
  const url = href;
  return (
    <a
      href={url}
      className={className}
      onClick={() => {
        if (typeof window === 'undefined') return;
        window.dataLayer = window.dataLayer || [];
        const params = {
          trip_name: tripName, placement,
          trip_id: tripId, trip_collection: collection || undefined, departure_date: departDate || undefined,
          item_id: tripId, item_name: tripName, currency: currency || undefined, value: price ?? undefined,
        };
        window.dataLayer.push({ event: 'reserve_click', ...params });
        if (typeof window.gtag === 'function') window.gtag('event', 'reserve_click', params);
      }}
    >
      {children}
    </a>
  );
}
