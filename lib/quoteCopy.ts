// What makes each trade's quote page its own: why a fixed price suits it, and what to leave out of the price.
export interface QuoteCopy {
  intro: string;
  notIncluded: string[];
  tips: string[];
  sample: string; // pre-filled "Not included & assumptions"
}

export const QUOTE_COPY: Record<string, QuoteCopy> = {
  contractor: {
    intro: 'Homeowners planning a remodel want one number they can plan around. Quote a fixed price when the plans, finishes and access are settled. If walls still have to come open before you know what’s behind them, quote the part you can see and estimate the rest.',
    notIncluded: ['Repairs to framing, plumbing or wiring found once walls are open', 'Fixtures and finishes above the allowance', 'Asbestos, lead or mold testing and removal', 'Moving furniture and storing belongings'],
    tips: ['Put allowances in writing for tile, fixtures and hardware the customer hasn’t chosen.', 'Split a big job into phases and quote each phase.', 'Get your subs’ prices in writing before you fix yours.', 'Keep the end date short when lumber prices are moving.'],
    sample: 'Repairs to hidden damage found after demolition are not included. Assumes existing framing and subfloor are sound.',
  },
  roofing: {
    intro: 'A roof is a big purchase, and most homeowners collect several prices before they choose. A fixed quote that names the shingle, the underlayment and the cleanup makes yours easy to compare. The one thing you can’t see is the decking, so price it by the sheet.',
    notIncluded: ['Rotten or damaged decking, with your price per sheet', 'Extra layers of old shingles beyond the one you counted', 'Gutters, skylights and chimney repairs', 'Interior repairs from old leaks'],
    tips: ['Measure the roof yourself or from a report before you fix the price.', 'State the number of layers you’re tearing off.', 'Write the replacement decking price on the quote, so it isn’t a surprise.', 'Name the warranty that comes from the manufacturer and what you cover yourself.'],
    sample: 'Replacement decking is extra, priced per sheet if needed. Assumes one existing layer of shingles.',
  },
  electrical: {
    intro: 'Panel swaps, EV chargers and fixture installs suit a fixed quote because you know the parts and the hours. Older houses are different. When you can’t tell what’s in the walls, quote the work you can see and say how you’ll price anything else.',
    notIncluded: ['Drywall patching and painting after cable runs', 'Bringing older wiring up to current code', 'Utility company fees', 'Fixtures the customer supplies'],
    tips: ['Open the panel before you quote anything that ties into it.', 'List permit and inspection fees on their own line.', 'Say who books the utility shutoff.', 'Note the fixture height or access gear the price assumes.'],
    sample: 'Drywall repair and painting are not included. Assumes existing wiring is safe to connect to.',
  },
  hvac: {
    intro: 'Replacing a system is a large, one-time cost, so customers want a firm price they can compare or finance. Quote it with the model numbers, the size and what happens to the old unit. Leave repairs you haven’t diagnosed for an estimate.',
    notIncluded: ['Ductwork repairs or changes', 'Electrical upgrades for the new unit', 'Roof, wall or pad work beyond what’s listed', 'Extra refrigerant if a leak is found elsewhere'],
    tips: ['Put the make, model and capacity on the quote so it can be compared fairly.', 'Offer two options as two quotes instead of one confusing page.', 'Say which rebates the customer has to claim themselves.', 'Check electrical and duct condition on the first visit.'],
    sample: 'Ductwork changes and electrical upgrades are not included. Assumes the existing line set and pad can be reused.',
  },
  painting: {
    intro: 'Painting is one of the easiest trades to quote at a fixed price, because you can measure everything before you start. The arguments come from prep. Say how much patching, how many coats, and who moves the couch.',
    notIncluded: ['Repairs to water-damaged or badly cracked walls', 'Moving large furniture', 'Extra coats for a dark-to-light color change', 'Closets, trim and doors unless listed'],
    tips: ['Write the number of coats and the paint line on the quote.', 'List rooms one by one so the customer can add or drop one.', 'Look at the walls in daylight before you fix the price.', 'Set a price now for one extra coat, just in case.'],
    sample: 'Two coats per surface. Closets, large drywall repairs and moving heavy furniture are not included.',
  },
  handyman: {
    intro: 'A list of small jobs is hard for a customer to price in their head. A fixed quote with each task on its own line lets them say yes to the whole list or cross a few off. It also saves you explaining your hourly rate at the door.',
    notIncluded: ['Parts and materials the customer is supplying', 'Extra repairs found while doing a listed task', 'Painting after a repair, unless listed', 'Return visits for jobs added later'],
    tips: ['Ask for photos of every task before you quote.', 'Give each task its own price.', 'Add a trip charge as its own line on short lists.', 'Say how you’ll price “while you’re here” extras.'],
    sample: 'Customer supplies fixtures. Extra repairs found along the way will be priced before any work starts.',
  },
  'lawn-care': {
    intro: 'For a cleanup, a mulch job or a season of mowing, a fixed quote lets the customer budget and lets you plan your route. Walk the property first, because slopes, gates and overgrowth change the hours more than the square footage does.',
    notIncluded: ['Hauling away large limbs or stumps', 'Extra visits after storms or fast growth', 'Irrigation repairs', 'Damage to unmarked sprinkler heads or lines'],
    tips: ['Quote a season as a set number of visits and state the count.', 'Price the first overgrown cut separately.', 'Say what happens to clippings and debris.', 'Give mulch in cubic yards so the customer can compare.'],
    sample: 'Price covers the visits listed. Storm cleanup, stump removal and irrigation repairs are not included.',
  },
};
