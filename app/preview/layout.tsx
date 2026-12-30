import type { Metadata } from 'next';

// Old flyer/website offer, kept live for existing links but out of search while the site focuses on estimates and invoices.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The flyer designs use these fonts. The rest of the site doesn't load them. */}
      <link
        href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700&family=Roboto:wght@400;700;900&display=swap"
        rel="stylesheet"
      />
      {children}
    </>
  );
}
