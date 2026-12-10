import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Job Pricing Estimator: What Should I Charge?',
  description: 'Get a fair price range for a job based on your trade, the job size and your zip code, then turn it into a pro estimate. Free.',
  alternates: { canonical: '/tools/job-pricing-estimator' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
