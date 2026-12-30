import {
  AlertTriangle, BellRing, Calculator, Clock, DraftingCompass, FileCheck2, FilePen, FileText, Images, LayoutList, LucideIcon, Mail, MapPin, MapPinned, Megaphone,
  MessageSquareQuote, Percent, PhoneCall, Receipt, ScanSearch, Store, Tags, UserRound, UsersRound,
} from 'lucide-react';
import { CALCULATORS } from './calculators';

export interface ToolLink {
  href: string;
  title: string;
  body: string;
  icon: LucideIcon;
}

export const MAKERS: ToolLink[] = [
  { href: '/estimate-maker', title: 'Estimate maker', body: 'Price a job while you’re still at the property. The customer can approve it from their phone.', icon: FilePen },
  { href: '/quote-maker', title: 'Quote maker', body: 'Give a fixed price with what’s not included, and let the customer accept it online.', icon: FileCheck2 },
  { href: '/invoice-maker', title: 'Invoice maker', body: 'Bill for the job with your logo, tax, any deposit and your own pay link.', icon: FileText },
  { href: '/receipt-maker', title: 'Receipt maker', body: 'Hand over proof of payment for cash, checks, cards and payment apps.', icon: Receipt },
];

// Its own icon for the odd ones out; the rest share one per group.
const CALC_ICON: Record<string, LucideIcon> = { 'time-card-calculator': Clock };
const calculators = (group: 'Money' | 'Materials' | 'Measuring', icon: LucideIcon): ToolLink[] =>
  CALCULATORS.filter((c) => c.group === group).map((c) => ({ href: `/tools/${c.slug}`, title: c.title, body: c.short, icon: CALC_ICON[c.slug] || icon }));

export const TOOL_GROUPS: { title: string; body: string; tools: ToolLink[] }[] = [
  {
    title: 'Pricing and follow-up',
    body: 'Work out what to charge, then win the job.',
    tools: [
      { href: '/tools/job-pricing-estimator', title: 'Job pricing estimator', body: 'A realistic price range for your trade and zip code.', icon: Tags },
      { href: '/tools/estimate-email', title: 'Estimate follow-up email', body: 'A friendly nudge after you’ve sent a price.', icon: Mail },
      { href: '/tools/payment-reminder', title: 'Payment reminder writer', body: 'Polite wording for an unpaid invoice, from gentle to firm.', icon: BellRing },
    ],
  },
  { title: 'Money calculators', body: 'Rates, margins, tax and hours.', tools: calculators('Money', Percent) },
  { title: 'Material calculators', body: 'How much to order, with waste. Add the result straight to an estimate.', tools: calculators('Materials', Calculator) },
  { title: 'Measuring', body: 'Areas, slopes, stairs and even spacing.', tools: calculators('Measuring', DraftingCompass) },
  {
    title: 'Getting found',
    body: 'Listings, ads and profiles that bring in calls.',
    tools: [
      { href: '/tools/headline-generator', title: 'Ad headline generator', body: 'Six headlines for Marketplace, Kijiji and flyers.', icon: Megaphone },
      { href: '/tools/gbp-description', title: 'Google profile description', body: 'A clear description for your Google Business Profile.', icon: Store },
      { href: '/tools/bio-writer', title: 'Contractor bio writer', body: 'A short and a full bio for profiles and your website.', icon: UserRound },
      { href: '/tools/service-area-writer', title: 'Service area page writer', body: 'Website copy for the towns you cover.', icon: MapPinned },
      { href: '/tools/service-area-checker', title: 'Service area checker', body: 'Which cities are within your drive, biggest first.', icon: MapPin },
      { href: '/tools/before-after-tool', title: 'Before and after maker', body: 'Put two job photos side by side, ready to post.', icon: Images },
    ],
  },
  {
    title: 'Facebook Marketplace',
    body: 'Write listings that read well and stay visible.',
    tools: [
      { href: '/tools/fb-listing-analyzer', title: 'Listing analyzer', body: 'A score, the gaps, and a better version of your listing.', icon: ScanSearch },
      { href: '/tools/shadowban-checker', title: 'Flagged word checker', body: 'Find words that may hold a listing back, with safer swaps.', icon: AlertTriangle },
      { href: '/tools/cross-platform-formatter', title: 'Listing formatter', body: 'One set of details, formatted for three sites.', icon: LayoutList },
    ],
  },
  {
    title: 'Customers and crew',
    body: 'The words for everyday jobs.',
    tools: [
      { href: '/tools/review-response', title: 'Review reply writer', body: 'Replies for five-star praise and tough complaints.', icon: MessageSquareQuote },
      { href: '/tools/voicemail-script', title: 'Voicemail script', body: 'A greeting for when you can’t pick up.', icon: PhoneCall },
      { href: '/tools/job-posting', title: 'Job posting writer', body: 'A help-wanted ad for a crew member or apprentice.', icon: UsersRound },
    ],
  },
];

