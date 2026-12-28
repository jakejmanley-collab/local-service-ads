'use client';

import { useEffect, useRef, useState } from 'react';
import DocPreview from './DocPreview';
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
  toReceipt,
  totals,
} from '@/lib/docs';

interface SentEntry {
  id: string;
  key: string;
  kind: DocKind;
  number: string;
  customer: string;
  total: number;
  createdAt: string;
  status?: string;
}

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
}: {
  kind: DocKind;
  presetItems?: LineItem[];
  presetJobTitle?: string;
  presetTrade?: string;
}) {
  const [doc, setDoc] = useState<DocData>(() => {
    // Dates are filled in after load: this page is built ahead of time, so a
    // build-day date would not match the visitor's and React would redraw the page.
    const d = { ...blankDoc(kind, emptyBusiness, presetItems), date: '', dueDate: '' };
    return presetJobTitle ? { ...d, jobTitle: presetJobTitle } : d;
  });
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [sent, setSent] = useState<SentEntry[]>([]);
  const [shareUrl, setShareUrl] = useState('');
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [copied, setCopied] = useState(false);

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
        notes: json.notes ? `${json.notes}\n\n${d.notes}`.trim() : d.notes,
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
      const res = await fetch('/api/docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not create the link');
      const url = `${window.location.origin}/d/${json.id}`;
      setShareUrl(url);
      const entry: SentEntry = {
        id: json.id,
        key: json.key,
        kind: doc.kind,
        number: doc.number,
        customer: doc.customer.name,
        total: t.total,
        createdAt: new Date().toISOString(),
        status: 'sent',
      };
      const next = [entry, ...sent].slice(0, 50);
      setSent(next);
      localStorage.setItem(SENT_KEY, JSON.stringify(next));
    } catch (e: any) {
      setShareError(e.message || 'Could not create the link');
    } finally {
      setSharing(false);
    }
  }

  async function refreshStatuses() {
    const next = await Promise.all(
      sent.map(async (s) => {
        try {
          const r = await fetch(`/api/docs?id=${encodeURIComponent(s.id)}&key=${encodeURIComponent(s.key)}`, { cache: 'no-store' });
          if (!r.ok) return s;
          const j = await r.json();
          return { ...s, status: j.status };
        } catch {
          return s;
        }
      })
    );
    setSent(next);
    localStorage.setItem(SENT_KEY, JSON.stringify(next));
  }

  function newDoc(k: DocKind) {
    setDoc((d) => ({ ...blankDoc(k, d.business), number: bumpNumber(d.number) }));
    setShareUrl('');
  }

  const shareText = `${doc.business.name || 'Your contractor'} sent you ${isReceipt ? 'a' : 'an'} ${kindWord} for ${money(t.total)}: ${shareUrl}`;

  const input = 'w-full min-w-0 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const label = 'block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1';
  const card = 'bg-white border border-slate-200 rounded-2xl p-5 shadow-sm';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      {/* Mobile: keep the way to preview/send in reach while editing */}
      {tab === 'edit' && (
        <div className="lg:hidden no-print fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 p-3 flex items-center gap-3">
          <span className="font-black text-lg">{money(t.total)}</span>
          <button
            onClick={() => {
              setTab('preview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-1 bg-blue-600 text-white font-extrabold py-3 rounded-xl"
          >
            Preview &amp; send →
          </button>
        </div>
      )}

      {/* Mobile tabs */}
      <div className="lg:hidden flex bg-slate-200 rounded-xl p-1 mb-4 no-print">
        {(['edit', 'preview'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`flex-1 py-2 rounded-lg text-sm font-bold ${tab === k ? 'bg-white shadow text-slate-900' : 'text-slate-600'}`}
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
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl p-5 shadow-lg">
            <p className="font-extrabold text-lg">⚡ Describe the job, get the line items</p>
            <p className="text-blue-100 text-sm mb-4">AI drafts an itemized {kindWord} with suggested prices. You can change anything.</p>
            <div className="grid sm:grid-cols-3 gap-3 mb-3">
              <select value={aiTrade} onChange={(e) => setAiTrade(e.target.value)} className="sm:col-span-2 min-w-0 rounded-lg px-3 py-2 text-sm text-slate-900">
                <option value="">Your trade…</option>
                {TRADES.map((tr) => (
                  <option key={tr}>{tr}</option>
                ))}
              </select>
              <input value={aiZip} onChange={(e) => setAiZip(e.target.value.replace(/\D/g, '').slice(0, 5))} placeholder="Zip (optional)" className="min-w-0 rounded-lg px-3 py-2 text-sm text-slate-900" />
            </div>
            <textarea
              value={aiJob}
              onChange={(e) => setAiJob(e.target.value)}
              rows={3}
              placeholder="e.g. Replace a leaking 40 gallon gas water heater in a garage, haul away the old one, new shutoff valve"
              className="w-full rounded-lg px-3 py-2 text-sm text-slate-900 mb-3"
            />
            {aiError && <p className="text-amber-200 text-sm mb-2">{aiError}</p>}
            <button onClick={aiFill} disabled={aiLoading} className="w-full bg-white text-blue-700 font-extrabold py-3 rounded-xl hover:bg-blue-50 disabled:opacity-60">
              {aiLoading ? 'Writing your line items…' : 'Fill in my line items'}
            </button>
            <p className="text-blue-200 text-xs mt-2">Suggested prices are a starting point. Always check them against your own costs.</p>
          </div>
          )}

          {/* Payment received */}
          {isReceipt && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-5 shadow-sm">
              <p className="font-extrabold mb-3">Payment received</p>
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
                  <p className="text-xs text-slate-500 mt-1">Leave blank if paid in full.</p>
                </div>
                <div>
                  <label className={label} htmlFor="paid-ref">Check # or reference (optional)</label>
                  <input id="paid-ref" className={input} value={doc.paymentRef || ''} onChange={(e) => set('paymentRef', e.target.value)} placeholder="1042" />
                  <p className="text-xs text-slate-500 mt-1">Never type a full card number here.</p>
                </div>
              </div>
            </div>
          )}

          {/* Business */}
          <div className={card}>
            <p className="font-extrabold mb-3">Your business <span className="text-slate-400 font-normal text-xs">(saved on this device)</span></p>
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
                  <input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} className="text-xs w-full" />
                  {doc.business.logo && (
                    <button onClick={() => setBiz('logo', '')} className="text-xs text-red-600 font-bold">
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Customer + details */}
          <div className={card}>
            <p className="font-extrabold mb-3">Customer &amp; details</p>
            <div className="grid sm:grid-cols-2 gap-3">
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
                    <label className={label}>{isEstimate ? 'Valid until' : 'Due date'}</label>
                    <input className={input} type="date" value={doc.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Items */}
          <div className={card}>
            <p className="font-extrabold mb-3">Line items</p>
            <div className="space-y-3">
              {doc.items.map((it, i) => (
                <div key={i} className="border border-slate-200 rounded-xl p-3 bg-slate-50">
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
                    <div className="flex-1 text-right font-bold pb-2">{money((Number(it.qty) || 0) * (Number(it.unitPrice) || 0))}</div>
                    <button
                      onClick={() => setDoc((d) => ({ ...d, items: d.items.length > 1 ? d.items.filter((_, idx) => idx !== i) : d.items }))}
                      className="text-slate-400 hover:text-red-600 pb-2 px-1"
                      aria-label="Remove line"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setDoc((d) => ({ ...d, items: [...d.items, { description: '', qty: 1, unitPrice: 0 }] }))}
              className="mt-3 w-full border-2 border-dashed border-slate-300 rounded-xl py-2 text-sm font-bold text-slate-600 hover:border-blue-500 hover:text-blue-600"
            >
              + Add line item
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
                  <label className={label}>{isEstimate ? 'Deposit ($)' : 'Already paid ($)'}</label>
                  <input className={input} type="number" min="0" step="any" value={doc.deposit} onChange={(e) => set('deposit', Number(e.target.value))} />
                </div>
              )}
            </div>
          </div>

          {/* Notes + payment */}
          <div className={card}>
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
            <p className="text-xs text-slate-500 mt-1">Shows a “Pay now” button on the online {kindWord}. Payments go straight to you.</p>
              </>
            )}
          </div>
        </div>

        {/* ── PREVIEW + ACTIONS ── */}
        {/* print:block: paper is narrower than the lg breakpoint, so without it desktop PDFs come out blank */}
        <div className={`min-w-0 space-y-4 ${tab === 'edit' ? 'hidden lg:block print:block' : ''}`}>
          <div className="no-print bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="font-bold text-slate-600">Total</span>
              <span className="text-2xl font-black">{money(t.total)}</span>
            </div>
            <button onClick={share} disabled={sharing} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl disabled:opacity-60">
              {sharing ? 'Creating link…' : isEstimate ? 'Send online — customer can approve' : isReceipt ? 'Send receipt online' : 'Send online — customer can pay'}
            </button>
            {shareError && <p className="text-red-600 text-sm">{shareError}</p>}
            {shareUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 space-y-2">
                <p className="text-sm font-bold text-green-800">Your link is ready. Send it to {doc.customer.name || 'your customer'}:</p>
                <input readOnly value={shareUrl} className={`${input} bg-white`} onFocus={(e) => e.target.select()} />
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="bg-slate-900 text-white text-sm font-bold py-2 rounded-lg"
                  >
                    {copied ? 'Copied!' : 'Copy link'}
                  </button>
                  <a href={`sms:${doc.customer.phone}?&body=${encodeURIComponent(shareText)}`} className="bg-slate-900 text-white text-sm font-bold py-2 rounded-lg text-center">
                    Text it
                  </a>
                  <a
                    href={`mailto:${doc.customer.email}?subject=${encodeURIComponent(`${kindLabel} #${doc.number} from ${doc.business.name}`)}&body=${encodeURIComponent(shareText)}`}
                    className="bg-slate-900 text-white text-sm font-bold py-2 rounded-lg text-center"
                  >
                    Email it
                  </a>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => window.print()} className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100">
                Download PDF
              </button>
              {isEstimate ? (
                <button onClick={() => { setDoc((d) => toInvoice(d)); setShareUrl(''); }} className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100">
                  Turn into invoice
                </button>
              ) : isReceipt ? (
                <button onClick={() => newDoc('receipt')} className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100">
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
                  className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100"
                >
                  Paid? Make receipt
                </button>
              )}
            </div>
            {doc.kind === 'invoice' && (
              <button onClick={() => newDoc('invoice')} className="w-full text-sm font-bold text-blue-600 hover:underline">
                Start a new invoice
              </button>
            )}
            <p className="text-xs text-slate-500">“Download PDF” opens your print window. Choose “Save as PDF” as the printer.</p>
          </div>

          <div className="print-area">
            <DocPreview doc={doc} />
          </div>

          {sent.length > 0 && (
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <p className="font-extrabold">Sent from this device</p>
                <button onClick={refreshStatuses} className="text-sm font-bold text-blue-600">Check status</button>
              </div>
              <ul className="divide-y divide-slate-100 text-sm">
                {sent.slice(0, 10).map((s) => (
                  <li key={s.id} className="py-2 flex justify-between gap-2">
                    <a href={`/d/${s.id}`} target="_blank" className="font-semibold hover:text-blue-600 truncate">
                      {DOC_LABEL[s.kind]} #{s.number} · {s.customer}
                    </a>
                    <span className="flex gap-2 shrink-0">
                      <span>{money(s.total)}</span>
                      <span
                        className={`px-2 rounded-full text-xs font-bold ${
                          s.status === 'approved' ? 'bg-green-100 text-green-800' : s.status === 'viewed' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {s.status || 'sent'}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
