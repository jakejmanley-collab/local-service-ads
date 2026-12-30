'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const LINKS = [
  { href: '/estimate-maker', label: 'Estimates' },
  { href: '/quote-maker', label: 'Quotes' },
  { href: '/invoice-maker', label: 'Invoices' },
  { href: '/receipt-maker', label: 'Receipts' },
  { href: '/templates', label: 'Templates' },
  { href: '/tools', label: 'Free tools' },
  { href: '/pro', label: 'Pro' },
  { href: '/account', label: 'Sign in' },
];

export default function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Says "Account" once they've signed in on this device.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setOpen(false);
    try { setSignedIn(Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))); } catch { /* storage is blocked */ }
  }, [path]);
  const name = (l: (typeof LINKS)[number]) => (l.href === '/account' && signedIn ? 'Account' : l.label);

  return (
    <nav className="no-print border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" aria-label="Aretifi home"><Logo /></Link>
        <div className="hidden lg:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path === l.href ? 'page' : undefined}
              className={`px-3 py-2 rounded-lg text-[15px] font-medium transition-colors ${path === l.href ? 'text-blue-700 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
            >
              {name(l)}
            </Link>
          ))}
          <Link href="/estimate-maker" className="btn btn-primary ml-3">Make an estimate</Link>
        </div>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" className="lg:hidden -mr-2 w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100">
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="lg:hidden border-t border-slate-200 bg-white px-4 py-3">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`block px-3 py-3 rounded-lg text-base font-medium ${path === l.href ? 'text-blue-700 bg-blue-50' : 'text-slate-800'}`}>
              {name(l)}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
