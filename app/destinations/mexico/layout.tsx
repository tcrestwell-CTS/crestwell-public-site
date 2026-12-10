import type { Metadata } from 'next';

const TITLE = "Mexico Cruises & Resort Vacations | Crestwell Travel Services";
const DESCRIPTION = "Plan a Mexico cruise or resort vacation with Crestwell Travel Services. Get advice on destinations and a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations/mexico', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
