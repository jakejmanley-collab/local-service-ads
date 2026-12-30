'use client';

import { useState } from 'react';
import { DOC_LABEL, DocKind, money } from '@/lib/docs';
import { daysLate, reminder, stageFor } from '@/lib/reminders';

export interface SentEntry {
  id: string;
  key: string;
  kind: DocKind;
  number: string;
  customer: string;
  total: number; // for invoices, what is still owed
  createdAt: string;
  status?: string;
  dueDate?: string;
  phone?: string;
  email?: string;
  business?: string;
  businessPhone?: string;
  paid?: boolean;
}

/** Everything sent as a link from this device, with one-tap reminders for unpaid invoices. */
export default function SentList({ sent, onChange }: { sent: SentEntry[]; onChange: (next: SentEntry[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState('');
  const [copied, setCopied] = useState(false);

  async function refresh() {
    setBusy(true);
    const next = await Promise.all(
      sent.map(async (s, i) => {
        if (i >= 20) return s;
        try {
          const r = await fetch(`/api/docs?id=${encodeURIComponent(s.id)}&key=${encodeURIComponent(s.key)}`, { cache: 'no-store' });
          return r.ok ? { ...s, status: (await r.json()).status } : s;
        } catch {
          return s;
        }
      })
    );
    onChange(next);
    setBusy(false);
  }

  const unpaid = sent.filter((s) => s.kind === 'invoice' && !s.paid && s.total > 0);
  const owed = unpaid.reduce((n, s) => n + s.total, 0);
  const late = unpaid.filter((s) => s.dueDate && daysLate(s.dueDate) > 0).length;

  return (
    <div className="no-print panel">
      <div className="flex justify-between items-baseline gap-3 mb-1">
        <p className="font-bold text-lg">Sent from this device</p>
        <button onClick={refresh} disabled={busy} className="btn-text text-sm shrink-0">{busy ? 'Checking…' : 'Check for updates'}</button>
      </div>
      {unpaid.length > 0 && (
        <p className="text-[15px] text-slate-600 mb-2">
          You’re owed <strong className="text-slate-900">{money(owed)}</strong> on {unpaid.length} invoice{unpaid.length === 1 ? '' : 's'}
          {late > 0 && <span className="text-red-700 font-medium">, {late} overdue</span>}.
        </p>
      )}
      <ul className="divide-y divide-slate-200">
        {sent.slice(0, 20).map((s) => {
          const isInvoice = s.kind === 'invoice';
          const over = isInvoice && !s.paid && s.dueDate ? daysLate(s.dueDate) : null;
          const said = s.paid ? 'Paid' : s.status === 'approved' ? (s.kind === 'quote' ? 'Accepted' : 'Approved') : s.status === 'viewed' ? 'Opened' : 'Sent';
          const tone = said === 'Paid' || said === 'Accepted' || said === 'Approved' ? 'text-green-700' : 'text-slate-500';
          const msg = isInvoice && s.dueDate
            ? reminder(stageFor(over ?? 0), {
                customer: s.customer, business: s.business || '', number: s.number, amount: s.total, dueDate: s.dueDate,
                link: `${window.location.origin}/d/${s.id}`, phone: s.businessPhone,
              })
            : null;
          return (
            <li key={s.id} className="py-3">
              <div className="flex justify-between gap-3">
                <a href={`/d/${s.id}`} target="_blank" className="font-medium hover:text-blue-700 min-w-0 truncate">
                  {s.customer}
                  <span className="block text-sm text-slate-500 font-normal">{DOC_LABEL[s.kind]} #{s.number}</span>
                </a>
                <span className="text-right shrink-0">
                  <span className="block font-medium">{money(s.total)}</span>
                  {over !== null && over > 0 ? (
                    <span className="block text-sm font-medium text-red-700">{over} day{over === 1 ? '' : 's'} late</span>
                  ) : (
                    <span className={`block text-sm ${tone}`}>{said}</span>
                  )}
                </span>
              </div>
              {isInvoice && (
                <div className="flex gap-4 mt-1.5 text-sm">
                  {!s.paid && msg && (
                    <button onClick={() => { setOpenId(openId === s.id ? '' : s.id); setCopied(false); }} aria-expanded={openId === s.id} className="btn-text">
                      {over !== null && over >= 0 ? 'Send a reminder' : 'Send a heads-up'}
                    </button>
                  )}
                  <button onClick={() => onChange(sent.map((x) => (x.id === s.id ? { ...x, paid: !x.paid } : x)))} className="btn-text">
                    {s.paid ? 'Mark as unpaid' : 'Mark as paid'}
                  </button>
                </div>
              )}
              {openId === s.id && msg && !s.paid && (
                <div className="mt-3 bg-slate-50 rounded-lg p-4">
                  <p className="text-[15px] whitespace-pre-line break-words">{msg.text}</p>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <a href={`sms:${s.phone || ''}?&body=${encodeURIComponent(msg.text)}`} className="btn btn-primary px-2">Text it</a>
                    <a href={`mailto:${s.email || ''}?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.text)}`} className="btn btn-secondary px-2">Email it</a>
                    <button onClick={() => { navigator.clipboard.writeText(msg.text); setCopied(true); }} className="btn btn-secondary px-2">{copied ? 'Copied' : 'Copy'}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-slate-500 mt-2">This list is saved in this browser only.</p>
    </div>
  );
}
