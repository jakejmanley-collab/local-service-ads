'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ListPlus, Plus, X } from 'lucide-react';
import DocPreview from './DocPreview';
import SentList, { SentEntry } from './SentList';
import InstallApp from '@/components/InstallApp';
import {
  BusinessInfo,
  DOC_LABEL,
  DocData,
  DocKind,
  LineItem,
  PAYMENT_METHODS,
  blankDoc,
  emptyBusiness,
  money,
  toInvoice,
  toQuote,
  toReceipt,
  today,
  totals,
} from '@/lib/docs';

const BUSINESS_KEY = 'aretifi.business';
const SENT_KEY = 'aretifi.sent';
const draftKey = (k: DocKind) => `aretifi.draft.${k}`;

const TRADES = [
  'General Contractor', 'Handyman', 'Plumber', 'Electrician', 'HVAC', 'Painter', 'Roofer',
  'Landscaper / Lawn Care', 'House Cleaner', 'Pressure Washer', 'Flooring', 'Other',
];

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Only visitors who have signed in download the account code, so the makers stay quick for everyone else.
const signedIn = () => { try { return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k)); } catch { return false; } };
const account = () => import('@/components/pro/useAccount');

interface SavedCustomer { key: string; name: string; email: string; phone: string; address: string; lastId: string }

function addDays(iso: string, days: number) {
  const t = Date.parse(`${iso}T00:00:00Z`);
  return Number.isFinite(t) ? new Date(t + days * 86400000).toISOString().slice(0, 10) : '';
}

function bumpNumber(n: string) {
  const m = n.match(/^(.*?)(\d+)$/);
  if (!m) return n;
  return m[1] + String(Number(m[2]) + 1).padStart(m[2].length, '0');
}

export default function DocMaker({
  kind,
  presetItems,
  presetJobTitle,
  presetTrade,
  presetExclusions,
}: {
  kind: DocKind;
  presetItems?: LineItem[];
  presetJobTitle?: string;
  presetTrade?: string;
  presetExclusions?: string;
}) {
  const [doc, setDoc] = useState<DocData>(() => {
    // Dates are filled in after load: this page is built ahead of time, so a
    // build-day date would not match the visitor's and React would redraw the page.
    const d = { ...blankDoc(kind, emptyBusiness, presetItems), date: '', dueDate: '' };
    return { ...d, ...(presetJobTitle && { jobTitle: presetJobTitle }), ...(presetExclusions && { exclusions: presetExclusions }) };
  });
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [sent, setSent] = useState<SentEntry[]>([]);
  const [shareUrl, setShareUrl] = useState('');
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [copied, setCopied] = useState(false);

  // Pro
  const [pro, setPro] = useState(false);
  const [customers, setCustomers] = useState<SavedCustomer[]>([]);
  const [savedToAccount, setSavedToAccount] = useState(false);
  const [proNote, setProNote] = useState('');

  // AI fill
  const [aiTrade, setAiTrade] = useState(presetTrade || '');
  const [aiJob, setAiJob] = useState('');
  const [aiZip, setAiZip] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Load saved business details and draft (browser only).
  useEffect(() => {
    const business = readJSON<BusinessInfo>(BUSINESS_KEY, emptyBusiness);
    const draft = presetItems ? null : readJSON<DocData | null>(draftKey(kind), null);
    const fresh = blankDoc(kind);
    setDoc((d) => (draft ? { ...draft, kind, business } : { ...d, business, date: fresh.date, dueDate: fresh.dueDate }));
    setSent(readJSON<SentEntry[]>(SENT_KEY, []));
    setLoaded(true);
  }, [kind, presetItems]);

  // Signed in with Pro: bring in saved customers, business details, and a job to copy.
  useEffect(() => {
    if (!loaded || !signedIn()) return;
    let gone = false;
    (async () => {
      const query = new URLSearchParams(window.location.search);
      const copy = query.get('copy'), forCustomer = query.get('customer');
      try {
        const [{ api }, { groupCustomers }] = await Promise.all([account(), import('@/components/pro/AccountHome')]);
        const me = await api('/api/pro/account');
        const { docs } = me.pro || copy ? await api('/api/pro/docs') : { docs: [] };
        const from = copy ? ((await api(`/api/pro/docs?id=${encodeURIComponent(copy)}`)).doc as DocData) : null;
        if (gone) return;
        setPro(me.pro);
        const list: SavedCustomer[] = groupCustomers(docs);
        setCustomers(me.pro ? list : []);
        const newest = docs.find((x: { kind: DocKind }) => x.kind === kind);
        const next = newest ? bumpNumber(newest.number) : '';
        setDoc((d) => {
          const business = d.business.name || !me.business.name ? d.business : (me.business as BusinessInfo);
          if (from) {
            const made = from.kind === kind ? { ...from, date: today(), dueDate: blankDoc(kind).dueDate } : kind === 'invoice' ? toInvoice(from) : kind === 'receipt' ? toReceipt(from) : kind === 'quote' ? toQuote(from) : { ...from, kind };
            return { ...made, business, number: from.kind === kind ? next || made.number : made.number };
          }
          // A second device would otherwise start again at 1001.
          const number = d.number === blankDoc(kind).number && next ? next : d.number;
          const c = forCustomer && list.find((x) => x.lastId === forCustomer);
          return { ...(c ? blankDoc(kind) : d), business, number, ...(c && { customer: { name: c.name, email: c.email, phone: c.phone, address: c.address } }) };
        });
        if (copy || forCustomer) window.history.replaceState(null, '', window.location.pathname);
      } catch (e: any) {
        if (!gone) setProNote(e.status === 401 ? 'You’ve been signed out. Sign in again to save jobs to your account.' : 'We couldn’t reach your account, so nothing will be saved to it right now.');
      }
    })();
    return () => { gone = true; };
  }, [loaded, kind]);

  // Save as they type.
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(BUSINESS_KEY, JSON.stringify(doc.business));
      if (!presetItems) localStorage.setItem(draftKey(doc.kind), JSON.stringify(doc));
    } catch {
      /* storage full (big logo) — ignore */
    }
  }, [doc, loaded, presetItems]);

  const set = <K extends keyof DocData>(k: K, v: DocData[K]) => setDoc((d) => ({ ...d, [k]: v }));
  const setBiz = (k: keyof BusinessInfo, v: string) => setDoc((d) => ({ ...d, business: { ...d.business, [k]: v } }));
  const setCust = (k: keyof DocData['customer'], v: string) => setDoc((d) => ({ ...d, customer: { ...d.customer, [k]: v } }));
  const setItem = (i: number, patch: Partial<LineItem>) =>
    setDoc((d) => ({ ...d, items: d.items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)) }));

  const t = totals(doc);
  const isEstimate = doc.kind === 'estimate';
  const isQuote = doc.kind === 'quote';
  const isOffer = isEstimate || isQuote; // sent before the work, for the customer to say yes to
  const isReceipt = doc.kind === 'receipt';
  const kindLabel = DOC_LABEL[doc.kind];
  const kindWord = kindLabel.toLowerCase();

  function onLogo(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 240;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setBiz('logo', canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function aiFill() {
    setAiError('');
    if (aiJob.trim().length < 10) {
      setAiError('Describe the job in a sentence or two first.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch('/api/tools/estimate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trade: aiTrade, job: aiJob, zip: aiZip }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Something went wrong');
      setDoc((d) => ({
        ...d,
        jobTitle: json.jobTitle || d.jobTitle,
        items: json.items,
        // The AI's note says what isn't covered. Quotes have their own box for that.
        ...(d.kind === 'quote'
          ? { exclusions: json.notes || d.exclusions }
          : { notes: json.notes ? `${json.notes}\n\n${d.notes}`.trim() : d.notes }),
      }));
      setTab('preview');
    } catch (e: any) {
      setAiError(e.message || 'Something went wrong');
    } finally {
      setAiLoading(false);
    }
  }

  async function share() {
    setShareError('');
    setShareUrl('');
    if (!doc.business.name.trim()) {
      setShareError('Add your business name first.');
      return;
    }
    if (!doc.customer.name.trim()) {
      setShareError('Add your customer’s name first.');
      return;
    }
    setSharing(true);
    try {
      const json = await send();
      setSavedToAccount(!!json.saved);
      const url = `${window.location.origin}/d/${json.id}`;
      setShareUrl(url);
      if (json.saved) return; // it's in their account, so it doesn't go in this device's list too
      const entry: SentEntry = {
        id: json.id,
        key: json.key,
        kind: doc.kind,
        number: doc.number,
        customer: doc.customer.name,
        total: doc.kind === 'invoice' ? t.balance : t.total,
        createdAt: new Date().toISOString(),
        status: 'sent',
        dueDate: doc.dueDate,
        phone: doc.customer.phone,
        email: doc.customer.email,
        business: doc.business.name,
        businessPhone: doc.business.phone,
      };
      saveSent([entry, ...sent].slice(0, 50));
    } catch (e: any) {
      setShareError(e.message || 'Could not create the link');
    } finally {
      setSharing(false);
    }
  }

  async function send() {
    if (pro) return (await account()).api('/api/docs', { method: 'POST', body: { doc } });
    const res = await fetch('/api/docs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doc }) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Could not create the link');
    return json;
  }

  function saveSent(next: SentEntry[]) {
    setSent(next);
    try {
      localStorage.setItem(SENT_KEY, JSON.stringify(next));
    } catch {
      /* storage full: the list still works until the page closes */
    }
  }

  function newDoc(k: DocKind) {
    setDoc((d) => ({ ...blankDoc(k, d.business), number: bumpNumber(d.number) }));
    setShareUrl('');
  }

  const shareText = `${doc.business.name || 'Your contractor'} sent you ${isReceipt || isQuote ? 'a' : 'an'} ${kindWord} for ${money(t.total)}: ${shareUrl}`;

  const input = 'field';
  const label = 'field-label';
  const card = 'panel';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      {/* Mobile: keep the way to preview/send in reach while editing */}
      {tab === 'edit' && (
        <div className="lg:hidden no-print fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 p-3 flex items-center gap-3">
          <span className="font-bold text-lg">{money(t.total)}</span>
          <button
            onClick={() => {
              setTab('preview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn btn-primary flex-1"
          >
            Preview &amp; send →
          </button>
        </div>
      )}

      {/* Mobile tabs */}
      <div className="lg:hidden flex bg-slate-100 rounded-lg p-1 mb-4 no-print">
        {(['edit', 'preview'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`flex-1 min-h-[40px] rounded-md text-[15px] font-bold ${tab === k ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}
          >
            {k === 'edit' ? 'Edit' : 'Preview'}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* ── FORM ── */}
        <div className={`min-w-0 space-y-5 no-print ${tab === 'preview' ? 'hidden lg:block' : ''}`}>
          {/* AI fill. Not on receipts: those must show what was really charged, not suggested prices. */}
          {!isReceipt && (
          <div className="bg-blue-50 rounded-xl p-5">
            <p className="font-bold text-lg">Describe the job, get the line items</p>
            <p className="text-slate-600 text-[15px] mb-4">AI drafts an itemized {kindWord} with suggested prices. You can change anything.</p>
            <div className="grid sm:grid-cols-3 gap-3 mb-3">
              <select value={aiTrade} onChange={(e) => setAiTrade(e.target.value)} aria-label="Your trade" className="field sm:col-span-2">
                <option value="">Your trade…</option>
                {TRADES.map((tr) => (
                  <option key={tr}>{tr}</option>
                ))}
              </select>
              <input value={aiZip} onChange={(e) => setAiZip(e.target.value.replace(/\D/g, '').slice(0, 5))} placeholder="Zip (optional)" aria-label="Zip code (optional)" className="field" />
            </div>
            <textarea
              value={aiJob}
              onChange={(e) => setAiJob(e.target.value)}
              rows={3}
              placeholder="e.g. Replace a leaking 40 gallon gas water heater in a garage, haul away the old one, new shutoff valve"
              aria-label="Describe the job"
              className="field mb-3"
            />
            {aiError && <p role="alert" className="text-red-700 text-[15px] mb-3">{aiError}</p>}
            <button onClick={aiFill} disabled={aiLoading} className="btn btn-primary w-full">
              <ListPlus className="w-5 h-5" aria-hidden />
              {aiLoading ? 'Writing your line items…' : 'Fill in my line items'}
            </button>
            <p className="text-slate-600 text-sm mt-2.5">{isQuote ? 'A quote is a price you stick to, so check every line against your own costs before you send it.' : 'Suggested prices are a starting point. Always check them against your own costs.'}</p>
          </div>
          )}

          {/* Payment received */}
          {isReceipt && (
            <div className="bg-green-50 rounded-xl p-5">
              <p className="font-bold text-lg mb-3">Payment received</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className={label} htmlFor="paid-by">Paid by</label>
                  <select id="paid-by" className={`${input} bg-white`} value={doc.paymentMethod || ''} onChange={(e) => set('paymentMethod', e.target.value)}>
                    <option value="">Choose…</option>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="paid-date">Date paid</label>
                  <input id="paid-date" className={input} type="date" value={doc.date} onChange={(e) => set('date', e.target.value)} />
                </div>
                <div>
                  <label className={label} htmlFor="paid-amount">Amount paid ($)</label>
                  <input
                    id="paid-amount"
                    className={input}
                    type="number"
                    min="0"
                    step="any"
                    value={doc.deposit || ''}
                    onChange={(e) => set('deposit', Number(e.target.value))}
                    placeholder={t.total.toFixed(2)}
                  />
                  <p className="text-sm text-slate-500 mt-1">Leave blank if paid in full.</p>
                </div>
                <div>
                  <label className={label} htmlFor="paid-ref">Check # or reference (optional)</label>
                  <input id="paid-ref" className={input} value={doc.paymentRef || ''} onChange={(e) => set('paymentRef', e.target.value)} placeholder="1042" />
                  <p className="text-sm text-slate-500 mt-1">Never type a full card number here.</p>
                </div>
              </div>
            </div>
          )}

          {/* Business */}
          <div className={card}>
            <p className="font-bold text-lg mb-4">Your business <span className="text-slate-500 font-normal text-sm">(saved on this device)</span></p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className={label}>Business name</label>
                <input className={input} value={doc.business.name} onChange={(e) => setBiz('name', e.target.value)} placeholder="Acme Plumbing" />
              </div>
              <div>
                <label className={label}>Phone</label>
                <input className={input} value={doc.business.phone} onChange={(e) => setBiz('phone', e.target.value)} placeholder="(555) 555-0123" />
              </div>
              <div>
                <label className={label}>Email</label>
                <input className={input} type="email" value={doc.business.email} onChange={(e) => setBiz('email', e.target.value)} placeholder="you@business.com" />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>Address</label>
                <input className={input} value={doc.business.address} onChange={(e) => setBiz('address', e.target.value)} placeholder="123 Main St, Springfield, IL" />
              </div>
              <div>
                <label className={label}>License # (optional)</label>
                <input className={input} value={doc.business.license} onChange={(e) => setBiz('license', e.target.value)} />
              </div>
              <div>
                <label className={label}>Logo (optional)</label>
                <div className="flex items-center gap-2">
                  <input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} aria-label="Upload your logo" className="w-full min-w-0 text-sm text-slate-500 file:mr-3 file:rounded-lg file:border file:border-solid file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-[15px] file:font-medium file:text-slate-800 hover:file:border-blue-500" />
                  {doc.business.logo && (
                    <button onClick={() => setBiz('logo', '')} className="text-sm text-red-700 font-medium">
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Customer + details */}
          <div className={card}>
            <p className="font-bold text-lg mb-4">Customer &amp; details</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {customers.length > 0 && (
                <div className="sm:col-span-2">
                  <label className={label} htmlFor="saved-customer">Saved customer</label>
                  <select id="saved-customer" className={input} value="" onChange={(e) => { const c = customers.find((x) => x.key === e.target.value); if (c) set('customer', { name: c.name, email: c.email, phone: c.phone, address: c.address }); }}>
                    <option value="">Pick a customer to fill in their details</option>
                    {customers.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className={label}>Customer name</label>
                <input className={input} value={doc.customer.name} onChange={(e) => setCust('name', e.target.value)} placeholder="Jane Smith" />
              </div>
              <div>
                <label className={label}>Customer phone</label>
                <input className={input} value={doc.customer.phone} onChange={(e) => setCust('phone', e.target.value)} />
              </div>
              <div>
                <label className={label}>Customer email</label>
                <input className={input} type="email" value={doc.customer.email} onChange={(e) => setCust('email', e.target.value)} />
              </div>
              <div>
                <label className={label}>Job address</label>
                <input className={input} value={doc.customer.address} onChange={(e) => setCust('address', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>Job title</label>
                <input className={input} value={doc.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} placeholder="Water heater replacement" />
              </div>
              <div>
                <label className={label}>{kindLabel} #</label>
                <input className={input} value={doc.number} onChange={(e) => set('number', e.target.value)} />
              </div>
              {!isReceipt && (
                <>
                  <div>
                    <label className={label}>Date</label>
                    <input className={input} type="date" value={doc.date} onChange={(e) => set('date', e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>{isOffer ? 'Valid until' : 'Due date'}</label>
                    <input className={input} type="date" value={doc.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
                    {!isOffer && (
                      <div className="flex flex-wrap gap-x-3 mt-1.5 text-sm">
                        {([[0, 'Due now'], [7, '7 days'], [14, '14 days'], [30, '30 days']] as const).map(([d, l]) => (
                          <button key={d} type="button" onClick={() => set('dueDate', addDays(doc.date || today(), d))} className={`py-1 ${doc.dueDate && doc.dueDate === addDays(doc.date, d) ? 'font-bold text-slate-900' : 'btn-text'}`}>
                            {l}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Items */}
          <div className={card}>
            <p className="font-bold text-lg mb-4">Line items</p>
            <div className="space-y-3">
              {doc.items.map((it, i) => (
                <div key={i} className="rounded-lg p-3 bg-slate-50">
                  <textarea
                    className={`${input} mb-2`}
                    rows={2}
                    value={it.description}
                    onChange={(e) => setItem(i, { description: e.target.value })}
                    placeholder="Labor, materials, or a service"
                  />
                  <div className="flex gap-2 items-end">
                    <div className="w-20">
                      <label className={label}>Qty</label>
                      <input className={input} type="number" min="0" step="any" value={it.qty} onChange={(e) => setItem(i, { qty: Number(e.target.value) })} />
                    </div>
                    <div className="w-32">
                      <label className={label}>Rate ($)</label>
                      <input className={input} type="number" min="0" step="any" value={it.unitPrice} onChange={(e) => setItem(i, { unitPrice: Number(e.target.value) })} />
                    </div>
                    <div className="flex-1 text-right font-bold pb-3">{money((Number(it.qty) || 0) * (Number(it.unitPrice) || 0))}</div>
                    <button
                      onClick={() => setDoc((d) => ({ ...d, items: d.items.length > 1 ? d.items.filter((_, idx) => idx !== i) : d.items }))}
                      className="w-10 h-11 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-700 hover:bg-slate-200/60"
                      aria-label="Remove line"
                    >
                      <X className="w-[18px] h-[18px]" aria-hidden />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setDoc((d) => ({ ...d, items: [...d.items, { description: '', qty: 1, unitPrice: 0 }] }))}
              className="btn btn-secondary w-full mt-3"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden /> Add line item
            </button>

            <div className="grid grid-cols-3 gap-3 mt-4 [&>*]:min-w-0">
              <div>
                <label className={label}>Tax %</label>
                <input className={input} type="number" min="0" step="any" value={doc.taxRate} onChange={(e) => set('taxRate', Number(e.target.value))} />
              </div>
              <div>
                <label className={label}>Discount ($)</label>
                <input className={input} type="number" min="0" step="any" value={doc.discount} onChange={(e) => set('discount', Number(e.target.value))} />
              </div>
              {!isReceipt && (
                <div>
                  <label className={label}>{isOffer ? 'Deposit ($)' : 'Already paid ($)'}</label>
                  <input className={input} type="number" min="0" step="any" value={doc.deposit} onChange={(e) => set('deposit', Number(e.target.value))} />
                </div>
              )}
            </div>
          </div>

          {/* Notes + payment */}
          <div className={card}>
            {isQuote && (
              <div className="mb-4">
                <label className={label} htmlFor="exclusions">Not included &amp; assumptions</label>
                <textarea
                  id="exclusions"
                  className={input}
                  rows={3}
                  value={doc.exclusions || ''}
                  onChange={(e) => set('exclusions', e.target.value)}
                  placeholder="e.g. Drywall repair is not included. Assumes the shutoff valve works."
                />
                <p className="text-sm text-slate-500 mt-1">Your price is fixed, so say what it doesn’t cover.</p>
              </div>
            )}
            <label className={label}>Notes for your customer</label>
            <textarea className={`${input} ${isReceipt ? '' : 'mb-3'}`} rows={3} value={doc.notes} onChange={(e) => set('notes', e.target.value)} />
            {!isReceipt && (
              <>
            <label className={label}>Your payment link (optional)</label>
            <input
              className={input}
              value={doc.paymentLink}
              onChange={(e) => set('paymentLink', e.target.value.trim())}
              placeholder="https://… your Stripe, Square, PayPal or Venmo link"
            />
            <p className="text-sm text-slate-500 mt-1">Shows a “{isOffer ? 'Pay deposit' : 'Pay now'}” button on the online {kindWord}. Payments go straight to you.</p>
              </>
            )}
          </div>
        </div>

        {/* ── PREVIEW + ACTIONS ── */}
        {/* print:block: paper is narrower than the lg breakpoint, so without it desktop PDFs come out blank */}
        <div className={`min-w-0 space-y-4 ${tab === 'edit' ? 'hidden lg:block print:block' : ''}`}>
          <div className="no-print panel space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-600">{isQuote ? 'Fixed price' : 'Total'}</span>
              <span className="font-display text-3xl font-bold">{money(t.total)}</span>
            </div>
            <button onClick={share} disabled={sharing} className="btn btn-primary btn-lg w-full">
              {sharing ? 'Creating link…' : isEstimate ? 'Send a link they can approve' : isQuote ? 'Send a link they can accept' : isReceipt ? 'Send a receipt link' : doc.paymentLink ? 'Send a link they can pay' : 'Send an invoice link'}
            </button>
            {shareError && <p role="alert" className="text-red-700 text-[15px]">{shareError}</p>}
            {proNote && <p className="text-amber-900 bg-amber-50 rounded-lg p-3 text-[15px]">{proNote} <Link href="/account" className="btn-text">Your account</Link></p>}
            {pro && doc.kind === 'invoice' && !doc.customer.email.trim() && <p className="text-[15px] text-slate-600">Add your customer’s email and we’ll send reminders if it isn’t paid.</p>}
            {shareUrl && (
              <div className="bg-green-50 rounded-lg p-4 space-y-3">
                <p className="text-[15px] font-bold text-green-900">Your link is ready. Send it to {doc.customer.name || 'your customer'}:</p>
                <input readOnly value={shareUrl} aria-label="Link to send" className={input} onFocus={(e) => e.target.select()} />
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="btn btn-secondary px-2"
                  >
                    {copied ? 'Copied!' : 'Copy link'}
                  </button>
                  <a href={`sms:${doc.customer.phone}?&body=${encodeURIComponent(shareText)}`} className="btn btn-secondary px-2">
                    Text it
                  </a>
                  <a
                    href={`mailto:${doc.customer.email}?subject=${encodeURIComponent(`${kindLabel} #${doc.number} from ${doc.business.name}`)}&body=${encodeURIComponent(shareText)}`}
                    className="btn btn-secondary px-2"
                  >
                    Email it
                  </a>
                </div>
              </div>
            )}
            {shareUrl && savedToAccount && <p className="text-[15px] text-slate-600">Saved to your account. <Link href="/account" className="btn-text">See your jobs</Link></p>}
            {shareUrl && !savedToAccount && doc.kind === 'invoice' && <p className="text-[15px] text-slate-600">Want the reminders sent for you? <Link href="/pro" className="btn-text">See Pro</Link></p>}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => window.print()} className="btn btn-secondary px-2">
                Download PDF
              </button>
              {isOffer ? (
                <button onClick={() => { setDoc((d) => toInvoice(d)); setShareUrl(''); }} className="btn btn-secondary px-2">
                  Turn into invoice
                </button>
              ) : isReceipt ? (
                <button onClick={() => newDoc('receipt')} className="btn btn-secondary px-2">
                  New receipt
                </button>
              ) : (
                <button
                  onClick={() => {
                    setDoc((d) => toReceipt(d));
                    setShareUrl('');
                    setTab('edit'); // so they can say how it was paid
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="btn btn-secondary px-2"
                >
                  Paid? Make receipt
                </button>
              )}
            </div>
            {isEstimate && (
              <button onClick={() => { setDoc((d) => toQuote(d)); setShareUrl(''); }} className="btn-text w-full py-1 text-[15px]">
                Price is final? Make it a quote
              </button>
            )}
            {(isQuote || doc.kind === 'invoice') && (
              <button onClick={() => newDoc(doc.kind)} className="btn-text w-full py-1 text-[15px]">
                Start a new {kindWord}
              </button>
            )}
            <p className="text-sm text-slate-500">“Download PDF” opens your print window. Choose “Save as PDF” as the printer.</p>
          </div>

          <div className="print-area">
            <DocPreview doc={doc} showBranding={!pro} />
          </div>

          {sent.length > 0 && <SentList sent={sent} onChange={saveSent} />}
          <InstallApp />
        </div>
      </div>
    </div>
  );
}
