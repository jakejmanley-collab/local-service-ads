// Trade-specific estimate, quote, invoice & receipt template pages (/templates/[slug]).
import type { DocKind, LineItem } from '@/lib/docs';

export interface Trade {
  key: string; // url part
  name: string; // "Plumbing"
  pro: string; // "plumber"
  aiTrade: string; // value for the AI trade dropdown
  jobTitle: string;
  items: LineItem[];
  intro: string;
  pricingTips: string[];
  include: string[];
  faqs: { q: string; a: string }[];
  stat?: { text: string; source: string; url: string };
}

export const TRADES: Trade[] = [
  {
    key: 'contractor',
    name: 'Contractor',
    pro: 'contractor',
    aiTrade: 'General Contractor',
    jobTitle: 'Bathroom remodel',
    items: [
      { description: 'Demolition and haul-away of existing tub, tile and vanity', qty: 1, unitPrice: 1200 },
      { description: 'Plumbing rough-in for new shower valve and vanity', qty: 1, unitPrice: 1450 },
      { description: 'Cement board and waterproofing membrane', qty: 1, unitPrice: 850 },
      { description: 'Tile installation, walls and floor (sq ft)', qty: 110, unitPrice: 14 },
      { description: 'Vanity, toilet and fixture install', qty: 1, unitPrice: 900 },
      { description: 'Building permit', qty: 1, unitPrice: 250 },
    ],
    intro:
      'General contractors juggle labor, subs, materials and permits on one job, so the estimate has to show where the money goes. An itemized estimate helps the homeowner compare you fairly with other bids and gives you a clear record of the agreed scope if things change mid-job.',
    pricingTips: [
      'Break big jobs into phases (demo, rough-in, finish) so customers can see progress and you can bill in stages.',
      'List permits and dumpster fees as their own lines. They are real costs customers often forget.',
      'Add an allowance line for items the customer hasn’t picked yet, like tile or fixtures, and say the final price depends on their choice.',
      'Ask for a deposit to book the start date and cover the first round of materials.',
    ],
    include: ['Scope of work for each phase', 'Who supplies which materials', 'Permit and inspection costs', 'Payment schedule tied to milestones', 'How changes will be priced (a short change-order note)'],
    faqs: [
      { q: 'How detailed should a contractor estimate be?', a: 'Detailed enough that another contractor could price the same scope. Split labor, materials, subs and permits, and note anything excluded. Vague estimates lead to disputes when the job changes.' },
      { q: 'Should I bill in stages on bigger jobs?', a: 'For multi-week jobs most contractors bill a deposit up front, then progress payments at milestones like rough-in and completion. Put the schedule on the estimate so it isn’t a surprise.' },
    ],
  },
  {
    key: 'handyman',
    name: 'Handyman',
    pro: 'handyman',
    aiTrade: 'Handyman',
    jobTitle: 'Punch list repairs',
    items: [
      { description: 'Patch and paint drywall holes (up to 6 in), living room', qty: 3, unitPrice: 85 },
      { description: 'Replace bathroom exhaust fan, same size', qty: 1, unitPrice: 225 },
      { description: 'Rehang and adjust sticking interior door', qty: 2, unitPrice: 75 },
      { description: 'Install TV wall mount on drywall (customer supplies mount)', qty: 1, unitPrice: 120 },
      { description: 'Trip charge and materials', qty: 1, unitPrice: 45 },
    ],
    intro:
      'Handyman jobs are usually a list of small tasks, and customers want to see each one priced. A clean, itemized estimate makes a $600 punch list feel reasonable instead of mysterious, and it lets the customer drop or add items without starting over.',
    pricingTips: [
      'Price small tasks as flat rates instead of hourly. Customers accept “$85 per drywall patch” more easily than an open-ended hourly rate.',
      'Set a minimum charge or trip charge so short visits are still worth the drive.',
      'Note when the customer supplies parts, so you aren’t blamed for a part that fails.',
      'Group tasks by room so the customer can follow along on the day.',
    ],
    include: ['Each task on its own line', 'Who supplies parts', 'Minimum or trip charge', 'What happens if hidden damage is found'],
    faqs: [
      { q: 'Should handymen charge hourly or by the job?', a: 'Many handymen quote a flat price per task for common jobs and keep an hourly rate for open-ended work. Flat prices are easier for customers to approve and reward you for working efficiently.' },
      { q: 'Do I need a license to send handyman estimates?', a: 'Rules on which jobs a handyman can do without a contractor license vary by state and by job size. Check your state’s licensing board, and add your license number to the estimate if you have one.' },
    ],
  },
  {
    key: 'plumbing',
    name: 'Plumbing',
    pro: 'plumber',
    aiTrade: 'Plumber',
    jobTitle: 'Water heater replacement',
    items: [
      { description: '40 gal gas water heater, 6-year tank', qty: 1, unitPrice: 1150 },
      { description: 'Labor: remove old heater, install new, test for leaks', qty: 1, unitPrice: 650 },
      { description: 'New gas shutoff valve, flex connector and fittings', qty: 1, unitPrice: 95 },
      { description: 'Expansion tank (required by local code)', qty: 1, unitPrice: 140 },
      { description: 'Haul away and dispose of old tank', qty: 1, unitPrice: 75 },
      { description: 'Permit and inspection', qty: 1, unitPrice: 125 },
    ],
    intro:
      'Plumbing customers are often calling in a hurry, with water on the floor or no hot water. A fast, professional estimate they can approve from their phone helps you win the job before they call the next plumber on the list.',
    pricingTips: [
      'Separate the fixture or equipment price from labor, so customers see you aren’t marking up the part unfairly.',
      'Put code-required extras (expansion tanks, pans, shutoffs) on their own lines and say why they’re needed.',
      'Offer good/better/best options on equipment jobs. Many customers pick the middle option.',
      'Include haul-away and permits so the total doesn’t change on the day.',
    ],
    include: ['Equipment model or size', 'Labor and parts as separate lines', 'Code-required items', 'Permit and haul-away', 'Warranty from the manufacturer, if any'],
    faqs: [
      { q: 'Should plumbers charge a diagnostic or service call fee?', a: 'Many do, and many credit it toward the repair if the customer goes ahead. Whatever you choose, show it as its own line so customers know what they’re paying for.' },
      { q: 'How do I quote an emergency plumbing job?', a: 'Quote what you can see, and note on the estimate that hidden damage found once walls or floors are opened will be priced before more work starts.' },
    ],
    stat: {
      text: 'The median pay for plumbers, pipefitters and steamfitters in the US was $63,800 a year in 2025.',
      source: 'US Bureau of Labor Statistics, Occupational Outlook Handbook',
      url: 'https://www.bls.gov/ooh/construction-and-extraction/plumbers-pipefitters-and-steamfitters.htm',
    },
  },
  {
    key: 'electrical',
    name: 'Electrical',
    pro: 'electrician',
    aiTrade: 'Electrician',
    jobTitle: 'Panel upgrade to 200A',
    items: [
      { description: '200 amp main breaker panel', qty: 1, unitPrice: 650 },
      { description: 'Labor: remove old 100A panel, install and reconnect circuits', qty: 1, unitPrice: 1800 },
      { description: 'New breakers (AFCI/GFCI where required)', qty: 8, unitPrice: 55 },
      { description: 'Grounding and bonding update', qty: 1, unitPrice: 250 },
      { description: 'Permit, inspection and utility coordination', qty: 1, unitPrice: 300 },
    ],
    intro:
      'Electrical work is hard for customers to judge, so a clear estimate builds trust. Spell out the equipment, the labor and the code items, and customers understand why a panel upgrade costs what it does.',
    pricingTips: [
      'Price per device for common jobs (outlets, switches, fixtures) and per project for panels and rewires.',
      'List code-required upgrades separately and explain them in one line each.',
      'Include permit and utility coordination costs. Customers rarely think of them.',
      'Note that existing wiring problems found during the job will be quoted before you fix them.',
    ],
    include: ['Equipment size and type', 'Number of circuits or devices', 'Code-required updates', 'Permit and inspection', 'License number'],
    faqs: [
      { q: 'Should electricians put their license number on estimates?', a: 'Many states require a license number on contracts and advertising for electrical work, and customers look for it. Adding it to every estimate is a simple way to build trust.' },
      { q: 'How do I price small electrical jobs?', a: 'Many electricians use a minimum service charge that covers travel and the first part of the job, then a flat price per device. It keeps small jobs profitable and easy to quote.' },
    ],
    stat: {
      text: 'The median pay for electricians in the US was $63,190 a year in 2025.',
      source: 'US Bureau of Labor Statistics, Occupational Outlook Handbook',
      url: 'https://www.bls.gov/ooh/construction-and-extraction/electricians.htm',
    },
  },
  {
    key: 'hvac',
    name: 'HVAC',
    pro: 'HVAC tech',
    aiTrade: 'HVAC',
    jobTitle: 'AC condenser replacement',
    items: [
      { description: '3-ton 15 SEER2 AC condenser', qty: 1, unitPrice: 3200 },
      { description: 'Labor: remove old unit, set new unit, connect line set', qty: 1, unitPrice: 1400 },
      { description: 'New pad, disconnect and whip', qty: 1, unitPrice: 220 },
      { description: 'Refrigerant charge and system startup test', qty: 1, unitPrice: 350 },
      { description: 'Recover and dispose of old refrigerant and unit', qty: 1, unitPrice: 150 },
      { description: 'Permit', qty: 1, unitPrice: 150 },
    ],
    intro:
      'HVAC replacements are big-ticket jobs where customers get two or three quotes. A neat, itemized estimate with the equipment spelled out makes it easy for them to compare and helps you stand out from a handwritten number.',
    pricingTips: [
      'Offer two or three equipment options on replacements, with efficiency ratings, so the customer chooses rather than shops elsewhere.',
      'List refrigerant, line set and electrical work separately.',
      'Mention any rebates or tax credits as a note, without promising the customer will qualify.',
      'Add a maintenance plan as an optional line. It’s an easy yes after an install.',
    ],
    include: ['Equipment brand, size and efficiency', 'What’s being reused (line set, pad)', 'Refrigerant and startup', 'Permit', 'Manufacturer warranty terms'],
    faqs: [
      { q: 'Should I show equipment and labor separately on HVAC estimates?', a: 'Yes. Customers often research equipment prices online, so showing them separately makes your labor visible and makes the total easier to accept.' },
      { q: 'How long should an HVAC estimate be valid?', a: 'Equipment prices change often, so many HVAC companies keep estimates valid for 15 to 30 days and say so on the estimate.' },
    ],
  },
  {
    key: 'painting',
    name: 'Painting',
    pro: 'painter',
    aiTrade: 'Painter',
    jobTitle: 'Interior repaint, 3 rooms',
    items: [
      { description: 'Prep: move furniture, cover floors, patch nail holes', qty: 3, unitPrice: 120 },
      { description: 'Walls, 2 coats (sq ft of wall area)', qty: 1100, unitPrice: 1.85 },
      { description: 'Ceilings, 1 coat flat white (rooms)', qty: 3, unitPrice: 175 },
      { description: 'Trim and baseboards (linear ft)', qty: 180, unitPrice: 2.25 },
      { description: 'Paint and supplies, premium line', qty: 1, unitPrice: 420 },
    ],
    intro:
      'Painting customers want to know what’s included: how many coats, which surfaces, and who moves the furniture. An itemized painting estimate answers those questions before they ask and makes your price easy to defend against a cheaper bid.',
    pricingTips: [
      'Price walls by square foot and trim by linear foot so the estimate scales with the job.',
      'Show prep as its own line. It’s where most of the time goes and what separates good painters from cheap ones.',
      'Name the paint line and number of coats.',
      'Note color changes from dark to light may need an extra coat.',
    ],
    include: ['Surfaces and rooms included', 'Number of coats', 'Paint brand and sheen', 'Prep and cleanup', 'Who moves furniture'],
    faqs: [
      { q: 'How do painters price a job?', a: 'Most painters price by square foot of wall area, linear foot of trim, or per room, plus materials. Itemizing by surface makes it easy for the customer to add or drop rooms.' },
      { q: 'Should paint be a separate line on the estimate?', a: 'Many painters list paint and supplies separately so customers can see the quality of materials. Others include it in the per-foot price. Either works if the estimate names the paint.' },
    ],
    stat: {
      text: 'The median pay for construction and maintenance painters in the US was $49,400 a year in 2025.',
      source: 'US Bureau of Labor Statistics, Occupational Outlook Handbook',
      url: 'https://www.bls.gov/ooh/construction-and-extraction/painters-construction-and-maintenance.htm',
    },
  },
  {
    key: 'roofing',
    name: 'Roofing',
    pro: 'roofer',
    aiTrade: 'Roofer',
    jobTitle: 'Asphalt shingle re-roof',
    items: [
      { description: 'Tear off existing shingles, 1 layer (squares)', qty: 22, unitPrice: 95 },
      { description: 'Synthetic underlayment and ice & water shield', qty: 22, unitPrice: 60 },
      { description: 'Architectural shingles installed (squares)', qty: 22, unitPrice: 310 },
      { description: 'Drip edge, ridge vent and flashing', qty: 1, unitPrice: 950 },
      { description: 'Replace damaged decking (sheets, if needed)', qty: 4, unitPrice: 85 },
      { description: 'Dumpster and cleanup', qty: 1, unitPrice: 550 },
    ],
    intro:
      'Roofing jobs are expensive and customers are wary of surprises. A detailed estimate priced by the square, with tear-off, materials and cleanup on separate lines, shows you’ve measured properly and makes comparison with other bids simple.',
    pricingTips: [
      'Price by the square (100 sq ft) and show the number of squares measured.',
      'Add a per-sheet price for rotten decking so the customer knows the cost if you find it.',
      'Separate tear-off, underlayment, shingles and flashing.',
      'Include dumpster and cleanup so nothing is added on the day.',
    ],
    include: ['Roof size in squares', 'Number of layers to remove', 'Shingle type and color', 'Decking replacement price', 'Cleanup and disposal'],
    faqs: [
      { q: 'How should a roofing estimate handle rotten decking?', a: 'Give a per-sheet price for decking replacement on the estimate and say it only applies if damaged decking is found after tear-off. Customers accept it more easily when they’ve seen it in advance.' },
      { q: 'What is a square in roofing?', a: 'A square is 100 square feet of roof surface. Roofers price tear-off, underlayment and shingles per square, so showing the number of squares makes the estimate easy to check.' },
    ],
  },
  {
    key: 'lawn-care',
    name: 'Lawn Care',
    pro: 'lawn care pro',
    aiTrade: 'Landscaper / Lawn Care',
    jobTitle: 'Weekly lawn service, season',
    items: [
      { description: 'Weekly mow, trim and blow (visits)', qty: 26, unitPrice: 45 },
      { description: 'Spring cleanup: leaves, debris, bed edging', qty: 1, unitPrice: 225 },
      { description: 'Fertilizer and weed control program (applications)', qty: 4, unitPrice: 65 },
      { description: 'Mulch refresh, front beds (yards installed)', qty: 4, unitPrice: 85 },
      { description: 'Fall cleanup and final mow', qty: 1, unitPrice: 250 },
    ],
    intro:
      'Lawn care is repeat business, so the estimate is really a season plan. Show the visit count and the extras, and customers can see the value of signing up for the whole season instead of calling week to week.',
    pricingTips: [
      'Quote recurring mowing per visit and show the season total.',
      'Add cleanups, aeration and mulch as optional extras the customer can tick.',
      'Price by lot size or time on site, and note that overgrown first cuts cost more.',
      'Offer a small discount for paying the season up front.',
    ],
    include: ['Visit frequency and season dates', 'Per-visit price', 'Optional extras', 'Weather and skip-week policy', 'Payment schedule (monthly or per visit)'],
    faqs: [
      { q: 'How do I price lawn mowing?', a: 'Most lawn care businesses price per visit based on lot size and time on site, then multiply by visits for the season. Showing both the per-visit price and the season total helps customers commit.' },
      { q: 'Should lawn care customers pay monthly?', a: 'Many lawn businesses bill monthly or ask for autopay to smooth out cash flow. Whatever you choose, put it on the estimate so the customer knows before the first visit.' },
    ],
  },
  {
    key: 'cleaning',
    name: 'Cleaning',
    pro: 'cleaner',
    aiTrade: 'House Cleaner',
    jobTitle: 'Deep clean, 3 bed / 2 bath',
    items: [
      { description: 'Deep clean, 3 bedrooms / 2 bathrooms (first visit)', qty: 1, unitPrice: 320 },
      { description: 'Inside oven', qty: 1, unitPrice: 45 },
      { description: 'Inside fridge', qty: 1, unitPrice: 40 },
      { description: 'Interior windows (count)', qty: 12, unitPrice: 6 },
      { description: 'Recurring biweekly clean after first visit', qty: 1, unitPrice: 165 },
    ],
    intro:
      'Cleaning customers want to know exactly what’s included before they let you into their home. A clear estimate listing rooms, add-ons and the recurring price after the first deep clean turns a one-time job into a regular customer.',
    pricingTips: [
      'Price the first deep clean separately from recurring visits. It always takes longer.',
      'List add-ons (oven, fridge, windows, laundry) with their own prices so customers can choose.',
      'Price by bedrooms and bathrooms, or by square footage, and say which you used.',
      'Put your cancellation and lockout policy in the notes.',
    ],
    include: ['Rooms and size of home', 'What’s included in a standard clean', 'Add-ons and their prices', 'Recurring price and frequency', 'Cancellation policy'],
    faqs: [
      { q: 'How do cleaners price a house cleaning job?', a: 'Common methods are a flat price by bedrooms and bathrooms, a price per square foot, or an hourly rate per cleaner. Flat prices are the easiest for customers to approve.' },
      { q: 'Why is the first cleaning more expensive?', a: 'The first visit is usually a deep clean that takes longer. Explaining that on the estimate, with the lower recurring price shown, helps customers say yes to regular service.' },
    ],
  },
  {
    key: 'pressure-washing',
    name: 'Pressure Washing',
    pro: 'pressure washer',
    aiTrade: 'Pressure Washer',
    jobTitle: 'House wash and driveway',
    items: [
      { description: 'Soft wash house exterior, 2 story (sq ft)', qty: 2400, unitPrice: 0.2 },
      { description: 'Surface clean concrete driveway (sq ft)', qty: 800, unitPrice: 0.18 },
      { description: 'Clean front walkway and steps', qty: 1, unitPrice: 75 },
      { description: 'Gutter face brightening (linear ft)', qty: 160, unitPrice: 1 },
    ],
    intro:
      'Pressure washing customers often get quotes from several companies at once. A professional, itemized estimate with square footage shows you measured the job and makes your price easy to compare and approve on the spot.',
    pricingTips: [
      'Price by square foot for houses and flatwork, and by linear foot for gutters and fences.',
      'Offer a bundle discount when customers add a driveway or deck to a house wash.',
      'Note that some stains (rust, oil) may not fully come out.',
      'Mention the water source you need on site.',
    ],
    include: ['Surfaces and square footage', 'Soft wash vs pressure wash', 'Stains that may not come out', 'Water access needed', 'Plant protection'],
    faqs: [
      { q: 'How do I price pressure washing jobs?', a: 'Most pressure washing businesses price houses and concrete by square foot, with a minimum job charge. Showing the measured square footage on the estimate builds trust.' },
      { q: 'Should I promise every stain will come out?', a: 'No. Note on the estimate that rust, oil and some old stains may not fully come out. It sets expectations and avoids disputes.' },
    ],
  },
];

export interface TemplatePage {
  slug: string;
  trade: Trade;
  kind: DocKind;
}

// Only trades people actually search receipts for (Keyword Planner, Dec 2026).
export const RECEIPT_TRADES = ['contractor', 'plumbing', 'cleaning', 'handyman', 'roofing'];

// The same for quotes. Each one needs its own copy in lib/quoteCopy.ts.
export const QUOTE_TRADES = ['contractor', 'roofing', 'electrical', 'hvac', 'painting', 'handyman', 'lawn-care'];

export const kindsFor = (key: string): DocKind[] => [
  'estimate',
  ...(QUOTE_TRADES.includes(key) ? (['quote'] as DocKind[]) : []),
  'invoice',
  ...(RECEIPT_TRADES.includes(key) ? (['receipt'] as DocKind[]) : []),
];

export const TEMPLATE_PAGES: TemplatePage[] = TRADES.flatMap((trade) => kindsFor(trade.key).map((kind) => ({ slug: `${trade.key}-${kind}-template`, trade, kind })));

export function findTemplate(slug: string) {
  return TEMPLATE_PAGES.find((t) => t.slug === slug);
}
