import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Service Area Checker: Cities Within Your Radius',
  description: 'Enter your zip code and radius to list every city and town in your service area. Free tool for contractors and home service pros.',
  alternates: { canonical: '/tools/service-area-checker' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
