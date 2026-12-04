'use client';
import { useEffect } from 'react';
import { ga } from '@/lib/ga';

// view_item for a group trip page (same event name the featured-trip pages already use).
export default function TripViewTracker(p: {
  slug: string; name: string; collection?: string | null; departDate?: string | null;
  price?: number | null; currency?: string | null;
}) {
  useEffect(() => {
    ga('view_item', {
      currency: p.currency || 'USD',
      value: p.price ?? undefined,
      trip_id: p.slug, trip_name: p.name, trip_collection: p.collection || undefined,
      departure_date: p.departDate || undefined,
      items: [{ item_id: p.slug, item_name: p.name, item_category: 'group_trip', item_category2: p.collection || undefined, price: p.price ?? undefined }],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.slug]);
  return null;
}
