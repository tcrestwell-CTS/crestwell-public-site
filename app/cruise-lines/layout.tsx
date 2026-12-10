import type { Metadata } from 'next';

const TITLE = "Cruise Lines We Book | Crestwell Travel Services";
const DESCRIPTION = "See the ocean and river cruise lines Crestwell Travel Services works with, from family-friendly ships to luxury yachts, and request a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/cruise-lines', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
