import type { Metadata } from 'next';

const TITLE = "Caribbean Cruises & Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan a Caribbean cruise or resort vacation with Crestwell Travel Services. Get advice on islands, itineraries and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/caribbean', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
