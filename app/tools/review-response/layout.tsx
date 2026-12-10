import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Review Response Writer for Contractors',
  description: 'Write professional replies to good and bad Google reviews for your trade business in seconds. Free review response generator.',
  alternates: { canonical: '/tools/review-response' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
