import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contractor Bio Writer (Free)',
  description: 'Write a short, professional business bio for your trade in seconds. Use it on Google, Facebook, Nextdoor and your estimates. Free, no signup.',
  alternates: { canonical: '/tools/bio-writer' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
