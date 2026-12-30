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
  half?: boolean; // a drop-down that only takes half the row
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
export type CalcGroup = 'Money' | 'Concrete, brick and paving' | 'Yard and landscaping' | 'Building materials' | 'Measuring';
export interface Calculator {
  slug: string;
  title: string; // page heading
  metaTitle: string;
  description: string;
  short: string;
  group: CalcGroup;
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

const yards = (yd: number) => `${n(yd, 2)} cubic yard${n(yd, 2) === '1' ? '' : 's'}`;
/** Inches as a tape measure fraction: 3.5 is "3 1/2". */
export function fraction(x: number, d: number) {
  let top = Math.round(x * d), bottom = d;
  const whole = Math.floor(top / d);
  top -= whole * d;
  while (top && top % 2 === 0) { top /= 2; bottom /= 2; }
  return top ? `${whole ? `${n(whole, 0)} ` : ''}${top}/${bottom}` : n(whole, 0);
}

const f = (id: string, label: string, unit: string, initial: string, extra: Partial<Field> = {}): Field => ({ id, label, unit, initial, ...extra });
const waste = (initial = '10') => f('waste', 'Extra for waste', '%', initial, { max: 100 });
const FRACTION: Omit<Field, 'id' | 'label'> = {
  type: 'select', half: true, initial: '0',
  options: Array.from({ length: 16 }, (_, i) => ({ value: String(i), label: i ? `${fraction(i / 16, 16)} in` : 'None' })),
};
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
    slug: 'concrete-calculator', group: 'Concrete, brick and paving', title: 'Concrete calculator', metaTitle: 'Concrete Calculator: Yards & Bags for Slabs, Footings',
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
    slug: 'gravel-calculator', group: 'Yard and landscaping', title: 'Gravel calculator', metaTitle: 'Gravel Calculator: Cubic Yards & Tons',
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
    slug: 'mulch-calculator', group: 'Yard and landscaping', title: 'Mulch calculator', metaTitle: 'Mulch Calculator: Cubic Yards & Bags',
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
    slug: 'topsoil-calculator', group: 'Yard and landscaping', title: 'Topsoil calculator', metaTitle: 'Topsoil Calculator: How Many Yards Do I Need?',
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
    slug: 'paint-calculator', group: 'Building materials', title: 'Paint calculator', metaTitle: 'Paint Calculator: Gallons for Walls & Ceilings',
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
    slug: 'roofing-calculator', group: 'Building materials', title: 'Roofing calculator', metaTitle: 'Roofing Calculator: Squares & Bundles by Pitch',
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
    slug: 'drywall-calculator', group: 'Building materials', title: 'Drywall calculator', metaTitle: 'Drywall Calculator: Sheets for Walls & Ceilings',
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
    slug: 'tile-calculator', group: 'Building materials', title: 'Tile calculator', metaTitle: 'Tile Calculator: How Many Tiles & Boxes',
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
    slug: 'flooring-calculator', group: 'Building materials', title: 'Flooring calculator', metaTitle: 'Flooring Calculator: Boxes, Waste & Cost',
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
    slug: 'fence-calculator', group: 'Yard and landscaping', title: 'Fence calculator', metaTitle: 'Fence Calculator: Posts, Rails & Pickets',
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
    slug: 'deck-board-calculator', group: 'Building materials', title: 'Deck board calculator', metaTitle: 'Deck Calculator: Boards & Linear Feet',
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
    slug: 'paver-calculator', group: 'Concrete, brick and paving', title: 'Paver calculator', metaTitle: 'Paver Calculator: Pavers, Base & Sand',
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
  {
    slug: 'cubic-yard-calculator', group: 'Concrete, brick and paving', title: 'Cubic yard calculator', metaTitle: 'Cubic Yard Calculator (Feet, Inches & Depth)',
    description: 'Turn length, width and depth into cubic yards for soil, stone, concrete or debris. Works for rectangles and circles, with cost.', short: 'Cubic yards from length, width and depth, with cost.',
    intro: 'Enter the size in feet and the depth in inches. You get cubic yards, which is how most bulk material is sold.',
    fields: [{ id: 'shape', label: 'Shape', type: 'select', initial: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'circle', label: 'Circle' }] }, f('length', 'Length or diameter', 'ft', '20'), f('width', 'Width', 'ft', '10', { hint: 'Not used for a circle' }), f('depth', 'Depth', 'in', '3'), waste('0'), f('price', 'Price per cubic yard (optional)', '$', '0')],
    calc: (v, r) => {
      const area = r.shape === 'circle' ? Math.PI * (v.length / 2) ** 2 : v.length * v.width, cuFt = area * (v.depth / 12) * (1 + v.waste / 100), yd = cuFt / 27;
      return { headline: yards(yd), headlineLabel: 'Volume', rows: [{ label: 'Area', value: `${n(area)} sq ft` }, { label: 'Cubic feet', value: n(cuFt, 2) }, { label: 'Cubic meters', value: n(cuFt * 0.0283168, 2) }, ...(v.price ? [{ label: 'Cost', value: usd(yd * v.price) }] : [])], item: { description: `Material, cubic yards (${n(area)} sq ft at ${n(v.depth)} in)`, quantity: Math.round(yd * 100) / 100, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Length x width gives the area in square feet.', 'Area x depth in inches ÷ 12 gives cubic feet.', 'Cubic feet ÷ 27 gives cubic yards.'],
    faqs: [
      { q: 'How many cubic feet are in a cubic yard?', a: '27. A cubic yard is 3 feet long, 3 feet wide and 3 feet deep.' },
      { q: 'How much ground does one yard cover?', a: '324 square feet at 1 inch deep, 162 at 2 inches, 108 at 3 inches and 81 at 4 inches.' },
      { q: 'Can I use it for a dumpster load?', a: 'Yes. Enter the pile’s length, width and height in inches. Broken-up debris takes more room than it did in place, so add an allowance.' },
    ],
  },
  {
    slug: 'asphalt-calculator', group: 'Concrete, brick and paving', title: 'Asphalt calculator', metaTitle: 'Asphalt Calculator: Tons for Driveways & Lots',
    description: 'Work out how many tons of hot mix asphalt a driveway, path or parking lot needs from its size and compacted thickness.', short: 'Tons of hot mix for driveways and lots.',
    intro: 'Enter the area and the compacted thickness. Asphalt is sold by the ton, so that’s what you get.',
    fields: [f('length', 'Length', 'ft', '40'), f('width', 'Width', 'ft', '12'), f('depth', 'Compacted thickness', 'in', '3'), f('rate', 'Pounds per sq yd, per inch', 'lb', '110', { min: 1, hint: 'Ask your plant. 110 is a common planning figure.' }), waste('5'), f('price', 'Price per ton (optional)', '$', '0')],
    calc: (v) => {
      const area = v.length * v.width, tons = ((area / 9) * v.depth * v.rate * (1 + v.waste / 100)) / 2000;
      return { headline: s(Math.round(tons * 100) / 100, 'ton'), headlineLabel: 'Asphalt to order', rows: [{ label: 'Area', value: `${n(area)} sq ft (${n(area / 9)} sq yd)` }, { label: 'Weight', value: `${n(tons * 2000, 0)} lb` }, ...(v.price ? [{ label: 'Material cost', value: usd(tons * v.price) }] : [])], item: { description: `Asphalt, tons (${n(area)} sq ft at ${n(v.depth)} in)`, quantity: Math.round(tons * 100) / 100, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Square feet ÷ 9 gives square yards.', 'Multiply by the thickness in inches and by 110 lb.', 'Add waste and divide by 2,000 to get US tons.'],
    faqs: [
      { q: 'How much does a ton of asphalt cover?', a: 'About 164 square feet at 1 inch thick, 82 at 2 inches and 55 at 3 inches, at 110 lb per square yard per inch.' },
      { q: 'Is the thickness before or after rolling?', a: 'After. Loose mix goes down thicker and is rolled to the final depth.' },
      { q: 'Does it tell me how thick the asphalt should be?', a: 'No. It only works out the amount. Thickness and base depend on the traffic, the soil and local rules.' },
    ],
    source: { text: 'Indiana’s highway department treats 110 pounds per square yard as about 1 inch of compacted hot mix. Mixes with slag or other stone can weigh more or less.', label: 'Indiana DOT, 2026 Hot Mix Asphalt Paving manual', url: 'https://www.in.gov/indot/files/2026-Hot-Mix-Asphalt-Paving.pdf' },
  },
  {
    slug: 'concrete-block-calculator', group: 'Concrete, brick and paving', title: 'Concrete block calculator', metaTitle: 'Concrete Block Calculator: Blocks, Mortar & Sand',
    description: 'Count the concrete or cinder blocks for a wall, plus bags of masonry cement and tons of sand, with openings taken off.', short: 'Blocks, masonry cement and sand for a wall.',
    intro: 'Enter the wall size and take off any doors or windows. A standard 8 x 16 inch block is already filled in.',
    fields: [f('length', 'Wall length', 'ft', '20'), f('height', 'Wall height', 'ft', '8'), f('open', 'Doors and windows', 'sq ft', '0'), waste('5'), f('bl', 'Block length with joint', 'in', '16', { min: 1 }), f('bh', 'Block height with joint', 'in', '8', { min: 1 }), f('bag', 'Blocks per bag of masonry cement', '', '30', { min: 1, hint: 'About 30 from a 70 lb bag' })],
    calc: (v) => {
      const area = v.length * v.height - v.open; if (area <= 0) return 'The openings are as big as the wall. Check the sizes.';
      const blocks = up(((area * 144) / (v.bl * v.bh)) * (1 + v.waste / 100)), bags = up(blocks / v.bag);
      return { headline: s(blocks, 'block'), headlineLabel: 'Blocks to buy', rows: [{ label: 'Wall area', value: `${n(area)} sq ft` }, { label: 'Masonry cement, 70 lb bags', value: n(bags, 0) }, { label: 'Masonry sand', value: `${n(bags / 8, 2)} tons` }], item: { description: `Concrete block (${n(area)} sq ft wall)`, quantity: blocks } };
    },
    how: ['Wall length x height, minus openings, gives the area.', 'One 8 x 16 inch block covers 8/9 of a square foot, so that’s 1.125 blocks per square foot.', 'Add waste and round up.', 'Allow 1 ton of masonry sand for every 8 bags of masonry cement.'],
    faqs: [
      { q: 'How many blocks do I need for 100 square feet?', a: '113 standard blocks, or 119 with 5% for breakage.' },
      { q: 'Are cinder blocks the same size?', a: 'Usually. Both are commonly sold as 8 x 8 x 16 inches, which includes the 3/8 inch joint. The block itself measures 7 5/8 x 7 5/8 x 15 5/8 inches.' },
      { q: 'Does it cover rebar, grout or footings?', a: 'No. It only works out the blocks, mortar and sand. Reinforcement and footings depend on the load, the soil and your local code.' },
    ],
    source: { text: 'The industry’s own guide puts a standard wall at 119 blocks per 100 square feet with 5% waste, and about 30 hollow blocks to a 70 lb bag of masonry cement.', label: 'Concrete Masonry & Hardscapes Association, TEK 04-02A', url: 'https://www.cmha.org/resource/tek-04-02a/' },
  },
  {
    slug: 'brick-calculator', group: 'Concrete, brick and paving', title: 'Brick calculator', metaTitle: 'Brick Calculator: How Many Bricks for a Wall',
    description: 'Find how many bricks a wall or veneer needs from its size, your brick size and the mortar joint, with waste included.', short: 'Bricks for a wall or veneer, with the joint included.',
    intro: 'Enter the wall and your brick. A US modular brick with a 3/8 inch joint is already filled in. This is for a wall one brick thick.',
    fields: [f('length', 'Wall length', 'ft', '20'), f('height', 'Wall height', 'ft', '8'), f('open', 'Doors and windows', 'sq ft', '0'), f('bl', 'Brick length', 'in', '7.625', { min: 0.5 }), f('bh', 'Brick height', 'in', '2.25', { min: 0.5 }), f('joint', 'Mortar joint', 'in', '0.375', { max: 2 }), waste('5'), f('price', 'Price per brick (optional)', '$', '0')],
    calc: (v) => {
      const area = v.length * v.height - v.open; if (area <= 0) return 'The openings are as big as the wall. Check the sizes.';
      const per = 144 / ((v.bl + v.joint) * (v.bh + v.joint)), bricks = up(area * per * (1 + v.waste / 100));
      return { headline: s(bricks, 'brick'), headlineLabel: 'Bricks to buy', rows: [{ label: 'Wall area', value: `${n(area)} sq ft` }, { label: 'Bricks per sq ft', value: n(per, 2) }, ...(v.price ? [{ label: 'Brick cost', value: usd(bricks * v.price) }] : [])], item: { description: `Brick (${n(area)} sq ft)`, quantity: bricks, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Add the mortar joint to the brick’s length and height.', '144 ÷ (length x height) gives bricks per square foot.', 'Multiply by the wall area, add waste and round up.'],
    faqs: [
      { q: 'How many bricks are in a square foot?', a: 'Just under 7 for a standard modular brick with a 3/8 inch joint. Bigger bricks need fewer.' },
      { q: 'What if the wall is two bricks thick?', a: 'Double the count, and add any header bricks that tie the two layers together.' },
    ],
    source: { text: 'The Brick Industry Association lists about 675 modular bricks per 100 square feet of wall, before waste.', label: 'Brick Industry Association, Technical Note 10', url: 'https://www.gobrick.com/media/file/10-dimensioning-and-estimating-brick-masonry.pdf' },
  },
  {
    slug: 'rebar-calculator', group: 'Concrete, brick and paving', title: 'Rebar calculator', metaTitle: 'Rebar Calculator: Bars & Total Feet for a Slab',
    description: 'Count the rebar for a slab laid out in a grid. Enter the slab, spacing and bar length to get total feet and bars to buy.', short: 'Total feet and bars for a slab grid.',
    intro: 'Enter the slab and the spacing on your plan. You get the bars each way, total feet and how many lengths to buy.',
    fields: [f('length', 'Slab length', 'ft', '20'), f('width', 'Slab width', 'ft', '10'), f('space', 'Spacing, both ways', 'in', '18', { min: 1, hint: 'From your plan or local code' }), f('edge', 'Distance from the edge', 'in', '3'), f('stick', 'Length of bar you buy', 'ft', '20', { min: 1 }), waste('10')],
    calc: (v) => {
      const L = v.length * 12 - 2 * v.edge, W = v.width * 12 - 2 * v.edge; if (L <= 0 || W <= 0) return 'The slab is too small for that edge distance.';
      const count = (x: number) => Math.floor(x / v.space + 1e-9) + 1 + (x / v.space - Math.floor(x / v.space + 1e-9) > 1e-9 ? 1 : 0); // a bar at both ends, never wider than the spacing
      const long = count(W), short = count(L), feet = (long * L + short * W) / 12, buy = up((feet * (1 + v.waste / 100)) / v.stick);
      return { headline: s(buy, 'bar'), headlineLabel: `${n(v.stick)} ft bars to buy`, rows: [{ label: 'Running the length', value: `${s(long, 'bar')}, ${n(L / 12, 2)} ft each` }, { label: 'Running the width', value: `${s(short, 'bar')}, ${n(W / 12, 2)} ft each` }, { label: 'Total length', value: `${n(feet, 0)} ft` }, { label: 'With overlap and waste', value: `${n(feet * (1 + v.waste / 100), 0)} ft` }], item: { description: `Rebar, ${n(v.stick)} ft bars`, quantity: buy } };
    },
    how: ['Take the edge distance off both sides of the slab.', 'Divide by the spacing and round up, then add one bar so there’s one at each end.', 'Add up every bar both ways, then allow for overlaps and cuts.'],
    faqs: [
      { q: 'What size and spacing should I use?', a: 'This doesn’t tell you. It only works out the amount. Bar size, spacing and cover depend on the load, the soil and your local code, so use your plan or ask an engineer.' },
      { q: 'Does it include overlaps?', a: 'Only through the extra percentage. If your slab is longer than one bar, each run needs a lap, so raise the allowance.' },
    ],
  },
  {
    slug: 'sand-calculator', group: 'Yard and landscaping', title: 'Sand calculator', metaTitle: 'Sand Calculator: Cubic Yards, Tons & Bags',
    description: 'Find how many cubic yards, tons or bags of sand you need for a paver base, sandbox or fill, by area and depth.', short: 'Yards, tons or bags for bases, fill and sandboxes.',
    intro: 'Enter the area and depth. You get cubic yards, rough tons and bags, because sand is sold all three ways.',
    fields: [LEN, WID, f('depth', 'Depth', 'in', '1'), f('density', 'Tons per cubic yard', '', '1.35', { hint: 'Ask your supplier. Wet sand weighs more.' }), waste()],
    calc: bulk('Sand', 0.5, true),
    how: ['Length x width x depth (in feet) gives cubic feet.', 'Divide by 27 for cubic yards.', 'Multiply yards by your supplier’s tons per yard for weight.'],
    faqs: [
      { q: 'How much does a yard of sand weigh?', a: 'About 1.35 tons is a common planning figure for dry sand. Wet sand is heavier, so use your supplier’s number if you have it.' },
      { q: 'How deep should sand go under pavers?', a: 'About 1 inch is common for the bedding layer, on top of a compacted gravel base. Follow the paver maker’s instructions.' },
    ],
  },
  {
    slug: 'river-rock-calculator', group: 'Yard and landscaping', title: 'River rock calculator', metaTitle: 'River Rock Calculator: Landscaping Rock by the Yard',
    description: 'Work out cubic yards and tons of river rock or landscaping stone for beds, borders and drainage, by area and depth.', short: 'Yards and tons of landscaping rock.',
    intro: 'Enter the bed and how deep you want the stone. Bigger rock needs a deeper layer to hide the ground.',
    fields: [LEN, f('width', 'Width', 'ft', '4'), f('depth', 'Depth', 'in', '3'), f('density', 'Tons per cubic yard', '', '1.4', { hint: 'Ask your supplier. It changes with the stone.' }), waste()],
    calc: bulk('River rock', 0.5, true),
    how: ['Length x width x depth (in feet) gives cubic feet.', 'Divide by 27 for cubic yards.', 'Multiply yards by your supplier’s tons per yard for weight.'],
    faqs: [
      { q: 'How deep should landscaping rock be?', a: 'Deep enough that you can’t see the fabric or soil. A layer about twice as deep as the biggest stones is a good starting point.' },
      { q: 'How far does a yard of river rock go?', a: '162 square feet at 2 inches deep, or 108 square feet at 3 inches.' },
    ],
  },
  {
    slug: 'sod-calculator', group: 'Yard and landscaping', title: 'Sod calculator', metaTitle: 'Sod Calculator: Rolls & Pallets for a Lawn',
    description: 'Find how many rolls and pallets of sod a lawn needs, with extra for cuts. Enter your farm’s roll and pallet size.', short: 'Rolls and pallets for a new lawn.',
    intro: 'Enter the lawn size. Roll and pallet sizes differ from farm to farm, so change them to match yours.',
    fields: [f('length', 'Length', 'ft', '50'), f('width', 'Width', 'ft', '30'), waste('5'), f('roll', 'Sq ft per roll or piece', '', '10', { min: 0.1 }), f('pallet', 'Sq ft per pallet', '', '450', { min: 1 }), f('price', 'Price per sq ft (optional)', '$', '0')],
    calc: (v) => {
      const area = v.length * v.width, need = area * (1 + v.waste / 100);
      return { headline: `${n(need, 0)} sq ft`, headlineLabel: 'Sod to order', rows: [{ label: 'Lawn area', value: `${n(area)} sq ft` }, { label: 'Rolls', value: n(up(need / v.roll), 0) }, { label: 'Pallets', value: `${n(need / v.pallet, 2)}, so order ${up(need / v.pallet)}` }, ...(v.price ? [{ label: 'Sod cost', value: usd(need * v.price) }] : [])], item: { description: 'Sod, sq ft', quantity: up(need), ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Length x width gives the lawn area.', 'Add 5% for cuts and curves.', 'Divide by the size of a roll and a pallet, and round up.'],
    faqs: [
      { q: 'How much sod is on a pallet?', a: 'Often 450 to 500 square feet, but it changes by farm. Ask before you order.' },
      { q: 'How soon does it need to go down?', a: 'Right away. Fresh sod has a short life on the pallet, so have the soil ready before it arrives.' },
      { q: 'How heavy is a pallet?', a: 'It can weigh as much as a ton, so check what your trailer is rated for or have it delivered.' },
    ],
    source: { text: 'A pallet of sod typically holds 450 to 500 square feet, and it’s a good idea to buy about 5% more than you think you need.', label: 'Mississippi State University Extension', url: 'https://extension.msstate.edu/publications/sod-installation-and-maintenance' },
  },
  {
    slug: 'grass-seed-calculator', group: 'Yard and landscaping', title: 'Grass seed calculator', metaTitle: 'Grass Seed Calculator: Pounds & Bags per Lawn',
    description: 'Work out how many pounds and bags of grass seed a new lawn needs, using the seeding rate for your type of grass.', short: 'Pounds and bags for a new lawn.',
    intro: 'Enter the lawn and the rate on the seed bag. The starting rate suits a new tall fescue lawn.',
    fields: [f('length', 'Length', 'ft', '50'), f('width', 'Width', 'ft', '40'), f('rate', 'Pounds per 1,000 sq ft', 'lb', '7.5', { hint: 'It’s on the bag. New tall fescue is 6 to 9.' }), f('bag', 'Bag size', 'lb', '20', { min: 0.1 })],
    calc: (v) => {
      const area = v.length * v.width, lb = (area / 1000) * v.rate;
      return { headline: `${n(lb, 1)} lb`, headlineLabel: 'Seed needed', rows: [{ label: 'Lawn area', value: `${n(area)} sq ft` }, { label: `${n(v.bag)} lb bags`, value: n(up(lb / v.bag), 0) }], item: { description: `Grass seed, pounds (${n(area)} sq ft)`, quantity: Math.round(lb * 10) / 10 } };
    },
    how: ['Length x width gives the lawn area.', 'Divide by 1,000 and multiply by the rate.', 'Divide by the bag size and round up.'],
    faqs: [
      { q: 'What rate should I use for a new lawn?', a: 'Purdue lists 6 to 9 lb per 1,000 square feet for tall fescue, 1.5 to 2 for Kentucky bluegrass, and 3 to 4 for bluegrass with some ryegrass. The bag label comes first.' },
      { q: 'What about thickening an existing lawn?', a: 'Overseeding uses its own rate, which most bags print next to the new lawn rate. Type that one in.' },
      { q: 'Is more seed better?', a: 'No. Too much makes the seedlings compete for water and light.' },
    ],
    source: { text: 'For new lawns, Purdue recommends 6 to 9 pounds of tall fescue seed per 1,000 square feet, but only 1.5 to 2 pounds of Kentucky bluegrass.', label: 'Purdue Extension, AY-3-W', url: 'https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ay-3-w.html' },
  },
  {
    slug: 'siding-calculator', group: 'Building materials', title: 'Siding calculator', metaTitle: 'Siding Calculator: Squares for a House',
    description: 'Work out how many squares of vinyl or other siding a house needs from its walls and gables, minus doors and windows.', short: 'Squares for walls and gables, minus openings.',
    intro: 'Measure around the house and up the walls. Add the gables, then take off the doors and windows.',
    fields: [f('around', 'Distance around the house', 'ft', '140'), f('height', 'Wall height', 'ft', '9'), f('gables', 'Number of gables', '', '2'), f('gw', 'Gable width', 'ft', '28'), f('gh', 'Gable height', 'ft', '7'), f('open', 'Doors and windows', 'sq ft', '200'), waste(), f('box', 'Squares per box', '', '2', { min: 0.1, hint: 'It’s on the box' })],
    calc: (v) => {
      const walls = v.around * v.height, gab = (v.gables * v.gw * v.gh) / 2, area = walls + gab - v.open; if (area <= 0) return 'The openings are as big as the walls. Check the sizes.';
      const sq = (area / 100) * (1 + v.waste / 100);
      return { headline: s(Math.round(sq * 10) / 10, 'square'), headlineLabel: 'Siding to order', rows: [{ label: 'Walls', value: `${n(walls)} sq ft` }, { label: 'Gables', value: `${n(gab)} sq ft` }, { label: 'To cover, after openings', value: `${n(area)} sq ft` }, { label: 'Boxes', value: n(up(sq / v.box), 0) }], item: { description: `Siding, squares (${n(area)} sq ft)`, quantity: Math.round(sq * 10) / 10 } };
    },
    how: ['Distance around x wall height gives the walls.', 'Each gable is width x height ÷ 2.', 'Take off the openings, add waste, and divide by 100 for squares.'],
    faqs: [
      { q: 'What’s a square of siding?', a: '100 square feet of wall covered.' },
      { q: 'Does it include trim and corners?', a: 'No. Measure corner posts, J-channel, starter strip and soffit separately, by the foot.' },
    ],
  },
  {
    slug: 'plywood-calculator', group: 'Building materials', title: 'Plywood calculator', metaTitle: 'Plywood Calculator: How Many 4x8 Sheets?',
    description: 'Find how many sheets of plywood or OSB cover a floor, wall or roof deck, with waste and cost.', short: 'Sheets of plywood or OSB, with cost.',
    intro: 'Enter the area to cover and your sheet size. Sheets are rounded up, since you can’t buy part of one.',
    fields: [LEN, f('width', 'Width', 'ft', '12'), { id: 'sheet', label: 'Sheet size', type: 'select', initial: '32', options: [{ value: '32', label: '4 x 8 ft' }, { value: '36', label: '4 x 9 ft' }, { value: '40', label: '4 x 10 ft' }] }, waste(), f('price', 'Price per sheet (optional)', '$', '0')],
    calc: (v, r) => {
      const area = v.length * v.width, sheets = up((area * (1 + v.waste / 100)) / Number(r.sheet));
      return { headline: s(sheets, 'sheet'), headlineLabel: 'Sheets to buy', rows: [{ label: 'Area to cover', value: `${n(area)} sq ft` }, { label: 'Area in those sheets', value: `${n(sheets * Number(r.sheet))} sq ft` }, ...(v.price ? [{ label: 'Material cost', value: usd(sheets * v.price) }] : [])], item: { description: `Plywood, 4 x ${Number(r.sheet) / 4} ft sheets`, quantity: sheets, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Length x width gives the area.', 'Add waste.', 'Divide by the area of one sheet (32 square feet for a 4 x 8) and round up.'],
    faqs: [
      { q: 'What about a sloped roof?', a: 'Measure along the slope, not the footprint. Our roofing calculator turns a footprint and pitch into the real roof surface.' },
      { q: 'What thickness do I need?', a: 'This doesn’t tell you. It only works out the amount. Thickness depends on the spacing underneath, the load and your local code.' },
    ],
  },
  {
    slug: 'wallpaper-calculator', group: 'Building materials', title: 'Wallpaper calculator', metaTitle: 'Wallpaper Calculator: How Many Rolls Do I Need?',
    description: 'Work out how many single or double rolls of wallpaper a room needs, minus doors and windows.', short: 'Single and double rolls for a room.',
    intro: 'Enter the room. The coverage already allows for normal trimming, but a big pattern repeat needs more.',
    fields: [f('length', 'Room length', 'ft', '12'), f('width', 'Room width', 'ft', '10'), f('height', 'Wall height', 'ft', '8'), f('doors', 'Doors', '', '1', { hint: '20 sq ft each' }), f('windows', 'Windows', '', '1', { hint: '15 sq ft each' }), f('cover', 'Usable sq ft per single roll', '', '25', { min: 1, hint: 'Check the label' }), waste('0')],
    calc: (v) => {
      const area = Math.max(0, 2 * (v.length + v.width) * v.height - v.doors * 20 - v.windows * 15), rolls = up((area * (1 + v.waste / 100)) / v.cover), dbl = up(rolls / 2);
      return { headline: s(dbl, 'double roll'), headlineLabel: 'Wallpaper to buy', rows: [{ label: 'Wall area', value: `${n(area)} sq ft` }, { label: 'As single rolls', value: n(rolls, 0) }], item: { description: `Wallpaper, double rolls (${n(area)} sq ft)`, quantity: dbl } };
    },
    how: ['Add up the four walls: twice the length plus width, times the height.', 'Take off doors and windows.', 'Divide by the usable coverage and round up. Two single rolls make a double.'],
    faqs: [
      { q: 'What’s the difference between a single and a double roll?', a: 'A double roll is one long piece equal to two singles. Prices are often shown per single while the paper is sold as doubles, so check before you order.' },
      { q: 'How much extra for a pattern?', a: 'It depends on the repeat printed on the label. The bigger the repeat, the more you trim, so add an allowance or follow the maker’s chart.' },
      { q: 'Why buy it all at once?', a: 'Colors can differ between print runs. Check that every roll has the same run or lot number.' },
    ],
    source: { text: 'A single roll of wallpaper gives about 25 usable square feet, whatever its width.', label: 'Sherwin-Williams, how much to buy', url: 'https://www.sherwin-williams.com/homeowners/how-to/wallpapering-how-tos/sw-article-dir-howmuchtobuy' },
  },
  {
    slug: 'linear-feet-calculator', group: 'Building materials', title: 'Linear feet calculator', metaTitle: 'Linear Feet Calculator: Square Feet to Linear Feet',
    description: 'Turn square feet into linear feet for boards, decking, trim or rolls of material, with waste and cost.', short: 'Square feet to linear feet, by board width.',
    intro: 'Enter the area to cover and how wide each board or roll is. You get the total length to buy.',
    fields: [f('area', 'Area to cover', 'sq ft', '200'), f('bw', 'Board or roll width', 'in', '5.5', { min: 0.1, hint: 'Use the real width, not the name' }), waste(), f('price', 'Price per linear foot (optional)', '$', '0')],
    calc: (v) => {
      const base = (v.area * 12) / v.bw, lf = base * (1 + v.waste / 100);
      return { headline: `${n(lf)} ft`, headlineLabel: 'Linear feet to buy', rows: [{ label: 'Before waste', value: `${n(base)} ft` }, ...(v.price ? [{ label: 'Material cost', value: usd(lf * v.price) }, { label: 'Same as, per sq ft', value: usd((v.price * 12) / v.bw) }] : [])], item: { description: 'Material, linear feet', quantity: Math.round(lf * 10) / 10, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Divide the board width by 12 to get feet.', 'Divide the area by that number.', 'Add waste for cuts.'],
    faqs: [
      { q: 'What’s a linear foot?', a: 'One foot of length, whatever the width. A 10 foot board is 10 linear feet if it’s 4 inches wide or 12.' },
      { q: 'How wide is a 1x6 really?', a: '5.5 inches. Lumber is named by its size before drying and planing, so measure the board you’re buying.' },
    ],
  },
  {
    slug: 'board-foot-calculator', group: 'Building materials', title: 'Board foot calculator', metaTitle: 'Board Foot Calculator: Lumber Volume & Cost',
    description: 'Work out board feet for hardwood or rough lumber from thickness, width, length and number of boards, with cost.', short: 'Board feet and cost for hardwood and rough lumber.',
    intro: 'Hardwood is usually priced by the board foot. Enter one board size and how many you have.',
    fields: [f('t', 'Thickness', 'in', '1', { hint: '4/4 is 1 in, 8/4 is 2 in' }), f('w', 'Width', 'in', '6'), f('l', 'Length', 'ft', '8'), f('count', 'How many boards', '', '10', { min: 1 }), f('price', 'Price per board foot (optional)', '$', '0')],
    calc: (v) => {
      const one = (v.t * v.w * v.l) / 12, all = one * v.count;
      return { headline: s(Math.round(all * 100) / 100, 'board foot', 'board feet'), headlineLabel: 'Total lumber', rows: [{ label: 'Each board', value: `${n(one, 2)} bd ft` }, { label: 'Linear feet', value: `${n(v.l * v.count)} ft` }, ...(v.price ? [{ label: 'Lumber cost', value: usd(all * v.price) }] : [])], item: { description: 'Lumber, board feet', quantity: Math.round(all * 100) / 100, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Thickness (in) x width (in) x length (ft) ÷ 12 gives board feet.', 'Multiply by the number of boards.'],
    faqs: [
      { q: 'What’s a board foot?', a: 'A piece of wood 1 inch thick, 12 inches wide and 1 foot long, or 144 cubic inches.' },
      { q: 'Do I use the named size or the real size?', a: 'Lumber yards normally charge by the named or rough size, so a 2x4 counts as 2 by 4 inches. Ask your yard how they measure boards under 1 inch.' },
      { q: 'How many board feet are in a 2x4x8?', a: '5.33.' },
    ],
  },
  {
    slug: 'feet-and-inches-calculator', group: 'Measuring', title: 'Feet and inches calculator', metaTitle: 'Feet and Inches Calculator: Add & Subtract Fractions',
    description: 'Add or subtract measurements in feet, inches and fractions down to 1/16. See the answer in decimal feet, inches and metric too.', short: 'Add and subtract tape measurements with fractions.',
    intro: 'Type two measurements just as you read them off the tape. No turning fractions into decimals.',
    fields: [f('af', 'First, feet', 'ft', '8'), f('ai', 'First, inches', 'in', '4'), { ...FRACTION, id: 'an', label: 'First, fraction' }, { id: 'op', label: 'Add or subtract', type: 'select', half: true, initial: 'add', options: [{ value: 'add', label: 'Add' }, { value: 'sub', label: 'Subtract' }] }, f('bf', 'Second, feet', 'ft', '3'), f('bi', 'Second, inches', 'in', '9'), { ...FRACTION, id: 'bn', label: 'Second, fraction', initial: '8' }],
    calc: (v, r) => {
      const a = v.af * 12 + v.ai + Number(r.an) / 16, b = v.bf * 12 + v.bi + Number(r.bn) / 16, x = r.op === 'sub' ? a - b : a + b;
      const sign = x < 0 ? 'minus ' : '', y = Math.abs(x), ft = Math.floor(y / 12 + 1e-9);
      return { headline: `${sign}${n(ft, 0)} ft ${fraction(y - ft * 12, 16)} in`, headlineLabel: r.op === 'sub' ? 'Difference' : 'Total', rows: [{ label: 'In inches', value: `${sign}${fraction(y, 16)} in` }, { label: 'In decimal feet', value: `${sign}${n(y / 12, 4)} ft` }, { label: 'In millimeters', value: `${sign}${n(y * 25.4, 1)} mm` }] };
    },
    how: ['Each measurement is turned into inches.', 'They’re added or subtracted.', 'Every 12 inches goes back to a foot, and the rest shows as a fraction.'],
    faqs: [
      { q: 'How do I read sixteenths on a tape?', a: 'Each small mark is 1/16 of an inch. Two of them make 1/8, four make 1/4 and eight make 1/2.' },
      { q: 'How do I turn inches into decimal feet?', a: 'Divide by 12. So 9 inches is 0.75 feet.' },
    ],
  },
  {
    slug: 'mm-to-inches-calculator', group: 'Measuring', title: 'Millimeters to inches calculator', metaTitle: 'MM to Inches Fraction Calculator (1/16, 1/32, 1/64)',
    description: 'Convert millimeters to inches as a tape measure fraction, to the nearest 1/16, 1/32 or 1/64. Works in reverse too.', short: 'Millimeters to the nearest inch fraction, and back.',
    intro: 'Handy for metric tile, cabinets and hardware. Pick how fine you want the fraction.',
    fields: [{ id: 'dir', label: 'Convert', type: 'select', initial: 'mm', options: [{ value: 'mm', label: 'Millimeters to inches' }, { value: 'in', label: 'Inches to millimeters' }] }, f('x', 'Measurement', '', '19'), { id: 'fine', label: 'Nearest', type: 'select', half: true, initial: '16', options: [{ value: '16', label: '1/16 in' }, { value: '32', label: '1/32 in' }, { value: '64', label: '1/64 in' }] }],
    calc: (v, r) => {
      if (r.dir === 'in') return { headline: `${n(v.x * 25.4, 3)} mm`, headlineLabel: `${n(v.x, 4)} inches is`, rows: [{ label: 'Centimeters', value: n(v.x * 2.54, 3) }, { label: 'As a fraction', value: `${fraction(v.x, Number(r.fine))} in` }] };
      const inch = v.x / 25.4, d = Number(r.fine), off = Math.round(inch * d) / d - inch;
      return { headline: `${fraction(inch, d)} in`, headlineLabel: `${n(v.x, 3)} mm is about`, rows: [{ label: 'Exact inches', value: n(inch, 4) }, { label: 'Rounded by', value: `${n(Math.abs(off) * 25.4, 2)} mm` }, { label: 'Centimeters', value: n(v.x / 10, 3) }] };
    },
    how: ['An inch is exactly 25.4 millimeters, so divide by 25.4.', 'Multiply the part after the decimal point by 16, 32 or 64 and round it.', 'Simplify the fraction. 8/16 is 1/2.'],
    faqs: [
      { q: 'What is 19 mm in inches?', a: '3/4 inch, to the nearest 1/16. It’s really 0.748 inches.' },
      { q: 'How do I type an inch fraction going the other way?', a: 'Use decimals: 1/8 is 0.125, 1/4 is 0.25, 3/8 is 0.375, 1/2 is 0.5 and 3/4 is 0.75.' },
    ],
  },
  {
    slug: 'acreage-calculator', group: 'Measuring', title: 'Acreage calculator', metaTitle: 'Acreage Calculator: Length x Width to Acres',
    description: 'Turn a lot’s length and width into acres, square feet and hectares. Add your price per acre to total a mowing or clearing job.', short: 'Lot size in acres, with a price per acre.',
    intro: 'Enter the lot in feet, yards or meters. Add your price per acre to cost mowing, clearing or spraying.',
    fields: [{ id: 'shape', label: 'Shape', type: 'select', half: true, initial: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'tri', label: 'Triangle' }] }, { id: 'unit', label: 'Measured in', type: 'select', half: true, initial: '1', options: [{ value: '1', label: 'Feet' }, { value: '3', label: 'Yards' }, { value: '3.280839895', label: 'Meters' }] }, f('length', 'Length or base', '', '200'), f('width', 'Width or height', '', '150'), f('price', 'Price per acre (optional)', '$', '0')],
    calc: (v, r) => {
      const area = (v.length * v.width * Number(r.unit) ** 2) / (r.shape === 'tri' ? 2 : 1), ac = area / 43560;
      return { headline: `${n(ac, 3)} acre${n(ac, 3) === '1' ? '' : 's'}`, headlineLabel: 'Lot size', rows: [{ label: 'Square feet', value: n(area, 0) }, { label: 'Hectares', value: n(area * 0.09290304 / 10000, 3) }, ...(v.price ? [{ label: 'Total price', value: usd(ac * v.price) }] : [])], item: { description: `Work priced per acre (${n(area, 0)} sq ft)`, quantity: Math.round(ac * 1000) / 1000, ...(v.price ? { unitPrice: v.price } : {}) } };
    },
    how: ['Length x width gives square feet. Halve it for a triangle.', 'Divide by 43,560 to get acres.'],
    faqs: [
      { q: 'How many square feet are in an acre?', a: '43,560. That’s a square about 209 feet on each side.' },
      { q: 'My lot isn’t a rectangle. What do I do?', a: 'Split it into rectangles and triangles, work each one out and add them up.' },
      { q: 'Can I use this for a sale or a boundary?', a: 'No. Use it to price work. Legal lot sizes come from a survey or the property record.' },
    ],
  },
  {
    slug: 'pool-volume-calculator', group: 'Measuring', title: 'Pool volume calculator', metaTitle: 'Pool Volume Calculator: Gallons by Shape & Depth',
    description: 'Find how many gallons a rectangular, round or oval pool holds from its size and its shallow and deep ends.', short: 'Gallons in a rectangular, round or oval pool.',
    intro: 'Measure the water, not the walls. Enter the depth at the shallow end and the deep end.',
    fields: [{ id: 'shape', label: 'Pool shape', type: 'select', initial: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'round', label: 'Round' }, { value: 'oval', label: 'Oval' }] }, f('length', 'Length or diameter', 'ft', '32'), f('width', 'Width', 'ft', '16', { hint: 'Not used for a round pool' }), f('shallow', 'Shallow end depth', 'ft', '3.5'), f('deep', 'Deep end depth', 'ft', '8')],
    calc: (v, r) => {
      const area = r.shape === 'round' ? Math.PI * (v.length / 2) ** 2 : r.shape === 'oval' ? (Math.PI * v.length * v.width) / 4 : v.length * v.width, avg = (v.shallow + v.deep) / 2, cuFt = area * avg;
      return { headline: `${n(cuFt * 7.48052, 0)} gallons`, headlineLabel: 'Water in the pool, about', rows: [{ label: 'Average depth', value: `${n(avg, 2)} ft` }, { label: 'Surface area', value: `${n(area)} sq ft` }, { label: 'Liters', value: n(cuFt * 28.316847, 0) }] };
    },
    how: ['Work out the surface area for the shape.', 'Average the shallow and deep ends, and multiply.', 'One cubic foot holds about 7.48 US gallons.'],
    faqs: [
      { q: 'What if the floor isn’t an even slope?', a: 'The average is then only rough. Split the pool into sections with their own depths and add them up.' },
      { q: 'Can I use this to add chemicals?', a: 'Use it as a starting estimate, then follow the product label and test the water. Don’t dose from this number alone.' },
    ],
  },
  {
    slug: 'baluster-calculator', group: 'Measuring', title: 'Baluster spacing calculator', metaTitle: 'Baluster Spacing Calculator: Even Gaps for Railings',
    description: 'Get the number of balusters and the exact even gap between two posts, in decimals and tape measure fractions.', short: 'Even baluster gaps between two posts.',
    intro: 'Measure between the posts along a level rail. You get the fewest balusters that keep every gap equal and under your limit.',
    fields: [f('run', 'Distance between posts', 'in', '70', { min: 1 }), f('bw', 'Baluster width', 'in', '1.5', { min: 0.1 }), f('max', 'Widest gap you’ll allow', 'in', '3.75', { min: 0.5, hint: 'Many US codes need gaps under 4 in' })],
    calc: (v) => {
      const count = Math.max(0, up((v.run - v.max) / (v.bw + v.max))), gap = (v.run - count * v.bw) / (count + 1);
      return { headline: s(count, 'baluster'), headlineLabel: 'Between the posts', rows: [{ label: 'Gap', value: `${n(gap, 3)} in (about ${fraction(gap, 16)})` }, { label: 'Center to center', value: `${n(gap + v.bw, 3)} in` }, { label: 'Center of the first, from the post', value: `${n(gap + v.bw / 2, 3)} in` }], ...(v.max >= 4 ? { warning: 'Many codes don’t let a 4 inch ball pass through a guard. Check your local rule before you use gaps this wide.' } : {}), item: { description: 'Balusters', quantity: count } };
    },
    how: ['There’s one more gap than there are balusters.', 'It finds the fewest balusters that keep the gap at or under your limit.', 'The space left after the balusters, divided by the gaps, is the exact gap.'],
    faqs: [
      { q: 'How far apart can balusters be?', a: 'Many US codes say a 4 inch ball must not fit through, so gaps need to be under 4 inches. Some places have different rules, so check with your building department.' },
      { q: 'Does it work on stairs?', a: 'Only if you measure level, not along the slope. Stair guards can have their own rule too.' },
      { q: 'Does this check that my railing is safe or legal?', a: 'No. It’s only the layout math. Height, strength and post fixing still need checking.' },
    ],
    source: { text: 'Boulder County, Colorado, for one, says openings in a required guard must not let a 4 inch ball through.', label: 'Boulder County building publication B32', url: 'https://bouldercounty.gov/property-and-land/land-use/building/building-publications/residential-stairways-handrails-ramps-and-guards-b32/' },
  },
  {
    slug: 'salary-to-hourly-calculator', group: 'Money', title: 'Salary to hourly calculator', metaTitle: 'Salary to Hourly Calculator (and Hourly to Salary)',
    description: 'Turn a yearly salary into an hourly wage, or an hourly wage into a salary. See the weekly, two-weekly and monthly pay too.', short: 'Yearly pay to an hourly wage, and back.',
    intro: 'Useful when you’re hiring, comparing job offers or setting your own pay. All figures are before tax.',
    fields: [{ id: 'dir', label: 'Convert', type: 'select', initial: 'year', options: [{ value: 'year', label: 'Salary to hourly' }, { value: 'hour', label: 'Hourly to salary' }] }, f('pay', 'Pay', '$', '60000', { hint: 'Per year, or per hour if you switched' }), f('hours', 'Hours per week', '', '40', { min: 0.1, max: 168 }), f('weeks', 'Paid weeks per year', '', '52', { min: 1, max: 53 })],
    calc: (v, r) => {
      const h = v.hours * v.weeks, year = r.dir === 'hour' ? v.pay * h : v.pay, hour = year / h;
      return { headline: r.dir === 'hour' ? `${usd(year)} a year` : `${usd(hour)} an hour`, headlineLabel: 'Works out to', rows: [{ label: 'Hours a year', value: n(h, 0) }, { label: 'Per week worked', value: usd(year / v.weeks) }, { label: 'Every two weeks (26 pays)', value: usd(year / 26) }, { label: 'Per month', value: usd(year / 12) }], ...(r.dir === 'hour' && v.pay > 1000 ? { warning: 'That’s a lot for one hour. Is it a yearly figure?' } : {}) };
    },
    how: ['Hours per week x paid weeks gives hours a year. 40 x 52 is 2,080.', 'Salary ÷ hours a year gives the hourly wage.', 'Hourly wage x hours a year gives the salary.'],
    faqs: [
      { q: 'What’s $60,000 a year per hour?', a: '$28.85, at 40 hours a week for 52 weeks.' },
      { q: 'Is this what I should charge customers?', a: 'No. Your rate also has to cover overhead and the hours you can’t bill. Our contractor hourly rate calculator works that out.' },
      { q: 'What does an employee really cost?', a: 'More than the wage. Payroll taxes, insurance and paid time off come on top, and they depend on where you are.' },
    ],
  },
  {
    slug: 'overtime-calculator', group: 'Money', title: 'Overtime calculator', metaTitle: 'Overtime Calculator: Time and a Half & Double Time',
    description: 'Work out overtime pay at time and a half or double time. Enter the hourly rate and hours to see gross pay for the week.', short: 'Weekly pay with time and a half or double time.',
    intro: 'Enter the hourly rate, then regular and overtime hours. You get the overtime rate and the total before tax.',
    fields: [f('rate', 'Hourly pay', '$', '25'), f('reg', 'Regular hours', '', '40', { max: 168 }), f('ot', 'Overtime hours', '', '8', { max: 168 }), { id: 'x', label: 'Overtime rate', type: 'select', half: true, initial: '1.5', options: [{ value: '1.5', label: 'Time and a half' }, { value: '2', label: 'Double time' }] }],
    calc: (v, r) => {
      const or = v.rate * Number(r.x), a = v.rate * v.reg, b = or * v.ot;
      if (v.reg + v.ot > 168) return 'There are only 168 hours in a week.';
      return { headline: usd(a + b), headlineLabel: 'Pay before tax', rows: [{ label: 'Regular pay', value: usd(a) }, { label: 'Overtime rate', value: `${usd(or)} an hour` }, { label: 'Overtime pay', value: usd(b) }, { label: 'Total hours', value: n(v.reg + v.ot, 2) }] };
    },
    how: ['Hourly pay x 1.5 is time and a half. Double time is x 2.', 'Regular hours x hourly pay gives regular pay.', 'Add overtime hours x the overtime rate.'],
    faqs: [
      { q: 'What’s time and a half for $25 an hour?', a: '$37.50.' },
      { q: 'When does overtime start?', a: 'Under US federal law it’s generally after 40 hours in a workweek for covered employees. Some states and every Canadian province have their own rules, so check yours.' },
      { q: 'Are salaried staff owed overtime?', a: 'Some are. It depends on the job and the pay, not just on being salaried. The labor department for your area can tell you.' },
    ],
    source: { text: 'US federal law sets overtime at no less than time and a half after 40 hours in a workweek for covered employees.', label: 'US Department of Labor, Overtime Pay', url: 'https://www.dol.gov/agencies/whd/overtime' },
  },
  {
    slug: 'mileage-calculator', group: 'Money', title: 'Mileage calculator', metaTitle: 'Mileage Calculator 2027: Reimbursement & Trip Charge',
    description: 'Work out mileage reimbursement or a travel charge from your miles and trips, using the 2027 IRS business rate or your own.', short: 'Mileage reimbursement or a travel charge.',
    intro: 'Enter the one-way distance and how many trips. The 2027 IRS business rate is filled in, and you can use your own.',
    fields: [f('miles', 'Miles, one way', '', '18'), { id: 'way', label: 'Trip', type: 'select', half: true, initial: '2', options: [{ value: '2', label: 'There and back' }, { value: '1', label: 'One way' }] }, f('trips', 'Number of trips', '', '5', { min: 1 }), f('rate', 'Rate per mile', '$', '0.765', { hint: 'IRS business rate for 2027' })],
    calc: (v, r) => {
      const miles = v.miles * Number(r.way) * v.trips;
      return { headline: usd(miles * v.rate), headlineLabel: 'Mileage total', rows: [{ label: 'Total miles', value: n(miles) }, { label: 'Per trip', value: usd((miles * v.rate) / v.trips) }], item: { description: `Travel, ${n(miles)} miles at $${n(v.rate, 3)} a mile`, quantity: 1, unitPrice: Math.round(miles * v.rate * 100) / 100 } };
    },
    how: ['One-way miles x 2 gives a round trip.', 'Multiply by the number of trips.', 'Multiply by the rate per mile.'],
    faqs: [
      { q: 'What’s the IRS mileage rate for 2027?', a: '76.5 cents a mile for business use, from January 1, 2027. It was 76 cents for July to December 2026, and 72.5 cents for January to June 2026.' },
      { q: 'I’m in Canada. Which rate do I use?', a: 'The Canada Revenue Agency publishes its own rates per kilometer. Type in that rate, and enter kilometers instead of miles.' },
      { q: 'Can I charge customers for travel?', a: 'Many contractors do for longer drives. Show it as its own line on the estimate so there are no surprises.' },
      { q: 'Do I need to keep a log?', a: 'If you’re claiming mileage on your taxes, keep one with dates, places and the reason for each trip, and ask an accountant what applies to you.' },
    ],
    source: { text: 'The IRS business mileage rate for 2027 is 76.5 cents a mile, up half a cent from July 2026.', label: 'IRS news release, December 28, 2026', url: 'https://www.irs.gov/newsroom/irs-sets-an-increase-in-the-business-standard-mileage-rate-to-765-cents-per-mile-for-2027' },
  },
  {
    slug: 'discount-calculator', group: 'Money', title: 'Discount calculator', metaTitle: 'Discount Calculator: Percent Off & Final Price',
    description: 'Work out a price after a percent off, how much the customer saves and what the discount does to your profit.', short: 'Price after a discount, and what it costs you.',
    intro: 'Enter the price and the discount. Add your cost and you’ll see how much profit the discount really takes.',
    fields: [f('price', 'Full price', '$', '1200'), f('off', 'Discount', '%', '10', { max: 100 }), f('cost', 'Your cost for the job (optional)', '$', '0'), f('tax', 'Sales tax (optional)', '%', '0', { max: 50 })],
    calc: (v) => {
      const save = (v.price * v.off) / 100, now = v.price - save, rows: Row[] = [{ label: 'Customer saves', value: usd(save) }];
      if (v.tax) rows.push({ label: 'With tax', value: usd(now * (1 + v.tax / 100)) });
      if (v.cost) { rows.push({ label: 'Profit at full price', value: usd(v.price - v.cost) }, { label: 'Profit after discount', value: usd(now - v.cost) }); if (v.price > v.cost) rows.push({ label: 'Profit given up', value: `${n((save / (v.price - v.cost)) * 100)}%` }); }
      return { headline: usd(now), headlineLabel: 'Price after discount', rows, item: { description: `Work, after ${n(v.off, 2)}% discount`, quantity: 1, unitPrice: Math.round(now * 100) / 100 }, ...(v.cost && now < v.cost ? { warning: 'That’s below your cost, so you’d lose money on the job.' } : {}) };
    },
    how: ['Price x discount ÷ 100 gives the saving.', 'Price minus the saving is what they pay.', 'The whole discount comes out of your profit, because your cost stays the same.'],
    faqs: [
      { q: 'How much profit does a 10% discount cost?', a: 'More than 10%. On a $1,200 job that costs you $900, 10% off is $120, which is 40% of your $300 profit.' },
      { q: 'What can I offer instead?', a: 'Take something out of the job, or offer a better date. That keeps your price the same for the same work.' },
    ],
  },
  {
    slug: 'paypal-fee-calculator', group: 'Money', title: 'PayPal fee calculator', metaTitle: 'PayPal Fee Calculator: What You Keep on an Invoice',
    description: 'See the PayPal fee on a customer payment, what you keep, and how much to ask for so you end up with the full amount.', short: 'The fee on a payment, and what you keep.',
    intro: 'Enter what the customer pays. PayPal’s US invoice rate is filled in, and you can type in Stripe, Square or any other rate.',
    fields: [f('amount', 'Payment', '$', '500'), f('pct', 'Fee', '%', '3.49', { max: 50, hint: 'Cards on a PayPal invoice: 2.99' }), f('fixed', 'Plus fixed fee', '$', '0.49')],
    calc: (v) => {
      const fee = Math.round((v.amount * v.pct + v.fixed * 100)) / 100, net = v.amount - fee, ask = (v.amount + v.fixed) / (1 - v.pct / 100);
      return { headline: usd(net), headlineLabel: 'You keep', rows: [{ label: 'Fee', value: usd(fee) }, ...(v.amount ? [{ label: 'Fee as a share', value: `${n((fee / v.amount) * 100, 2)}%` }] : []), { label: `To end up with ${usd(v.amount)}, ask for`, value: usd(ask) }], ...(net < 0 ? { warning: 'The fee is bigger than the payment.' } : {}) };
    },
    how: ['Payment x the percentage, plus the fixed fee, is the total fee.', 'Payment minus the fee is what you keep.', 'To keep the full amount: (amount + fixed fee) ÷ (1 − the percentage).'],
    faqs: [
      { q: 'What does PayPal charge on an invoice?', a: 'In the US it’s 3.49% plus $0.49 when they pay with PayPal or Venmo, and 2.99% plus $0.49 for cards, as of November 4, 2026. Other countries and payment types differ.' },
      { q: 'Can I pass the fee on to my customer?', a: 'Not always. Card companies, PayPal’s terms and some places limit or ban added fees. Building it into your price is simpler.' },
      { q: 'What’s the cheapest way to be paid?', a: 'Checks and bank transfers usually cost the least. On bigger jobs the fee adds up, so it’s worth offering one.' },
    ],
    source: { text: 'PayPal’s US invoice rate is 3.49% plus $0.49 for PayPal and Venmo payments, and 2.99% plus $0.49 for cards.', label: 'PayPal merchant fees, updated November 4, 2026', url: 'https://www.paypal.com/us/business/paypal-business-fees' },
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
