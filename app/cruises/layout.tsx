import type { Metadata } from 'next';

const TITLE = "Cruise Vacations | Crestwell Travel Services";
const DESCRIPTION = "Browse cruise vacations with Crestwell Travel Services, a Chattanooga travel agency. Get expert advice and a free quote with no booking fees.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/cruises', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
