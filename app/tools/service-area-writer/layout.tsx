import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Service Area Page Writer for Contractors',
  description: 'Write a service area description that lists the towns you cover, for your website or Google profile. Free tool, no signup.',
  alternates: { canonical: '/tools/service-area-writer' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
