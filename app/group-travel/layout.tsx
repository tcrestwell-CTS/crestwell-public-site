import type { Metadata } from 'next';

const TITLE = "Group Travel & Group Cruises | Crestwell Travel Services";
const DESCRIPTION = "Plan a group cruise or group vacation with Crestwell Travel Services. Family reunions, church groups, weddings and more, with personal planning support.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/group-travel', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
