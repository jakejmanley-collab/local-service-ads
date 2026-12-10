import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Facebook Marketplace Flagged Word Checker',
  description: 'Check your service listing for words that get Facebook Marketplace posts hidden or removed, and get safe replacements. Free.',
  alternates: { canonical: '/tools/shadowban-checker' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
