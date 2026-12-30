import type { MetadataRoute } from 'next';

// Lets phones add Aretifi to the home screen and open it like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Aretifi: Estimates & Invoices',
    short_name: 'Aretifi',
    description: 'Estimates, quotes, invoices and receipts for trade businesses.',
    start_url: '/estimate-maker?from=app',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#2447ca',
    icons: [
      { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/app-icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'New estimate', url: '/estimate-maker' },
      { name: 'New quote', url: '/quote-maker' },
      { name: 'New invoice', url: '/invoice-maker' },
    ],
  };
}
