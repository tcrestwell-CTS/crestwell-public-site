// Public group-trip data, served by the CRM's read-only `public-group-trips` function.
// Only trips an advisor has explicitly listed are returned; no client or payment data is ever included.
import fs from 'node:fs';

const API =
  process.env.GROUP_TRIPS_API ||
  'https://zbtnulzvwreqzbmxulpv.supabase.co/functions/v1/public-group-trips';

export type CabinOption = {
  id: string; category_group: string | null; category_name: string; description: string | null;
  price_per_person: number | null; price_period: string | null; deposit_amount: number | null;
  image_url: string | null; features: string[] | null; sleeps_min: number | null; sleeps_max: number | null;
  badge: string | null; remaining: number | null; sold_out: boolean;
};
export type GroupTripSummary = {
  slug: string; collection: string | null; name: string; destination: string | null;
  depart_date: string | null; return_date: string | null; cover_image_url: string | null;
  from_price: number | null; deposit_per_person: number | null; currency: string;
  availability: 'available' | 'limited' | 'sold_out' | 'unknown';
};
export type GroupTrip = GroupTripSummary & {
  description: string | null; ship_name: string | null; depart_port: string | null;
  ports_of_call: string[] | string | null; taxes_fees_per_person: number | null;
  final_payment_due: string | null; payment_flow: string | null; included: string[]; terms: string | null;
  sections: { title: string; content: string }[];
  gallery: { url: string; caption?: string }[];
  cabin_options: CabinOption[];
  host: { name: string | null; avatar_url: string | null; agency: string | null; asta_number: string | null; clia_number: string | null } | null;
  contact: { phone: string | null; email: string | null } | null;
  booking_url: string; details_url: string;
  itinerary?: { day?: number | string; title?: string; description?: string }[];
};

export async function getGroupTrips(): Promise<GroupTripSummary[]> {
  try {
    const r = await fetch(API, { next: { revalidate: 300 } });
    if (!r.ok) return [];
    return (await r.json()).trips ?? [];
  } catch { return []; }
}

export async function getGroupTrip(slug: string): Promise<GroupTrip | null> {
  // Local screenshot/QA only: GROUP_TRIPS_FIXTURE points at a JSON file. Never set in production.
  if (process.env.GROUP_TRIPS_FIXTURE) {
    try {
      const f = JSON.parse(fs.readFileSync(process.env.GROUP_TRIPS_FIXTURE, 'utf8'));
      return f.slug === slug ? f : null;
    } catch { return null; }
  }
  try {
    const r = await fetch(`${API}?slug=${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!r.ok) return null;
    return (await r.json()).trip ?? null;
  } catch { return null; }
}

export const money = (n: number | null | undefined, cur = 'USD') =>
  n == null ? null : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);

export const fmtDate = (d: string | null | undefined, opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' }) =>
  d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', opts) : null;

export const nights = (a: string | null, b: string | null) =>
  a && b ? Math.round((+new Date(b + 'T12:00:00') - +new Date(a + 'T12:00:00')) / 86400000) : null;
