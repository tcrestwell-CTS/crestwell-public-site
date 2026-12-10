import type { Metadata } from 'next';

const TITLE = "Plan Your Trip | Crestwell Travel Services";
const DESCRIPTION = "Tell Crestwell Travel Services about your travel plans and get a personalized trip plan from a travel advisor, with no booking fees.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/plan', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
