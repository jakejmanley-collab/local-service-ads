import type { Metadata } from 'next';

// Old flyer/website offer, kept live for existing links but out of search while the site focuses on estimates and invoices.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
