import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Google Business Profile Description Writer',
  description: 'Write a keyword-rich Google Business Profile description for your trade business in seconds. Stays under the 750-character limit. Free.',
  alternates: { canonical: '/tools/gbp-description' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
