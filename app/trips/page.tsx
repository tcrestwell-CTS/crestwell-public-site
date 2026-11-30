import type { Metadata } from 'next';
import { getFeaturedTrips } from '@/lib/supabase';
import type { FeaturedTrip } from '@/lib/supabase';
import TripsClient from './TripsClient';

// Rebuilt at most hourly so new/changed trips appear without a redeploy.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Featured Trips | Cruises, Resorts & Vacation Packages | Crestwell Travel Services',
  description:
    'Browse hand-picked cruises, all-inclusive resorts and vacation packages curated by Crestwell Travel Services. Request a quote or book with a travel specialist.',
  alternates: { canonical: 'https://crestwellgetaways.com/trips' },
};

export default async function FeaturedTripsPage() {
  let trips: FeaturedTrip[] = [];
  try {
    trips = await getFeaturedTrips();
  } catch (err) {
    console.error('[trips] server fetch failed, client will retry:', err);
  }
  return <TripsClient initialTrips={trips} />;
}
