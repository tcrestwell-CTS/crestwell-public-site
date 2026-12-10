import type { Metadata } from 'next';

const TITLE = "Viator Tours & Shore Excursions | Crestwell Travel Services";
const DESCRIPTION = "Browse tours and shore excursions through Viator, available via Crestwell Travel Services, to round out your cruise or resort vacation.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/excursions/viator', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
