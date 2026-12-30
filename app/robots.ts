import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Shared estimates/invoices hold customer details; admin and account areas aren't for search.
      disallow: ['/d/', '/admin', '/api/', '/dashboard', '/login', '/account', '/stop-reminders', '/checkout', '/premium-', '/success', '/test-templates'],
    },
    sitemap: 'https://www.aretifi.com/sitemap.xml',
    host: 'https://www.aretifi.com',
  };
}
