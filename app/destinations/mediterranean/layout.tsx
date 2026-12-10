import type { Metadata } from 'next';

const TITLE = "Mediterranean Cruises & Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan a Mediterranean cruise or vacation with Crestwell Travel Services. Get advice on ports, itineraries and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/mediterranean', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
