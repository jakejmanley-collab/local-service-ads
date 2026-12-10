// Shared types and math for estimates and invoices (used by the maker, the
// public share page and the API).

export type DocKind = 'estimate' | 'invoice';

export interface LineItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export interface BusinessInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  license: string;
  logo: string; // small data URL, or ''
}

export interface DocData {
  kind: DocKind;
  number: string;
  date: string; // YYYY-MM-DD
  dueDate: string; // estimate: valid until; invoice: due date
  business: BusinessInfo;
  customer: { name: string; address: string; email: string; phone: string };
  jobTitle: string;
  items: LineItem[];
  taxRate: number; // percent
  discount: number; // flat amount
  deposit: number; // estimate: deposit requested; invoice: amount already paid
  notes: string;
  paymentLink: string; // contractor's own Stripe/Square/PayPal/Venmo link
}

export interface SharedDocRecord {
  id: string;
  doc: DocData;
  status: 'sent' | 'viewed' | 'approved';
  createdAt: string;
  viewedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  ownerKeyHash: string;
}

export const emptyBusiness: BusinessInfo = { name: '', phone: '', email: '', address: '', license: '', logo: '' };

export function today(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function blankDoc(kind: DocKind, business: BusinessInfo = emptyBusiness, items?: LineItem[]): DocData {
  return {
    kind,
    number: kind === 'estimate' ? 'EST-1001' : 'INV-1001',
    date: today(),
    dueDate: today(kind === 'estimate' ? 30 : 14),
    business,
    customer: { name: '', address: '', email: '', phone: '' },
    jobTitle: '',
    items: items && items.length ? items : [{ description: '', qty: 1, unitPrice: 0 }],
    taxRate: 0,
    discount: 0,
    deposit: 0,
    notes:
      kind === 'estimate'
        ? 'Thanks for the opportunity. Prices are good for 30 days. Any extra work will be quoted before it starts.'
        : 'Thank you for your business!',
    paymentLink: '',
  };
}

export function totals(doc: DocData) {
  const subtotal = doc.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.unitPrice) || 0), 0);
  const discount = Math.min(Math.max(Number(doc.discount) || 0, 0), subtotal);
  const taxable = subtotal - discount;
  const tax = taxable * ((Number(doc.taxRate) || 0) / 100);
  const total = taxable + tax;
  const deposit = Math.max(Number(doc.deposit) || 0, 0);
  return { subtotal, discount, tax, total, deposit, balance: Math.max(total - deposit, 0) };
}

export function money(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function fmtDate(iso: string) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Turn an estimate into an invoice: same job and items, new number and dates. */
export function toInvoice(doc: DocData): DocData {
  const num = doc.number.replace(/^EST/i, 'INV');
  return {
    ...doc,
    kind: 'invoice',
    number: num === doc.number ? `INV-${doc.number}` : num,
    date: today(),
    dueDate: today(14),
    notes: 'Thank you for your business!',
  };
}

/** Keep only expected fields with sane sizes (used server-side before storing). */
export function sanitizeDoc(input: unknown): DocData | null {
  if (!input || typeof input !== 'object') return null;
  const d = input as Record<string, any>;
  const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '');
  const num = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(Math.min(n, 1e9), -1e9) : 0;
  };
  if (d.kind !== 'estimate' && d.kind !== 'invoice') return null;
  const logo = str(d.business?.logo, 200_000);
  const link = str(d.paymentLink, 500);
  return {
    kind: d.kind,
    number: str(d.number, 40),
    date: str(d.date, 10),
    dueDate: str(d.dueDate, 10),
    business: {
      name: str(d.business?.name, 120),
      phone: str(d.business?.phone, 40),
      email: str(d.business?.email, 120),
      address: str(d.business?.address, 200),
      license: str(d.business?.license, 60),
      logo: logo.startsWith('data:image/') ? logo : '',
    },
    customer: {
      name: str(d.customer?.name, 120),
      address: str(d.customer?.address, 200),
      email: str(d.customer?.email, 120),
      phone: str(d.customer?.phone, 40),
    },
    jobTitle: str(d.jobTitle, 160),
    items: (Array.isArray(d.items) ? d.items : []).slice(0, 60).map((i: any) => ({
      description: str(i?.description, 400),
      qty: num(i?.qty),
      unitPrice: num(i?.unitPrice),
    })),
    taxRate: Math.min(Math.max(num(d.taxRate), 0), 100),
    discount: Math.max(num(d.discount), 0),
    deposit: Math.max(num(d.deposit), 0),
    notes: str(d.notes, 2000),
    paymentLink: /^https:\/\//i.test(link) ? link : '',
  };
}
