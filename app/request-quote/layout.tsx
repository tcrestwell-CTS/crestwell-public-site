import type { Metadata } from 'next';

const TITLE = "Request a Free Travel Quote | Crestwell Travel Services";
const DESCRIPTION = "Request a free vacation quote from Crestwell Travel Services. Tell us where you want to go and a travel advisor will follow up with options.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/request-quote', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
