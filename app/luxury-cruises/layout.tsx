import type { Metadata } from 'next';

const TITLE = "Luxury Cruises | Crestwell Travel Services";
const DESCRIPTION = "Explore luxury and premium cruise options with Crestwell Travel Services. Talk with a travel advisor and request a free, no-booking-fee quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/luxury-cruises', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
