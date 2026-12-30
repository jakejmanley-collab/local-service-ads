import type { Metadata, Viewport } from 'next';
import { Barlow, Public_Sans } from 'next/font/google';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/react';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import Logo from '@/components/Logo';
import SiteNav from '@/components/SiteNav';
import './globals.css';

const display = Barlow({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display', display: 'swap' });
const body = Public_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

// No site-wide canonical here: each page sets its own. A canonical in the root
// layout made every page point at the homepage, so Google skipped them.
export const metadata: Metadata = {
  metadataBase: new URL('https://www.aretifi.com'),
  title: {
    default: 'Aretifi | Free Estimates, Quotes & Invoices for Trade Businesses',
    template: '%s | Aretifi',
  },
  icons: { icon: [{ url: '/app-icon-192.png', type: 'image/png' }], apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Aretifi' },
  description: 'Make professional estimates, quotes, invoices and receipts in minutes. Customers approve online, then you invoice in one click. Free for contractors, cleaners, handymen and trade pros.',
};

export const viewport: Viewport = { themeColor: '#2447ca', width: 'device-width', initialScale: 1 };

const FOOTER: { title: string; links: [string, string][] }[] = [
  {
    title: 'Make',
    links: [
      ['/estimate-maker', 'Estimate maker'],
      ['/quote-maker', 'Quote maker'],
      ['/invoice-maker', 'Invoice maker'],
      ['/receipt-maker', 'Receipt maker'],
    ],
  },
  {
    title: 'Calculators',
    links: [
      ['/tools/concrete-calculator', 'Concrete'],
      ['/tools/square-footage-calculator', 'Square footage'],
      ['/tools/margin-calculator', 'Profit margin'],
      ['/tools/time-card-calculator', 'Time card'],
      ['/tools', 'All free tools'],
    ],
  },
  {
    title: 'Templates',
    links: [
      ['/templates/contractor-estimate-template', 'Contractor estimate'],
      ['/templates/contractor-quote-template', 'Contractor quote'],
      ['/templates/contractor-invoice-template', 'Contractor invoice'],
      ['/templates/handyman-invoice-template', 'Handyman invoice'],
      ['/templates', 'All templates by trade'],
    ],
  },
  { title: 'Legal', links: [['/terms', 'Terms of service'], ['/privacy', 'Privacy policy']] },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased flex flex-col min-h-screen">
        <SiteNav />
        <main className="flex-grow">{children}</main>

        <footer className="no-print bg-blue-950 text-blue-100/75">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 py-14 grid grid-cols-2 md:grid-cols-6 gap-10 text-[15px]">
            <div className="col-span-2">
              <Logo light />
              <p className="mt-4 max-w-xs leading-relaxed">Free estimates, quotes and invoices for trade businesses.</p>
            </div>
            {FOOTER.map((c) => (
              <div key={c.title}>
                <p className="font-bold text-white mb-3">{c.title}</p>
                <ul className="space-y-2.5">
                  {c.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10">
            <p className="max-w-7xl mx-auto px-5 sm:px-6 py-6 text-sm">&copy; {new Date().getFullYear()} Aretifi. All rights reserved.</p>
          </div>
        </footer>
        <Analytics />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
