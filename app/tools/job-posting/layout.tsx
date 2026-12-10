import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Job Posting Writer for Trade Businesses',
  description: 'Write a clear job posting to hire a helper, apprentice or tech for your trade business. Free job ad writer, no signup needed.',
  alternates: { canonical: '/tools/job-posting' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
