import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Estimate Email Writer for Contractors',
  description: 'Write a clear, friendly email to send with your estimate so customers say yes faster. Free estimate email writer for trade businesses.',
  alternates: { canonical: '/tools/estimate-email' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
