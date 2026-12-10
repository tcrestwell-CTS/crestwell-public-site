import type { Metadata } from 'next';

const TITLE = "Plan a Trip on Your Budget | Crestwell Travel Services";
const DESCRIPTION = "See what you can afford. Share your budget with Crestwell Travel Services and get vacation options that fit, with no booking fees.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/budget', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
