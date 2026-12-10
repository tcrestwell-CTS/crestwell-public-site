import type { Metadata } from 'next';

const TITLE = "Travel Planning FAQs | Crestwell Travel Services";
const DESCRIPTION = "Answers to common questions about booking cruises, resorts and group trips with Crestwell Travel Services, including payments and planning.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/faq', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
