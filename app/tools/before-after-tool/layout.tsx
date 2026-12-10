import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Before & After Photo Maker for Contractors',
  description: 'Combine your before and after job photos into one clean side-by-side image for Facebook, Google and your website. Free, no signup.',
  alternates: { canonical: '/tools/before-after-tool' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
