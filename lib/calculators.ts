// Free calculators. Every one is plain math in the browser, so they cost nothing to run.
export type FieldType = 'number' | 'select' | 'time';
export interface Field {
  id: string;
  label: string;
  unit?: string;
  type?: FieldType;
  options?: { value: string; label: string }[];
  initial: string;
  hint?: string;
  min?: number; // smallest number allowed (default 0)
  max?: number;
}
export interface Row { label: string; value: string }
export interface Result {
  headline: string;
  headlineLabel: string;
  rows: Row[];
  /** Offered as a line on an estimate: quantity and description. The visitor adds the price. */
  item?: { description: string; quantity: number; unitPrice?: number };
  warning?: string;
}
export interface Source { text: string; label: string; url: string }
export interface Calculator {
  slug: string;
  title: string; // page heading
  metaTitle: string;
  description: string;
  short: string;
  group: 'Money' | 'Materials' | 'Measuring';
  intro: string;
  fields: Field[];
  calc: (v: Record<string, number>, raw: Record<string, string>) => Result | string; // a string is a message to show instead
  how: string[]; // the formula in plain words
  faqs: { q: string; a: string }[];
  source?: Source;
}

const n = (x: number, d = 1) => x.toLocaleString('en-US', { maximumFractionDigits: d });
const usd = (x: number) => x.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
/** Round up, ignoring floating-point dust (0.1 + 0.2 style). */
const up = (x: number) => Math.ceil(x - 1e-9);
const s = (count: number, one: string, many = one + 's') => `${n(count, 2)} ${count === 1 ? one : many}`;

const f = (id: string, label: string, unit: string, initial: string, extra: Partial<Field> = {}): Field => ({ id, label, unit, initial, ...extra });
const waste = (initial = '10') => f('waste', 'Extra for waste', '%', initial, { max: 100 });
const LEN = f('length', 'Length', 'ft', '20');
const WID = f('width', 'Width', 'ft', '10');

const QUIKRETE: Source = {
  text: 'Quikrete’s data sheet lists about 0.45 cubic feet from a 60 lb bag of concrete mix and 0.60 cubic feet from an 80 lb bag.',
  label: 'Quikrete Concrete Mix No. 1101 data sheet',
  url: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
};
const OWENS: Source = {
  text: 'Owens Corning says laminate shingles generally come three bundles to the square, and to add 10% to 15% for waste.',
  label: 'Owens Corning, roof measuring guide',
  url: 'https://www.owenscorning.com/roofing/tools/diy-roofing',
};
const SHERWIN: Source = {
  text: 'Sherwin-Williams says a gallon of paint typically covers about 350 to 400 square feet.',
  label: 'Sherwin-Williams paint calculator',
  url: 'https://www.sherwin-williams.com/en-us/color/color-tools/paint-calculator',
};
const LATE: Source = {
  text: '59% of US small businesses have invoices more than 30 days overdue, so a thin margin can run out before the money arrives.',
  label: 'Intuit QuickBooks, 2026 Small Business Late Payments Report',
  url: 'https://quickbooks.intuit.com/r/small-business-data/small-business-late-payments-report-2026/',
};

function bulk(name: string, bagCuFt: number, byWeight = false) {
  return (v: Record<string, number>): Result => {
    const cuFt = v.length * v.width * (v.depth / 12) * (1 + v.waste / 100);
    const yd = cuFt / 27;
    const rows: Row[] = [
      { label: 'Area', value: `${n(v.length * v.width)} sq ft` },
      { label: 'Volume', value: `${n(cuFt)} cu ft` },
      { label: `${bagCuFt} cu ft bags`, value: n(up(cuFt / bagCuFt), 0) },
    ];
    if (byWeight) rows.push({ label: 'Rough weight', value: `${n(yd * v.density, 1)} tons` });
    return { headline: `${n(yd, 2)} cubic yard${n(yd, 2) === '1' ? '' : 's'}`, headlineLabel: `${name} to order`, rows, item: { description: `${name}, cubic yards (${n(v.length * v.width)} sq ft at ${n(v.depth)} in)`, quantity: Math.round(yd * 100) / 100 } };
  };
}

export const CALCULATORS: Calculator[] = [
  {
    slug: 'concrete-calculator', group: 'Materials', title: 'Concrete calculator', metaTitle: 'Concrete Calculator: Yards & Bags for Slabs, Footings',
    description: 'Work out cubic yards of concrete and how many 60 lb or 80 lb bags you need for a slab, footing or pad, with waste included.', short: 'Cubic yards and bags for slabs, pads and footings.',
    intro: 'Enter the size of the slab, pad or footing. You get cubic yards for a ready-mix truck and the bag count if you’re mixing it yourself.',
    fields: [LEN, WID, f('depth', 'Thickness', 'in', '4'), f('count', 'How many the same', '', '1', { min: 1 }), waste()],
    calc: (v) => {
      const cuFt = v.length * v.width * (v.depth / 12) * v.count * (1 + v.waste / 100); const yd = cuFt / 27;
      return { headline: `${n(yd, 2)} cubic yard${n(yd, 2) === '1' ? '' : 's'}`, headlineLabel: 'Concrete to order', rows: [{ label: 'Volume', value: `${n(cuFt)} cu ft` }, { label: '80 lb bags', value: n(up(cuFt / 0.6), 0) }, { label: '60 lb bags', value: n(up(cuFt / 0.45), 0) }], item: { description: `Concrete, cubic yards (${n(v.length)} x ${n(v.width)} ft, ${n(v.depth)} in thick)`, quantity: Math.round(yd * 100) / 100 } };
    },
    how: ['Length x width x thickness (in feet) gives cubic feet.', 'Divide by 27 to get cubic yards.', 'Divide cubic feet by 0.60 for 80 lb bags, or 0.45 for 60 lb bags, and round up.'],
    faqs: [
      { q: 'How many 80 lb bags of concrete are in a yard?', a: '45. A cubic yard is 27 cubic feet, and an 80 lb bag makes about 0.60 cubic feet.' },
      { q: 'How much extra concrete should I order?', a: '10% is a common allowance for uneven ground, spills and forms that bow. Running short halfway through a pour is worse than having some left.' },
      { q: 'Does this work out the thickness or steel I need?', a: 'No. It only works out the amount. Thickness, reinforcement and footing depth depend on the load, the soil and your local code.' },
    ],
    source: QUIKRETE,
  },
  {
    slug: 'square-footage-calculator', group: 'Measuring', title: 'Square footage calculator', metaTitle: 'Square Footage Calculator (Feet & Inches)',
    description: 'Get square footage from feet and inches for rectangles, triangles and circles. Add a price per square foot to total the job.', short: 'Area of a room, wall or yard, with a price per square foot.',
    intro: 'Pick a shape and enter the measurements. Add your price per square foot and you’ll get a total for the job.',
    fields: [
      { id: 'shape', label: 'Shape', type: 'select', initial: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'tri', label: 'Triangle' }, { value: 'circle', label: 'Circle' }] },
      f('lf', 'Length, base or diameter', 'ft', '12'), f('li', 'plus inches', 'in', '0'), f('wf', 'Width or height', 'ft', '10', { hint: 'Not used for a circle' }), f('wi', 'plus inches', 'in', '0'), f('count', 'How many the same', '', '1', { min: 1 }), f('price', 'Price per sq ft (optional)', '$', '0'),
    ],
    calc: (v, r) => {
      const a = v.lf + v.li / 12, b = v.wf + v.wi / 12;
      const one = r.shape === 'circle' ? Math.PI * (a / 2) ** 2 : r.shape === 'tri' ? (a * b) / 2 : a * b; const area = one * v.count;
      const rows: Row[] = [{ label: 'Square yards', value: n(area / 9, 2) }, { label: 'Square meters', value: n(area * 0.09290304, 2) }];
      if (v.price) rows.push({ label: 'Total price', value: usd(area * v.price) });
      return { headline: `${n(area, 2)} sq ft`, headlineLabel: 'Total area', rows, item: { description: 'Work priced per sq ft', quantity: Math.round(area * 100) / 100, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Rectangle: length x width.', 'Triangle: base x height, then halve it.', 'Circle: half the diameter, squared, times 3.1416.'],
    faqs: [
      { q: 'How do I measure an L-shaped room?', a: 'Split it into two rectangles, work out each one, and add them together.' },
      { q: 'How do I turn inches into feet?', a: 'Divide by 12. So 6 inches is 0.5 feet. This calculator does it for you.' },
    ],
  },
  {
    slug: 'margin-calculator', group: 'Money', title: 'Profit margin calculator', metaTitle: 'Margin Calculator: Price, Profit & Markup for Contractors',
    description: 'Enter your job cost and the margin you want. See the price to charge, your profit and the matching markup.', short: 'The price to charge for the margin you want.',
    intro: 'Enter what the job costs you and the margin you want to keep. You get the price to charge, and the markup that gets you there.',
    fields: [f('cost', 'Your total cost for the job', '$', '1000', { hint: 'Labor, materials, subs and overhead' }), f('margin', 'Margin you want', '%', '30', { max: 99 })],
    calc: (v) => {
      const price = v.cost / (1 - v.margin / 100);
      return { headline: usd(price), headlineLabel: 'Price to charge', rows: [{ label: 'Profit', value: usd(price - v.cost) }, { label: 'Same thing as a markup', value: `${n((v.margin / (100 - v.margin)) * 100)}%` }], item: { description: 'Labor and materials', quantity: 1, unitPrice: Math.round(price * 100) / 100 } };
    },
    how: ['Take the margin away from 100%. A 30% margin leaves 70%.', 'Divide your cost by that number: $1,000 ÷ 0.70 = $1,428.57.', 'Profit is the price minus your cost.'],
    faqs: [
      { q: 'What’s the difference between margin and markup?', a: 'Margin is profit as a share of the price. Markup is profit as a share of your cost. A 30% margin is the same as a 42.9% markup.' },
      { q: 'Why can’t I just add 30% to my cost?', a: 'Adding 30% to $1,000 gives $1,300. The $300 profit is only 23% of the price, so you’d fall short of a 30% margin.' },
    ],
    source: LATE,
  },
  {
    slug: 'markup-calculator', group: 'Money', title: 'Markup calculator', metaTitle: 'Markup Calculator for Contractors (With Margin)',
    description: 'Add a markup to materials, subs or a whole job. See the selling price, your profit and the real margin.', short: 'Add a markup to materials and see your real margin.',
    intro: 'Enter a cost and your markup. You get the price, the profit, and the margin you’re really making.',
    fields: [f('cost', 'Your cost', '$', '500'), f('markup', 'Markup', '%', '25')],
    calc: (v) => {
      const price = v.cost * (1 + v.markup / 100);
      return { headline: usd(price), headlineLabel: 'Price to charge', rows: [{ label: 'Profit', value: usd(price - v.cost) }, { label: 'Same thing as a margin', value: `${n((v.markup / (100 + v.markup)) * 100)}%` }], item: { description: 'Materials', quantity: 1, unitPrice: Math.round(price * 100) / 100 } };
    },
    how: ['Multiply the cost by the markup to get your profit.', 'Add that to the cost for the price.', 'Profit divided by price is your margin.'],
    faqs: [
      { q: 'What does a 50% markup work out to as a margin?', a: '33.3%. On a $100 cost you charge $150, and $50 is a third of $150.' },
      { q: 'Should I show my markup to the customer?', a: 'That’s up to you. Many contractors show one price per line and keep the markup in their own notes.' },
    ],
    source: LATE,
  },
  {
    slug: 'hourly-rate-calculator', group: 'Money', title: 'Contractor hourly rate calculator', metaTitle: 'Contractor Hourly Rate Calculator: What to Charge',
    description: 'Work out the hourly rate you need from the pay you want, your overhead and the hours you can actually bill.', short: 'What to charge per hour to cover pay and overhead.',
    intro: 'Not every hour you work gets billed. This works backwards from what you want to earn and what the business costs to run.',
    fields: [f('pay', 'Pay you want per year', '$', '70000'), f('overhead', 'Overhead per year', '$', '25000', { hint: 'Truck, insurance, tools, phone, software' }), f('weeks', 'Weeks worked per year', '', '48', { max: 52 }), f('hours', 'Billable hours per week', '', '28', { max: 168, hint: 'Leave out driving, quoting and paperwork' }), f('profit', 'Profit on top', '%', '10', { max: 90 })],
    calc: (v) => {
      const h = v.weeks * v.hours; if (!h) return 'Enter some weeks and billable hours first.';
      const cost = (v.pay + v.overhead) / h, rate = cost / (1 - v.profit / 100);
      return { headline: `${usd(rate)} an hour`, headlineLabel: 'Rate to charge', rows: [{ label: 'Billable hours a year', value: n(h, 0) }, { label: 'Just to break even', value: `${usd(cost)} an hour` }, { label: 'Billed per year', value: usd(rate * h) }], item: { description: 'Labor, per hour', quantity: 1, unitPrice: Math.round(rate * 100) / 100 } };
    },
    how: ['Add the pay you want to your yearly overhead.', 'Divide by the hours you can bill in a year.', 'Divide again to leave your profit margin on top.'],
    faqs: [
      { q: 'How many hours can I really bill?', a: 'Fewer than you work. Count last month’s billed hours and use that, not 40 a week.' },
      { q: 'Does the pay figure include tax?', a: 'Enter your pay before tax. If you pay your own payroll or self-employment taxes, add them to overhead.' },
    ],
    source: LATE,
  },
  {
    slug: 'sales-tax-calculator', group: 'Money', title: 'Sales tax calculator', metaTitle: 'Sales Tax Calculator: Add or Take Out Tax',
    description: 'Add sales tax to a price or take it back out of a total. Enter your own local rate.', short: 'Add tax to a price, or take it out of a total.',
    intro: 'Enter an amount and your local rate. You can add the tax on, or work out how much of a total was tax.',
    fields: [{ id: 'mode', label: 'What do you want to do?', type: 'select', initial: 'add', options: [{ value: 'add', label: 'Add tax to a price' }, { value: 'remove', label: 'Take tax out of a total' }] }, f('amount', 'Amount', '$', '250'), f('rate', 'Your tax rate', '%', '8.25', { max: 100 })],
    calc: (v, r) => {
      const net = r.mode === 'remove' ? v.amount / (1 + v.rate / 100) : v.amount, tax = net * (v.rate / 100);
      return { headline: r.mode === 'remove' ? usd(net) : usd(net + tax), headlineLabel: r.mode === 'remove' ? 'Price before tax' : 'Total with tax', rows: [{ label: 'Before tax', value: usd(net) }, { label: 'Tax', value: usd(tax) }, { label: 'With tax', value: usd(net + tax) }] };
    },
    how: ['To add tax: price x rate, added to the price.', 'To take it out: total ÷ (1 + rate). At 8.25%, divide by 1.0825.'],
    faqs: [
      { q: 'What rate should I use?', a: 'The one for the place the sale is taxed. Your state, province or local tax office publishes it.' },
      { q: 'Do I charge sales tax on labor?', a: 'It depends where you are and what the work is. Check with your tax office or an accountant before you bill it.' },
    ],
  },
  {
    slug: 'time-card-calculator', group: 'Money', title: 'Time card calculator', metaTitle: 'Time Card Calculator With Lunch Break & Pay',
    description: 'Add up a week of hours from start and finish times, take off breaks and work out the pay. Free, no signup.', short: 'Add up a week of hours, minus breaks, with pay.',
    intro: 'Type the start and finish time for each day worked. Leave days off blank.',
    fields: [
      ...['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].flatMap((d, i): Field[] => [
        { id: `s${i}`, label: `${d} start`, type: 'time', initial: i < 5 ? '08:00' : '' }, { id: `e${i}`, label: `${d} finish`, type: 'time', initial: i < 5 ? '16:30' : '' }]),
      f('brk', 'Unpaid break per day', 'min', '30'), f('rate', 'Hourly pay (optional)', '$', '0'),
    ],
    calc: (v, r) => {
      let total = 0; const rows: Row[] = []; let short = false;
      ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].forEach((d, i) => {
        if (!r[`s${i}`] || !r[`e${i}`]) return;
        const m = (t: string) => { const [h, x] = t.split(':').map(Number); return h * 60 + x; };
        let mins = m(r[`e${i}`]) - m(r[`s${i}`]); if (mins < 0) mins += 1440; // finished after midnight
        if (mins < v.brk) short = true; mins = Math.max(0, mins - v.brk); total += mins; rows.push({ label: d, value: `${Math.floor(mins / 60)}h ${mins % 60}m` });
      });
      if (!rows.length) return 'Enter a start and finish time for at least one day.';
      rows.push({ label: 'As a decimal', value: `${n(total / 60, 2)} hours` }); if (v.rate) rows.push({ label: 'Pay before tax and overtime', value: usd((total / 60) * v.rate) });
      return { headline: `${Math.floor(total / 60)}h ${total % 60}m`, headlineLabel: 'Hours this week', rows, item: { description: 'Labor, hours', quantity: Math.round((total / 60) * 100) / 100 }, ...(short ? { warning: 'One day is shorter than the break, so it counts as zero.' } : {}) };
    },
    how: ['Finish time minus start time, minus the break, for each day.', 'If the finish is earlier than the start, it counts as after midnight.', 'Minutes ÷ 60 gives decimal hours for payroll.'],
    faqs: [
      { q: 'Does it work out overtime?', a: 'No. Overtime rules differ by place and by job, so it adds up the hours and leaves the overtime rate to you.' },
      { q: 'How do I turn minutes into decimal hours?', a: 'Divide by 60. So 45 minutes is 0.75 hours, and 7h 45m is 7.75.' },
    ],
  },
  {
    slug: 'gravel-calculator', group: 'Materials', title: 'Gravel calculator', metaTitle: 'Gravel Calculator: Cubic Yards & Tons',
    description: 'Find how many cubic yards and tons of gravel you need for a driveway, path or base, by length, width and depth.', short: 'Cubic yards and tons for driveways and paths.',
    intro: 'Enter the area and how deep you want the gravel. Suppliers sell by the yard or the ton, so you get both.',
    fields: [LEN, WID, f('depth', 'Depth', 'in', '4'), f('density', 'Tons per cubic yard', '', '1.4', { hint: 'Ask your supplier. 1.4 is a common planning figure.' }), waste()],
    calc: bulk('Gravel', 0.5, true),
    how: ['Length x width x depth (in feet) gives cubic feet.', 'Divide by 27 for cubic yards.', 'Multiply yards by your supplier’s tons per yard for weight.'],
    faqs: [
      { q: 'How much does a yard of gravel weigh?', a: 'Around 1.4 tons is a common planning figure. It changes with the stone and how wet it is, so use your supplier’s number if you have it.' },
      { q: 'How far does one cubic yard go?', a: '81 square feet at 4 inches deep, or 162 square feet at 2 inches, before compaction.' },
    ],
  },
  {
    slug: 'mulch-calculator', group: 'Materials', title: 'Mulch calculator', metaTitle: 'Mulch Calculator: Cubic Yards & Bags',
    description: 'Work out how many cubic yards or 2 cubic foot bags of mulch you need for your beds, by area and depth.', short: 'Cubic yards or bags for garden beds.',
    intro: 'Enter the size of the bed and how deep you want the mulch. You get yards for a bulk delivery and bags for the store.',
    fields: [LEN, WID, f('depth', 'Depth', 'in', '3'), waste('5')],
    calc: bulk('Mulch', 2),
    how: ['Square feet x depth in inches ÷ 324 gives cubic yards.', 'Multiply yards by 13.5 for 2 cubic foot bags.'],
    faqs: [
      { q: 'How many bags of mulch are in a yard?', a: '13.5 bags of 2 cubic feet, so buy 14.' },
      { q: 'What about beds that aren’t rectangles?', a: 'Break them into rough rectangles, or use the square footage calculator, then enter the area as the length and 1 as the width.' },
    ],
    source: { text: 'Area in square feet x depth in inches ÷ 324 gives cubic yards. At 3 inches deep, a yard covers 108 square feet.', label: 'University of California Agriculture and Natural Resources', url: 'https://ucanr.edu/media/237272' },
  },
  {
    slug: 'topsoil-calculator', group: 'Materials', title: 'Topsoil calculator', metaTitle: 'Topsoil Calculator: How Many Yards Do I Need?',
    description: 'Find how many cubic yards of topsoil you need for a lawn, bed or raised planter, by area and depth.', short: 'Cubic yards for lawns, beds and planters.',
    intro: 'Enter the area and depth. Soil settles, so there’s an allowance built in that you can change.',
    fields: [LEN, WID, f('depth', 'Depth', 'in', '4'), waste('15')],
    calc: bulk('Topsoil', 0.75),
    how: ['Length x width x depth (in feet) gives cubic feet.', 'Divide by 27 for cubic yards.', 'Add an allowance for settling.'],
    faqs: [
      { q: 'How far does a yard of topsoil go?', a: '324 square feet at 1 inch, 81 square feet at 4 inches, or 54 square feet at 6 inches.' },
      { q: 'Should I buy bags or bulk?', a: 'A yard is 36 bags of 0.75 cubic feet, so bulk usually makes sense once you need about a yard. Compare prices with delivery included.' },
    ],
    source: { text: 'Area in square feet x depth in inches ÷ 324 gives cubic yards of soil, compost or mulch.', label: 'University of California Agriculture and Natural Resources', url: 'https://ucanr.edu/media/237272' },
  },
  {
    slug: 'paint-calculator', group: 'Materials', title: 'Paint calculator', metaTitle: 'Paint Calculator: Gallons for Walls & Ceilings',
    description: 'Work out how many gallons of paint a room needs from its size, coats, doors and windows.', short: 'Gallons for walls and ceilings, minus doors and windows.',
    intro: 'Enter the room size and how many coats. Doors and windows are taken off for you.',
    fields: [f('length', 'Room length', 'ft', '14'), f('width', 'Room width', 'ft', '12'), f('height', 'Wall height', 'ft', '8'), f('doors', 'Doors', '', '1', { hint: '20 sq ft each' }), f('windows', 'Windows', '', '2', { hint: '15 sq ft each' }), f('coats', 'Coats', '', '2', { min: 1 }), f('cover', 'Coverage per gallon', 'sq ft', '350', { min: 1, hint: 'It’s on the can' }), { id: 'ceiling', label: 'Paint the ceiling too?', type: 'select', initial: 'no', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }] }],
    calc: (v, r) => {
      const walls = Math.max(0, 2 * (v.length + v.width) * v.height - v.doors * 20 - v.windows * 15), ceil = r.ceiling === 'yes' ? v.length * v.width : 0;
      const wg = (walls * v.coats) / v.cover, cg = (ceil * v.coats) / v.cover;
      return { headline: s(up(wg) + up(cg), 'gallon'), headlineLabel: 'Paint to buy', rows: [{ label: 'Wall area', value: `${n(walls)} sq ft` }, { label: 'Wall paint', value: `${n(wg, 2)} gal, buy ${up(wg)}` }, ...(ceil ? [{ label: 'Ceiling paint', value: `${n(cg, 2)} gal, buy ${up(cg)}` }] : [])], item: { description: `Paint, gallons (${n(walls + ceil)} sq ft, ${n(v.coats)} coat${v.coats === 1 ? '' : 's'})`, quantity: up(wg) + up(cg) } };
    },
    how: ['Add up the four walls: twice the length plus width, times the height.', 'Take off doors and windows.', 'Multiply by coats, divide by coverage and round up.'],
    faqs: [
      { q: 'How much does a gallon cover?', a: '350 to 400 square feet per coat is typical on smooth walls. Rough or bare surfaces take more, so check the can.' },
      { q: 'Does this include primer?', a: 'No. Work primer out as one extra coat with its own coverage number.' },
    ],
    source: SHERWIN,
  },
  {
    slug: 'stair-calculator', group: 'Measuring', title: 'Stair calculator', metaTitle: 'Stair Calculator: Rise, Run & Stringer Length',
    description: 'Find the number of steps, exact riser height, total run and stringer length from your floor-to-floor height.', short: 'Steps, riser height, total run and stringer length.',
    intro: 'Measure from finished floor to finished floor. You get equal risers, the total run and the stringer length along the slope.',
    fields: [f('rise', 'Total rise', 'in', '108', { min: 1 }), f('max', 'Tallest riser allowed', 'in', '7.75', { min: 4, max: 12, hint: 'Check your local code' }), f('tread', 'Tread depth (run per step)', 'in', '10', { min: 1 })],
    calc: (v) => {
      const risers = up(v.rise / v.max), riser = v.rise / risers, treads = Math.max(0, risers - 1), run = treads * v.tread;
      return { headline: s(risers, 'riser'), headlineLabel: 'Steps up', rows: [{ label: 'Each riser', value: `${n(riser, 3)} in` }, { label: 'Treads', value: n(treads, 0) }, { label: 'Total run', value: `${n(run, 2)} in (${n(run / 12, 2)} ft)` }, { label: 'Stringer length, about', value: `${n(Math.hypot(v.rise, run) / 12, 2)} ft` }], warning: v.tread < 10 || v.max > 7.75 ? 'That’s outside the usual 7¾ in riser and 10 in tread limits for homes. Check your local code.' : undefined };
    },
    how: ['Divide the total rise by the tallest riser allowed and round up.', 'Divide the rise by that number for equal risers.', 'There’s one tread fewer than risers when the top step is the floor.'],
    faqs: [
      { q: 'How tall can a step be?', a: 'The model code for US homes allows risers up to 7¾ inches and asks for treads of at least 10 inches. States and cities change this, so check with your building department.' },
      { q: 'Is the stringer length what I should buy?', a: 'Buy longer. The figure is the straight line along the slope, so allow for the end cuts.' },
      { q: 'Does this check that my stairs are safe or legal?', a: 'No. It’s only the layout math. Headroom, handrails, stringer strength and local rules still need checking.' },
    ],
    source: { text: 'The International Residential Code sets a maximum riser height of 7¾ inches for homes, and some states change it.', label: 'IRC R311.7.5.1 as adopted in South Carolina, Cornell Law School', url: 'https://www.law.cornell.edu/regulations/south-carolina/R-8-1210' },
  },
  {
    slug: 'roofing-calculator', group: 'Materials', title: 'Roofing calculator', metaTitle: 'Roofing Calculator: Squares & Bundles by Pitch',
    description: 'Turn a building footprint and roof pitch into roofing squares and shingle bundles, with waste included.', short: 'Squares and bundles from the footprint and pitch.',
    intro: 'Enter the footprint including overhangs and the pitch. It works for simple gable and hip roofs where every side has the same slope.',
    fields: [f('length', 'Length with overhangs', 'ft', '40'), f('width', 'Width with overhangs', 'ft', '30'), f('pitch', 'Pitch (rise in 12)', '/12', '6', { max: 24 }), waste('15'), f('bundles', 'Bundles per square', '', '3', { min: 1, hint: 'It’s on the wrapper' })],
    calc: (v) => {
      const area = v.length * v.width * Math.hypot(12, v.pitch) / 12, sq = (area / 100) * (1 + v.waste / 100);
      return { headline: `${n(sq, 1)} squares`, headlineLabel: 'Shingles to order', rows: [{ label: 'Roof surface', value: `${n(area, 0)} sq ft` }, { label: 'Bundles', value: n(up(sq * v.bundles), 0) }], item: { description: `Roofing, squares (${n(v.pitch)}/12 pitch)`, quantity: Math.round(sq * 10) / 10 } };
    },
    how: ['Footprint x slope factor gives the real roof surface.', 'The slope factor for 6/12 is 1.118.', 'Divide by 100 for squares, add waste, then multiply by bundles per square.'],
    faqs: [
      { q: 'How many bundles are in a square?', a: 'Three for most laminate shingles. Heavier lines can take four or more, so read the wrapper.' },
      { q: 'Can I order from this number?', a: 'Use it for a first price. Measure the roof itself, or get a roof report, before you order or send a fixed quote.' },
    ],
    source: OWENS,
  },
  {
    slug: 'roof-pitch-calculator', group: 'Measuring', title: 'Roof pitch calculator', metaTitle: 'Roof Pitch Calculator: Pitch, Angle & Slope Factor',
    description: 'Turn rise and run into roof pitch, angle in degrees, grade and slope factor. Includes rafter length.', short: 'Pitch, angle and slope factor from rise and run.',
    intro: 'Hold a level flat, measure 12 inches along it, then measure straight down to the roof. That’s your rise over a 12 inch run.',
    fields: [f('rise', 'Rise', 'in', '6'), f('run', 'Run', 'in', '12', { min: 0.1 }), f('span', 'Half the building width (optional)', 'ft', '0', { hint: 'For rafter length' })],
    calc: (v) => {
      const p = (v.rise / v.run) * 12, k = Math.hypot(v.rise, v.run) / v.run;
      return { headline: `${n(p, 2)}/12`, headlineLabel: 'Roof pitch', rows: [{ label: 'Angle', value: `${n((Math.atan2(v.rise, v.run) * 180) / Math.PI, 1)}°` }, { label: 'Grade', value: `${n((v.rise / v.run) * 100)}%` }, { label: 'Slope factor', value: n(k, 3) }, ...(v.span ? [{ label: 'Rafter length, no overhang', value: `${n(v.span * k, 2)} ft` }] : [])] };
    },
    how: ['Pitch is rise ÷ run x 12.', 'Slope factor is the length of the slope for each foot of run.', 'Footprint area x slope factor gives roof area.'],
    faqs: [
      { q: 'What angle is a 6/12 roof?', a: '26.6 degrees. A 4/12 roof is 18.4 degrees and a 12/12 roof is 45.' },
      { q: 'Can I measure it from inside the attic?', a: 'Yes. Hold the level against the bottom edge of a rafter. It’s easier to reach than the roof.' },
    ],
  },
  {
    slug: 'drywall-calculator', group: 'Materials', title: 'Drywall calculator', metaTitle: 'Drywall Calculator: Sheets for Walls & Ceilings',
    description: 'Find how many 4x8, 4x10 or 4x12 drywall sheets a room needs, with walls, ceiling and waste included.', short: 'Sheets for a room, with or without the ceiling.',
    intro: 'Enter the room and pick your sheet size. Doors and windows aren’t taken off, because those cutouts rarely save a sheet.',
    fields: [f('length', 'Room length', 'ft', '14'), f('width', 'Room width', 'ft', '12'), f('height', 'Wall height', 'ft', '8'), { id: 'sheet', label: 'Sheet size', type: 'select', initial: '32', options: [{ value: '32', label: '4 x 8 ft' }, { value: '40', label: '4 x 10 ft' }, { value: '48', label: '4 x 12 ft' }] }, { id: 'ceiling', label: 'Include the ceiling?', type: 'select', initial: 'yes', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] }, waste()],
    calc: (v, r) => {
      const area = 2 * (v.length + v.width) * v.height + (r.ceiling === 'yes' ? v.length * v.width : 0), sheets = up((area * (1 + v.waste / 100)) / Number(r.sheet));
      return { headline: s(sheets, 'sheet'), headlineLabel: 'Drywall to buy', rows: [{ label: 'Area to cover', value: `${n(area)} sq ft` }, { label: 'With waste', value: `${n(area * (1 + v.waste / 100))} sq ft` }], item: { description: `Drywall sheets, 4 x ${Number(r.sheet) / 4} ft`, quantity: sheets } };
    },
    how: ['Add up the walls, and the ceiling if you’re doing it.', 'Add waste.', 'Divide by the area of one sheet and round up.'],
    faqs: [
      { q: 'Which sheet size should I use?', a: 'Longer sheets mean fewer joints to tape. Check they’ll fit through the door and up the stairs first.' },
      { q: 'How much waste should I allow?', a: '10% suits simple rooms. Go to 15% for lots of corners, slopes or short walls.' },
    ],
  },
  {
    slug: 'tile-calculator', group: 'Materials', title: 'Tile calculator', metaTitle: 'Tile Calculator: How Many Tiles & Boxes',
    description: 'Work out how many tiles and boxes you need for a floor, wall or backsplash, with grout gaps and waste.', short: 'Tiles and boxes for floors, walls and backsplashes.',
    intro: 'Enter the area and the tile size. Boxes are rounded up, since stores sell full ones.',
    fields: [LEN, WID, f('tl', 'Tile length', 'in', '12', { min: 0.1 }), f('tw', 'Tile width', 'in', '12', { min: 0.1 }), f('gap', 'Grout gap', 'in', '0.125'), waste(), f('box', 'Tiles per box', '', '10', { min: 1 })],
    calc: (v) => {
      const area = v.length * v.width, tiles = up(((area * 144) / ((v.tl + v.gap) * (v.tw + v.gap))) * (1 + v.waste / 100));
      return { headline: s(tiles, 'tile'), headlineLabel: 'Tiles needed', rows: [{ label: 'Area', value: `${n(area)} sq ft` }, { label: 'Boxes', value: n(up(tiles / v.box), 0) }], item: { description: `Tile, ${n(v.tl, 2)} x ${n(v.tw, 2)} in (boxes)`, quantity: up(tiles / v.box) } };
    },
    how: ['Turn the area into square inches.', 'Divide by one tile plus its grout gap.', 'Add waste, then round up to full boxes.'],
    faqs: [
      { q: 'How much extra tile should I buy?', a: '10% suits a straight layout. Allow about 15% for diagonal or herringbone patterns, and keep a few spares for repairs.' },
      { q: 'Why buy it all at once?', a: 'Shades can differ from one batch to the next. Check the lot number on every box.' },
    ],
  },
  {
    slug: 'flooring-calculator', group: 'Materials', title: 'Flooring calculator', metaTitle: 'Flooring Calculator: Boxes, Waste & Cost',
    description: 'Find how many boxes of laminate, vinyl plank or hardwood you need, with waste and material cost.', short: 'Boxes of plank or laminate, with cost.',
    intro: 'Enter the room and the coverage printed on the box. Add a price per box to see the material cost.',
    fields: [LEN, WID, f('box', 'Coverage per box', 'sq ft', '20', { min: 0.1, hint: 'It’s on the label' }), waste(), f('price', 'Price per box (optional)', '$', '0')],
    calc: (v) => {
      const area = v.length * v.width, boxes = up((area * (1 + v.waste / 100)) / v.box);
      return { headline: s(boxes, 'box', 'boxes'), headlineLabel: 'Flooring to buy', rows: [{ label: 'Room area', value: `${n(area)} sq ft` }, { label: 'Floor in those boxes', value: `${n(boxes * v.box)} sq ft` }, ...(v.price ? [{ label: 'Material cost', value: usd(boxes * v.price) }] : [])], item: { description: `Flooring, boxes (${n(area)} sq ft room)`, quantity: boxes, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Length x width gives the room area.', 'Add waste for cuts.', 'Divide by the coverage on the box and round up.'],
    faqs: [
      { q: 'How much waste should I allow?', a: '10% is common for a square room with straight planks. Go higher for diagonal layouts and rooms with lots of corners.' },
      { q: 'Do I measure under the cabinets?', a: 'No. Measure the floor you’ll cover, and include closets and doorways.' },
    ],
  },
  {
    slug: 'fence-calculator', group: 'Materials', title: 'Fence calculator', metaTitle: 'Fence Calculator: Posts, Rails & Pickets',
    description: 'Count the posts, rails, pickets and bags of concrete for a wood fence from its length and post spacing.', short: 'Posts, rails and pickets for a wood fence.',
    intro: 'Enter the length of one straight run. For a yard with corners, work out each side and take off one shared post per corner.',
    fields: [f('length', 'Fence length', 'ft', '100', { min: 1 }), f('space', 'Post spacing', 'ft', '8', { min: 1 }), f('rails', 'Rails per section', '', '3', { min: 1 }), f('picket', 'Picket width', 'in', '5.5', { min: 0.1 }), f('gap', 'Gap between pickets', 'in', '0'), f('bags', 'Concrete bags per post', '', '2')],
    calc: (v) => {
      const sec = up(v.length / v.space), posts = sec + 1, pick = up((v.length * 12) / (v.picket + v.gap));
      return { headline: s(posts, 'post'), headlineLabel: 'Posts needed', rows: [{ label: 'Sections', value: n(sec, 0) }, { label: 'Rails', value: n(sec * v.rails, 0) }, { label: 'Pickets', value: n(pick, 0) }, { label: 'Concrete bags', value: n(up(posts * v.bags), 0) }], item: { description: `Wood fence, linear feet (${posts} posts)`, quantity: v.length } };
    },
    how: ['Length ÷ post spacing, rounded up, gives the sections.', 'Posts are one more than sections.', 'Length in inches ÷ (picket + gap) gives the pickets.'],
    faqs: [
      { q: 'Does it include gates?', a: 'No. Take the gate width off the length, and add the posts and hardware for the gate separately.' },
      { q: 'How many spare pickets should I buy?', a: 'A few extra covers splits and warped boards. 5% to 10% is a sensible allowance.' },
      { q: 'What should I check before digging?', a: 'Have buried lines marked first. In the US, call 811 a few days ahead. In Canada, use your province’s one-call service.' },
    ],
  },
  {
    slug: 'deck-board-calculator', group: 'Materials', title: 'Deck board calculator', metaTitle: 'Deck Calculator: Boards & Linear Feet',
    description: 'Work out how many deck boards and how many linear feet of decking you need, with gaps and waste.', short: 'Boards and linear feet for the deck surface.',
    intro: 'This covers the deck surface only: boards running along the length, with your gap between them.',
    fields: [f('length', 'Deck length (along the boards)', 'ft', '16'), f('width', 'Deck width (across the boards)', 'ft', '12'), f('bw', 'Board width', 'in', '5.5', { min: 0.1 }), f('gap', 'Gap', 'in', '0.125'), f('bl', 'Board length', 'ft', '16', { min: 1 }), waste()],
    calc: (v) => {
      const rows = up((v.width * 12) / (v.bw + v.gap)), lf = rows * v.length * (1 + v.waste / 100), boards = up(lf / v.bl);
      return { headline: s(boards, 'board'), headlineLabel: `${n(v.bl)} ft boards to buy`, rows: [{ label: 'Rows of boards', value: n(rows, 0) }, { label: 'Linear feet with waste', value: `${n(lf, 0)} ft` }, { label: 'Deck area', value: `${n(v.length * v.width)} sq ft` }], item: { description: `Deck boards, ${n(v.bl)} ft`, quantity: boards } };
    },
    how: ['Deck width ÷ (board + gap), rounded up, gives the rows.', 'Rows x deck length gives linear feet.', 'Add waste and divide by the length of one board.'],
    faqs: [
      { q: 'Does it work out joists and footings?', a: 'No. The frame depends on load, span and local code, so it needs span tables, a permit drawing or an engineer.' },
      { q: 'How big a gap should I leave?', a: 'Follow the board maker’s instructions. Wet lumber shrinks as it dries, and composite needs room to expand.' },
    ],
  },
  {
    slug: 'paver-calculator', group: 'Materials', title: 'Paver calculator', metaTitle: 'Paver Calculator: Pavers, Base & Sand',
    description: 'Find how many pavers you need, plus cubic yards of base gravel and bedding sand, for a patio or path.', short: 'Pavers, base gravel and sand for patios and paths.',
    intro: 'Enter the patio size, the paver size and your base depth. You get the pavers and what goes under them.',
    fields: [LEN, WID, f('pl', 'Paver length', 'in', '8', { min: 0.1 }), f('pw', 'Paver width', 'in', '4', { min: 0.1 }), f('base', 'Gravel base depth', 'in', '4'), f('sand', 'Sand depth', 'in', '1'), waste()],
    calc: (v) => {
      const area = v.length * v.width, k = 1 + v.waste / 100, p = up(((area * 144) / (v.pl * v.pw)) * k);
      return { headline: s(p, 'paver'), headlineLabel: 'Pavers to buy', rows: [{ label: 'Area', value: `${n(area)} sq ft` }, { label: 'Base gravel', value: `${n((area * (v.base / 12) * k) / 27, 2)} cu yd` }, { label: 'Bedding sand', value: `${n((area * (v.sand / 12) * k) / 27, 2)} cu yd` }], item: { description: `Pavers, ${n(v.pl, 2)} x ${n(v.pw, 2)} in`, quantity: p } };
    },
    how: ['Area in square inches ÷ one paver gives the count.', 'Area x depth gives the gravel and sand.', 'Waste is added to all three.'],
    faqs: [
      { q: 'How deep should the base be?', a: 'It depends on the soil and the load. A driveway needs far more than a garden path, so follow the paver maker’s guide.' },
      { q: 'How many 4 x 8 pavers cover a square foot?', a: '4.5, before waste.' },
    ],
  },
  {
    slug: 'board-and-batten-calculator', group: 'Measuring', title: 'Board and batten calculator', metaTitle: 'Board and Batten Calculator: Even Spacing',
    description: 'Get even batten spacing for a wall. Enter the wall width, batten width and the gap you’d like.', short: 'Even batten spacing across a wall.',
    intro: 'Enter the wall and roughly how far apart you want the battens. You get the exact gap that makes every space equal.',
    fields: [f('wall', 'Wall width', 'in', '144', { min: 1 }), f('bat', 'Batten width', 'in', '2.5', { min: 0.1 }), f('gap', 'Gap you’d like', 'in', '16', { min: 0.1 }), f('height', 'Batten height', 'in', '48')],
    calc: (v) => {
      if (v.wall <= 2 * v.bat) return 'The wall needs to be wider than two battens.';
      const spaces = Math.max(1, Math.round((v.wall - v.bat) / (v.gap + v.bat))), bats = spaces + 1, gap = (v.wall - bats * v.bat) / spaces;
      return { headline: `${n(gap, 3)} in gap`, headlineLabel: 'Space between battens', rows: [{ label: 'Battens', value: n(bats, 0) }, { label: 'Center to center', value: `${n(gap + v.bat, 3)} in` }, { label: 'Batten length in total', value: `${n((bats * v.height) / 12, 1)} ft` }], item: { description: 'Board and batten wall, battens', quantity: bats } };
    },
    how: ['There’s a batten at each end of the wall.', 'It picks the number of spaces closest to the gap you asked for.', 'The wall minus all the battens, divided by the spaces, is the exact gap.'],
    faqs: [
      { q: 'What about outlets and switches?', a: 'Mark them on the wall first. Changing the gap a little and recalculating often moves a batten clear of a box.' },
      { q: 'Do I measure in fractions?', a: 'Use decimals here: 1/8 is 0.125, 1/4 is 0.25, 1/2 is 0.5. For the result, 0.25 in is 1/4 in.' },
    ],
  },
];

export const findCalculator = (slug: string) => CALCULATORS.find((c) => c.slug === slug);

/** Checks every box, then runs the math. Returns a message when something is missing or out of range. */
export function runCalculator(c: Calculator, raw: Record<string, string>): Result | string {
  const v: Record<string, number> = {};
  for (const fl of c.fields) {
    if (fl.type === 'select' || fl.type === 'time') continue;
    const text = (raw[fl.id] ?? '').trim();
    const x = Number(text);
    if (text === '' || !Number.isFinite(x)) return `Enter a number for “${fl.label}”.`;
    if (x < (fl.min ?? 0)) return `“${fl.label}” needs to be ${fl.min ?? 0} or more.`;
    if (fl.max !== undefined && x > fl.max) return `“${fl.label}” can’t be more than ${fl.max}.`;
    if (x > 1e7) return `“${fl.label}” is too large.`;
    v[fl.id] = x;
  }
  return c.calc(v, raw);
}
