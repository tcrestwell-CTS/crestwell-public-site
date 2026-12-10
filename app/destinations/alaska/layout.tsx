import type { Metadata } from 'next';

const TITLE = "Alaska Cruises & Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan an Alaska cruise or land-and-sea vacation with Crestwell Travel Services. Get advice on itineraries and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/alaska', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
