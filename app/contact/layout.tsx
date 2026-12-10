import type { Metadata } from 'next';

const TITLE = "Contact Us | Crestwell Travel Services";
const DESCRIPTION = "Contact Crestwell Travel Services in Chattanooga, TN. Call, email or send a message to talk with a travel advisor about your next trip.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/contact', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
