import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import TripDetailClient, { type FeaturedTripDetail } from './TripDetailClient';

export const revalidate = 3600;

const SITE_URL = 'https://crestwellgetaways.com';

async function getTrip(slug: string): Promise<FeaturedTripDetail | null> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { data, error } = await supabase
      .from('featured_trips')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();
    if (error || !data) return null;
    return data as FeaturedTripDetail;
  } catch (err) {
    console.error('[trip] server fetch failed, client will retry:', err);
    return null;
  }
}

function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) return { title: 'Featured Trip | Crestwell Travel Services' };
  const description = clip(
    trip.tagline || trip.overview || trip.description ||
      `${trip.trip_name} — ${trip.destination}. Request a quote from Crestwell Travel Services.`,
    155,
  );
  const url = `${SITE_URL}/trips/${trip.slug}`;
  const images = trip.cover_image_url ? [{ url: trip.cover_image_url }] : undefined;
  return {
    title: `${trip.trip_name} | ${trip.destination} | Crestwell Travel Services`,
    description,
    alternates: { canonical: url },
    openGraph: { title: trip.trip_name, description, url, type: 'website', ...(images ? { images } : {}) },
  };
}

export default async function TripDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await getTrip(id);

  const jsonLd = trip
    ? {
        '@context': 'https://schema.org',
        '@type': 'TouristTrip',
        name: trip.trip_name,
        description: trip.overview || trip.tagline || trip.description || undefined,
        url: `${SITE_URL}/trips/${trip.slug}`,
        image: trip.cover_image_url || undefined,
        touristType: trip.trip_type || undefined,
        itinerary: trip.itinerary?.length
          ? {
              '@type': 'ItemList',
              itemListElement: trip.itinerary.map((d, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: d.title,
                description: d.description || undefined,
              })),
            }
          : undefined,
        provider: { '@type': 'TravelAgency', name: 'Crestwell Travel Services', url: SITE_URL },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      )}
      <TripDetailClient id={id} initialTrip={trip} />
    </>
  );
}
