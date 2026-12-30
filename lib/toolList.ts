import {
  AlertTriangle, BellRing, BrickWall, Calculator, Car, ClipboardCheck, ClipboardList, Clock, DraftingCompass, Leaf, PackageCheck, PenLine, QrCode, Ruler, Star, FileCheck2, FilePen, FileText, Images, LayoutList, LucideIcon, Mail, MapPin, MapPinned, Megaphone,
  MessageSquareQuote, Percent, PhoneCall, Receipt, ScanSearch, Store, Tags, UserRound, UsersRound,
} from 'lucide-react';
import { CALCULATORS, CalcGroup } from './calculators';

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
const CALC_ICON: Record<string, LucideIcon> = { 'time-card-calculator': Clock, 'overtime-calculator': Clock, 'mileage-calculator': Car, 'feet-and-inches-calculator': Ruler, 'mm-to-inches-calculator': Ruler };
const calculators = (group: CalcGroup, icon: LucideIcon): ToolLink[] =>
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
  {
    title: 'Crew and supplies',
    body: 'Sheets for the crew, the supplier and the shop. Fill in and print.',
    tools: [
      { href: '/tools/work-order-template', title: 'Work order template', body: 'Address, tasks and materials on one page for the crew.', icon: ClipboardList },
      { href: '/tools/timesheet-template', title: 'Timesheet template', body: 'A weekly sheet that adds up the hours. Prints blank too.', icon: Clock },
      { href: '/tools/purchase-order-template', title: 'Purchase order template', body: 'Order from a supplier with the totals worked out.', icon: PackageCheck },
      { href: '/tools/cleaning-checklist', title: 'House cleaning checklist', body: 'Room by room, for regular, deep and move-out cleans.', icon: ClipboardCheck },
    ],
  },
  { title: 'Money calculators', body: 'Rates, pay, fees, tax and hours.', tools: calculators('Money', Percent) },
  { title: 'Concrete, brick and paving', body: 'How much to order, with waste. Add the result straight to an estimate.', tools: calculators('Concrete, brick and paving', BrickWall) },
  { title: 'Yard and landscaping', body: 'Stone, soil, sod and seed for the area you measured.', tools: calculators('Yard and landscaping', Leaf) },
  { title: 'Building materials', body: 'Boards, sheets, paint and coverings, inside and out.', tools: calculators('Building materials', Calculator) },
  { title: 'Measuring', body: 'Areas, tape measure math, slopes and even spacing.', tools: calculators('Measuring', DraftingCompass) },
  {
    title: 'Getting found',
    body: 'Listings, ads and profiles that bring in calls.',
    tools: [
      { href: '/tools/google-review-link', title: 'Google review link and QR code', body: 'A card to print and a message to send after the job.', icon: Star },
      { href: '/tools/qr-code-generator', title: 'QR code generator', body: 'For trucks, yard signs and cards. It never expires.', icon: QrCode },
      { href: '/tools/email-signature', title: 'Email signature maker', body: 'Your name, number and license, ready to paste.', icon: PenLine },
      { href: '/tools/headline-generator', title: 'Ad headline generator', body: 'Six headlines for Marketplace, Kijiji and flyers.', icon: Megaphone },
      { href: '/tools/gbp-description', title: 'Google profile description', body: 'A clear description for your Google Business Profile.', icon: Store },
      { href: '/tools/bio-writer', title: 'Contractor bio writer', body: 'A short and a full bio for profiles and your website.', icon: UserRound },
      { href: '/tools/service-area-writer', title: 'Service area page writer', body: 'Website copy for the towns you cover.', icon: MapPinned },
      { href: '/tools/service-area-checker', title: 'Service area checker', body: 'The towns within your drive, and how far each one is.', icon: MapPin },
      { href: '/tools/before-after-tool', title: 'Before and after maker', body: 'Put two job photos side by side, ready to post.', icon: Images },
    ],
  },
  {
    title: 'Facebook Marketplace',
    body: 'Write listings that read well and stay visible.',
    tools: [
      { href: '/tools/fb-listing-analyzer', title: 'Listing analyzer', body: 'A score, the gaps, and a rewrite to finish off.', icon: ScanSearch },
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

