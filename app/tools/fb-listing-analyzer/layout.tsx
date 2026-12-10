import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Facebook Marketplace Listing Analyzer for Services',
  description: 'Paste your Facebook Marketplace service listing and get a score plus specific fixes to get more messages. Free for contractors.',
  alternates: { canonical: '/tools/fb-listing-analyzer' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
