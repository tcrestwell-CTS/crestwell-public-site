import type { Metadata } from 'next';

const TITLE = "Bahamas Cruises & Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan a Bahamas cruise or resort getaway with Crestwell Travel Services. Get advice on islands and resorts and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/bahamas', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
