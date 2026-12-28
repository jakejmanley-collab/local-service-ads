import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/react';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import './globals.css';

// No site-wide canonical here: each page sets its own. A canonical in the root
// layout made every page point at the homepage, so Google skipped them.
export const metadata: Metadata = {
  metadataBase: new URL('https://www.aretifi.com'),
  title: {
    default: 'Aretifi | Free Estimates & Invoices for Trade Businesses',
    template: '%s | Aretifi',
  },
  description: 'Make professional estimates and invoices in minutes. Customers approve online, then you invoice in one click. Free for contractors, cleaners, handymen and trade pros.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700&family=Roboto:wght@400;700;900&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="bg-slate-50 text-slate-900 antialiased flex flex-col min-h-screen">
        <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex-shrink-0">
                <Link href="/" className="group">
                  <span className="font-black text-2xl tracking-tighter text-slate-900 uppercase italic transition-all group-hover:text-blue-600">
                    ARETIFI
                  </span>
                </Link>
              </div>
              <div className="hidden md:flex space-x-6 items-center">
                <Link href="/invoice-maker" className="text-sm font-medium text-slate-600 hover:text-slate-900">Invoice Maker</Link>
                <Link href="/receipt-maker" className="text-sm font-medium text-slate-600 hover:text-slate-900">Receipt Maker</Link>
                <Link href="/templates" className="text-sm font-medium text-slate-600 hover:text-slate-900">Templates</Link>
                <Link href="/tools" className="text-sm font-medium text-slate-600 hover:text-slate-900">Free Tools</Link>
                <Link href="/estimate-maker" className="bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-bold hover:bg-blue-700 transition-colors">Make an Estimate</Link>
              </div>
              <Link href="/estimate-maker" className="md:hidden bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-bold">Make an Estimate</Link>
            </div>
          </div>
        </nav>
        
        <main className="flex-grow">{children}</main>

        {/* Global Footer */}
        <footer className="bg-slate-950 text-slate-400 py-12 border-t-8 border-slate-900">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
            <div>
              <div className="font-black text-2xl tracking-tighter text-white uppercase italic mb-4">
                ARETIFI
              </div>
              <p className="font-bold">Free estimates and invoices for trade businesses. Look professional, get approved faster, get paid.</p>
            </div>
            
            <div className="flex flex-col space-y-2">
              <h3 className="font-black text-white uppercase tracking-wider mb-2">Make</h3>
              <Link href="/estimate-maker" className="hover:text-white transition-colors">Estimate Maker</Link>
              <Link href="/invoice-maker" className="hover:text-white transition-colors">Invoice Maker</Link>
              <Link href="/receipt-maker" className="hover:text-white transition-colors">Receipt Maker</Link>
              <Link href="/tools/job-pricing-estimator" className="hover:text-white transition-colors">Job Pricing Estimator</Link>
              <Link href="/tools" className="hover:text-white transition-colors">All Free Tools</Link>
            </div>

            {/* Internal Links for SEO Discovery */}
            <div className="flex flex-col space-y-2">
              <h3 className="font-black text-white uppercase tracking-wider mb-2">Templates</h3>
              <Link href="/templates/contractor-estimate-template" className="hover:text-white transition-colors">Contractor Estimate Template</Link>
              <Link href="/templates/contractor-invoice-template" className="hover:text-white transition-colors">Contractor Invoice Template</Link>
              <Link href="/templates/handyman-invoice-template" className="hover:text-white transition-colors">Handyman Invoice Template</Link>
              <Link href="/templates" className="text-blue-500 font-bold hover:text-blue-400 pt-2">All Templates by Trade →</Link>
            </div>

            <div className="flex flex-col space-y-2">
              <h3 className="font-black text-white uppercase tracking-wider mb-2">Legal</h3>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-slate-800 text-xs font-bold text-center">
            &copy; {new Date().getFullYear()} Aretifi. All rights reserved.
          </div>
        </footer>
        <Analytics />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
