import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GroupTripView from '@/components/GroupTripView';
import { getGroupTrip, fmtDate } from '@/lib/group-trips';
import { richTextToPlain } from '@/lib/rich-text';

export const revalidate = 300;
const SITE = 'https://crestwellgetaways.com';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = await getGroupTrip(slug);
  if (!t) return { title: 'Upcoming Trips | Crestwell Travel Services' };
  const desc = (richTextToPlain(t.description) || `${t.name} — a hosted Crestwell group trip${t.depart_date ? ` departing ${fmtDate(t.depart_date)}` : ''}.`).replace(/\s+/g, ' ').slice(0, 155);
  const url = `${SITE}/upcoming-trips/${t.slug}`;
  return { title: `${t.name} | Group Trip | Crestwell Travel Services`, description: desc, alternates: { canonical: url },
    openGraph: { title: t.name, description: desc, url, type: 'website', ...(t.cover_image_url ? { images: [{ url: t.cover_image_url }] } : {}) } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getGroupTrip(slug);
  if (!t) notFound();
  const ld = {
    '@context': 'https://schema.org', '@type': 'Event', name: t.name, startDate: t.depart_date, endDate: t.return_date,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', description: richTextToPlain(t.description) || undefined,
    image: t.cover_image_url || undefined, location: t.destination ? { '@type': 'Place', name: t.destination } : undefined,
    organizer: { '@type': 'Organization', name: 'Crestwell Travel Services', url: SITE },
    ...(t.from_price != null ? { offers: { '@type': 'Offer', price: t.from_price, priceCurrency: t.currency, url: `${SITE}/upcoming-trips/${t.slug}`, availability: t.availability === 'sold_out' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock' } } : {}),
  };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} /><GroupTripView t={t} /></>);
}
