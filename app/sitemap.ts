import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { TEMPLATE_PAGES } from '@/lib/templates';
import { CALCULATORS } from '@/lib/calculators';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const baseUrl = 'https://www.aretifi.com';

export const revalidate = 86400; // refresh daily so new guides show up

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only this site's guides (the table also holds articles for other sites).
  const { data: articles } = await supabase
    .from('seo_articles')
    .select('slug, created_at')
    .eq('site_tag', 'aretifi');

  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' | 'yearly' = 'monthly') => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const popular = ['google-review-link', 'qr-code-generator', 'timesheet-template', 'work-order-template', 'purchase-order-template', 'cleaning-checklist', 'email-signature'];
  const toolPages = [
    'headline-generator', 'bio-writer', 'review-response', 'estimate-email', 'gbp-description',
    'service-area-writer', 'voicemail-script', 'job-posting', 'fb-listing-analyzer',
    'service-area-checker', 'job-pricing-estimator', 'before-after-tool', 'shadowban-checker',
    'cross-platform-formatter', 'payment-reminder',
  ];

  return [
    page('/', 1, 'weekly'),
    page('/estimate-maker', 0.95, 'weekly'),
    page('/quote-maker', 0.95, 'weekly'),
    page('/invoice-maker', 0.95, 'weekly'),
    page('/receipt-maker', 0.95, 'weekly'),
    page('/pro', 0.8),
    page('/templates', 0.9, 'weekly'),
    ...TEMPLATE_PAGES.map((t) => page(`/templates/${t.slug}`, 0.85)),
    page('/tools', 0.8, 'weekly'),
    ...CALCULATORS.map((c) => page(`/tools/${c.slug}`, 0.85)),
    ...popular.map((t) => page(`/tools/${t}`, 0.85)),
    ...toolPages.map((t) => page(`/tools/${t}`, 0.7)),
    page('/locations', 0.5),
    ...(articles || []).map((a) => ({
      url: `${baseUrl}/guides/${a.slug}`,
      lastModified: new Date(a.created_at),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
    page('/terms', 0.2, 'yearly'),
    page('/privacy', 0.2, 'yearly'),
  ];
}
