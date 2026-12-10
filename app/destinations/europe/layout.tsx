import type { Metadata } from 'next';

const TITLE = "Europe Cruises & Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan a European cruise or vacation with Crestwell Travel Services. Get advice on itineraries, river cruises and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/europe', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
