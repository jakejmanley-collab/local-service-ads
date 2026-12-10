import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ad Headline Generator for Contractors',
  description: 'Generate attention-grabbing ad and listing headlines for your trade business. Built for Facebook, Craigslist and Google. Free, no signup.',
  alternates: { canonical: '/tools/headline-generator' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
