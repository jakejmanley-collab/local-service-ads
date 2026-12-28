// One entry per Short. `beats` is what the voice says; make-short.mjs knows what
// to show during each beat. The address is shown on screen, not spoken, because
// text-to-speech mispronounces "aretifi".
const shared = {
  review: 'It drafts the line items with suggested prices. Check them, and change anything you like.',
  names: 'Add your business name and your customer.',
  send: 'Then send it as a link.',
  approve: 'They open it on their phone and tap approve. No printing, no phone tag.',
  cta: "It's free, and there's no sign-up. The address is on your screen.",
};

export const SHORTS = {
  plumbing: {
    trade: 'Plumber',
    job: 'Replace a leaking 40 gallon gas water heater in a garage, haul away the old one, new shutoff valve',
    business: 'Clearwater Plumbing',
    phone: '(555) 555-0123',
    customer: 'Jane Smith',
    beats: {
      hook: 'Plumbers, stop typing up estimates at the kitchen table.',
      describe: 'Pick your trade, and describe the job in plain words.',
      ...shared,
    },
  },
  painting: {
    trade: 'Painter',
    job: 'Paint a 12 by 14 bedroom with 8 foot ceilings, walls and ceiling, two coats, patch small nail holes',
    business: 'Bright Coat Painting',
    phone: '(555) 555-0134',
    customer: 'Mark Lopez',
    beats: {
      hook: 'Painters, here is a room estimate without the spreadsheet.',
      describe: 'Pick your trade, and say what you are painting.',
      ...shared,
    },
  },
  'lawn-care': {
    trade: 'Landscaper / Lawn Care',
    job: 'Spring cleanup on a quarter acre lot, mow, edge, trim six shrubs, and spread three yards of mulch',
    business: 'Green Row Lawn Care',
    phone: '(555) 555-0145',
    customer: 'Dana Wells',
    beats: {
      hook: 'Lawn care pros, send the estimate before you leave the driveway.',
      describe: 'Pick your trade, and describe the yard work.',
      ...shared,
    },
  },
  cleaning: {
    trade: 'House Cleaner',
    job: 'Move-out deep clean of a two bedroom, two bath apartment, inside the oven, fridge and cabinets',
    business: 'Sunny Side Cleaning',
    phone: '(555) 555-0156',
    customer: 'Priya Shah',
    beats: {
      hook: 'House cleaners, stop quoting jobs over text message.',
      describe: 'Pick your trade, and describe the clean.',
      ...shared,
    },
  },
  handyman: {
    trade: 'Handyman',
    job: 'Hang three interior doors, fix a sticking window, and replace a bathroom faucet',
    business: 'Fix-It Fred',
    phone: '(555) 555-0167',
    customer: 'Chris Young',
    beats: {
      hook: 'Handymen, turn a list of odd jobs into one clean estimate.',
      describe: 'Pick your trade, and list the jobs in plain words.',
      ...shared,
    },
  },
};
