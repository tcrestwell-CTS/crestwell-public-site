import type { Metadata } from 'next';

const TITLE = "Travel Financing Pre-Qualification | Crestwell Travel Services";
const DESCRIPTION = "Request pre-qualification for in-house travel financing through Crestwell Travel Services, with a quick review and flexible terms.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/financing', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
