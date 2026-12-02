import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import { getGroupTrips } from '@/lib/group-trips';
import UpcomingTripsView from './UpcomingTripsView';

// Typography scoped to this page only.
const serif = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--ut-serif', display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--ut-sans', display: 'swap' });

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Upcoming Group Trips | Crestwell Travel Services',
  description: 'Hosted group trips and cruises from Crestwell Travel Services, with dates, deposits and live availability.',
  alternates: { canonical: 'https://crestwellgetaways.com/upcoming-trips' },
};

export default async function Page() {
  const trips = await getGroupTrips();
  return (
    <div className={`${serif.variable} ${sans.variable}`}>
      <UpcomingTripsView trips={trips} />
    </div>
  );
}
