import type { Metadata } from 'next';

const TITLE = "Vacation Destinations | Crestwell Travel Services";
const DESCRIPTION = "Explore cruise and resort destinations including the Caribbean, Alaska, Mexico, the Bahamas and Europe with Crestwell Travel Services.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/destinations', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
