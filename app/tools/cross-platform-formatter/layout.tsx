import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Listing Formatter for Facebook, Craigslist & Nextdoor',
  description: 'Paste one service listing and get versions formatted for Facebook Marketplace, Craigslist, Nextdoor and Google. Free tool for trade businesses.',
  alternates: { canonical: '/tools/cross-platform-formatter' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
