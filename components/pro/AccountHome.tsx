'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DOC_LABEL, DocKind, fmtDate, money } from '@/lib/docs';
import { STAGES, daysLate } from '@/lib/reminders';
import SignIn from './SignIn';
import { Account, api, useAccount } from './useAccount';

export interface ProDoc {
  id: string; kind: DocKind; number: string; customer_name: string; customer_email: string; customer_phone: string; customer_address: string;
  job_title: string; total: number; due_date: string | null; status: string; remind: boolean; paid_at: string | null; created_at: string;
  pro_reminders: { stage: string; state: string; created_at: string }[];
}

const FILTERS = [['all', 'All'], ['unpaid', 'Unpaid'], ['offers', 'Estimates and quotes'], ['customers', 'Customers']] as const;

export default function AccountHome({ session }: { session?: string }) {
  const { account, state, refresh, setAccount } = useAccount(session);
  // Keep the payment reference out of the address bar and history.
  useEffect(() => { if (session && state !== 'loading') window.history.replaceState(null, '', '/account'); }, [session, state]);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
      {state === 'loading' && <p className="text-slate-600">Loading your account…</p>}
      {state === 'error' && (
        <div className="panel max-w-md mx-auto">
          <p role="alert" className="mb-4">We couldn’t load your account. Your jobs are safe.</p>
          <button onClick={refresh} className="btn btn-primary">Try again</button>
        </div>
      )}
      {state === 'out' && (
        <>
          <h1 className="sr-only">Your account</h1>
          <SignIn onDone={refresh} />
          <p className="text-center text-[15px] text-slate-600 mt-6">You don’t need an account to make estimates or invoices. <Link href="/pro" className="btn-text">See what Pro adds</Link></p>
        </>
      )}
      {account && <Dashboard account={account} setAccount={setAccount} justPaid={!!session && account.pro} waiting={!!session && !account.pro} refresh={refresh} />}
    </div>
  );
}

function Dashboard({ account, setAccount, justPaid, waiting, refresh }: { account: Account; setAccount: (a: Account) => void; justPaid: boolean; waiting: boolean; refresh: () => void }) {
  const [docs, setDocs] = useState<ProDoc[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setDocs((await api<{ docs: ProDoc[] }>('/api/pro/docs')).docs);
    } catch (e: any) {
      setError(e.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function change(d: ProDoc, patch: { paid?: boolean; remind?: boolean }) {
    setError('');
    try {
      await api('/api/pro/docs', { method: 'PATCH', body: { id: d.id, ...patch } });
      setDocs((all) => all && all.map((x) => (x.id !== d.id ? x : { ...x, ...(patch.paid !== undefined && { paid_at: patch.paid ? new Date().toISOString() : null }), ...(patch.remind !== undefined && { remind: patch.remind }) })));
    } catch (e: any) {
      setError(e.message);
    }
  }
  async function remove(d: ProDoc) {
    if (!window.confirm(`Delete ${DOC_LABEL[d.kind].toLowerCase()} #${d.number} for ${d.customer_name}? The link you sent will stop working. This can’t be undone.`)) return;
    setError('');
    try {
      await api(`/api/pro/docs?id=${d.id}`, { method: 'DELETE' });
      setDocs((all) => all && all.filter((x) => x.id !== d.id));
    } catch (e: any) {
      setError(e.message);
    }
  }
  async function autoRemind(on: boolean) {
    setError('');
    try {
      await api('/api/pro/account', { method: 'PATCH', body: { autoRemind: on } });
      setAccount({ ...account, autoRemind: on });
    } catch (e: any) {
      setError(e.message);
    }
  }
  async function billing() {
    setBusy(true);
    setError('');
    try {
      window.location.assign((await api<{ url: string }>('/api/pro/portal', { method: 'POST' })).url);
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  }

  const unpaid = useMemo(() => (docs || []).filter((d) => d.kind === 'invoice' && !d.paid_at && d.total > 0), [docs]);
  const late = unpaid.filter((d) => d.due_date && daysLate(d.due_date) > 0);
  const customers = useMemo(() => groupCustomers(docs || []), [docs]);
  const match = (...parts: string[]) => parts.join(' ').toLowerCase().includes(search.trim().toLowerCase());
  const shown = (docs || []).filter((d) => (filter === 'unpaid' ? unpaid.includes(d) : filter === 'offers' ? d.kind === 'estimate' || d.kind === 'quote' : true) && match(d.customer_name, d.number, d.job_title));
  const renews = account.periodEnd ? new Date(account.periodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold">Your jobs</h1>
        <div className="flex gap-2">
          <Link href="/estimate-maker" className="btn btn-secondary">New estimate</Link>
          <Link href="/invoice-maker" className="btn btn-primary">New invoice</Link>
        </div>
      </div>

      {justPaid && <p role="status" className="bg-green-50 text-green-900 rounded-xl p-4 font-medium">Pro is on. Anything you send as a link from now on is saved here, and invoices with a customer email get reminders.</p>}
      {waiting && <p role="status" className="bg-amber-50 text-amber-900 rounded-xl p-4">Your payment is still going through. <button onClick={refresh} className="btn-text">Check again</button></p>}
      {account.status === 'past_due' && <p role="alert" className="bg-amber-50 text-amber-900 rounded-xl p-4">Your last payment didn’t go through. Update your card under “Billing” to keep Pro.</p>}
      {!account.pro && !waiting && (
        <div className="bg-blue-50 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-lg"><strong>Your account is free.</strong> Pro saves every job here and emails customers about unpaid invoices.</p>
          <Link href="/pro" className="btn btn-primary">See Pro</Link>
        </div>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}

      {unpaid.length > 0 && (
        <p className="text-lg text-slate-700">
          You’re owed <strong className="text-slate-900">{money(unpaid.reduce((n, d) => n + d.total, 0))}</strong> on {unpaid.length} invoice{unpaid.length === 1 ? '' : 's'}
          {late.length > 0 && <span className="text-red-700 font-medium">, {late.length} overdue</span>}.
        </p>
      )}

      <div className="panel p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map(([id, name]) => (
              <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className={`px-3 min-h-[40px] rounded-lg text-[15px] font-medium ${filter === id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}>{name}</button>
            ))}
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search your jobs" className="field sm:max-w-[200px]" />
        </div>
        {!docs ? (
          <p className="p-5 text-slate-600">{error ? 'Your jobs didn’t load.' : 'Loading…'}</p>
        ) : filter === 'customers' ? (
          <ul className="divide-y divide-slate-200">
            {customers.filter((c) => match(c.name, c.email, c.phone)).map((c) => (
              <li key={c.key} className="p-4 flex flex-wrap justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{c.name}</p>
                  <p className="text-[15px] text-slate-600 break-words">{[c.phone, c.email, c.address].filter(Boolean).join(' · ') || 'No contact details saved'}</p>
                </div>
                <div className="flex items-center gap-4 text-[15px]">
                  <span className="text-slate-500">{c.jobs} job{c.jobs === 1 ? '' : 's'}</span>
                  <Link href={`/estimate-maker?customer=${c.lastId}`} className="btn-text">New estimate</Link>
                </div>
              </li>
            ))}
            {!customers.length && <li className="p-5 text-slate-600">Customers appear here once you’ve sent them something.</li>}
          </ul>
        ) : (
          <ul className="divide-y divide-slate-200">
            {shown.map((d) => <Job key={d.id} d={d} account={account} onChange={change} onDelete={remove} />)}
            {!shown.length && <li className="p-5 text-slate-600">{docs.length ? 'Nothing matches.' : account.pro ? 'Nothing here yet. Send an estimate or invoice as a link and it’s saved here.' : 'Nothing saved here yet.'}</li>}
          </ul>
        )}
      </div>

      <div className="panel space-y-4">
        <h2 className="text-xl font-bold">Settings</h2>
        {account.pro && (
          <label className="flex gap-3 items-start cursor-pointer">
            <input type="checkbox" className="mt-1 w-5 h-5 accent-blue-600" checked={account.autoRemind} onChange={(e) => autoRemind(e.target.checked)} />
            <span><span className="font-medium">Email reminders for unpaid invoices</span><span className="block text-[15px] text-slate-600">3 days before the due date, on the day, then 3, 7 and 14 days late. Never on the day you send it.</span></span>
          </label>
        )}
        <dl className="text-[15px] grid sm:grid-cols-[120px_1fr] gap-x-4 gap-y-1">
          <dt className="text-slate-500">Signed in as</dt><dd className="break-words">{account.email}</dd>
          <dt className="text-slate-500">Plan</dt>
          <dd>{account.pro ? `Pro, ${account.plan === 'year' ? '$90 a year' : '$9 a month'}. ${account.ending ? `Ends ${renews}, and you won’t be charged again.` : `Renews ${renews}.`}` : 'Free'}</dd>
        </dl>
        <div className="flex flex-wrap gap-3">
          {account.billing && <button onClick={billing} disabled={busy} className="btn btn-secondary">{busy ? 'Opening…' : 'Billing'}</button>}
          <button onClick={async () => { await supabase.auth.signOut({ scope: 'local' }); refresh(); }} className="btn btn-secondary">Sign out</button>
        </div>
      </div>
    </div>
  );
}

function Job({ d, account, onChange, onDelete }: { d: ProDoc; account: Account; onChange: (d: ProDoc, p: { paid?: boolean; remind?: boolean }) => void; onDelete: (d: ProDoc) => void }) {
  const invoice = d.kind === 'invoice';
  const open = invoice && !d.paid_at && d.total > 0;
  const over = open && d.due_date ? daysLate(d.due_date) : 0;
  const said = d.paid_at ? 'Paid' : d.status === 'approved' ? (d.kind === 'quote' ? 'Accepted' : 'Approved') : d.status === 'viewed' ? 'Opened' : 'Sent';
  const sent = [...d.pro_reminders].filter((r) => r.state === 'sent').sort((a, b) => b.created_at.localeCompare(a.created_at));
  const last = sent[0] && STAGES.find((s) => s.id === sent[0].stage);
  return (
    <li className="p-4">
      <div className="flex justify-between gap-4">
        <a href={`/d/${d.id}`} target="_blank" rel="noopener" className="min-w-0 hover:text-blue-700">
          <span className="font-bold">{d.customer_name}</span>
          <span className="block text-[15px] text-slate-600 truncate">{DOC_LABEL[d.kind]} #{d.number}{d.job_title && `, ${d.job_title}`}</span>
        </a>
        <span className="text-right shrink-0">
          <span className="block font-bold">{money(d.total)}</span>
          <span className={`block text-[15px] ${over > 0 ? 'text-red-700 font-medium' : ['Paid', 'Approved', 'Accepted'].includes(said) ? 'text-green-700' : 'text-slate-500'}`}>{over > 0 ? `${over} day${over === 1 ? '' : 's'} late` : said}</span>
        </span>
      </div>
      {open && account.pro && account.autoRemind && (
        <p className="text-sm text-slate-500 mt-1">
          {!d.customer_email ? 'No reminders: this invoice has no customer email.' : !d.remind ? 'Reminders are off for this invoice.' : last ? `${last.label} emailed ${fmtDate(sent[0].created_at.slice(0, 10))}.` : 'Reminders are on.'}
        </p>
      )}
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-[15px]">
        {invoice && <button onClick={() => onChange(d, { paid: !d.paid_at })} className="btn-text">{d.paid_at ? 'Mark as unpaid' : 'Mark as paid'}</button>}
        {open && account.pro && account.autoRemind && d.customer_email && <button onClick={() => onChange(d, { remind: !d.remind })} className="btn-text">{d.remind ? 'Turn reminders off' : 'Turn reminders on'}</button>}
        {(d.kind === 'estimate' || d.kind === 'quote') && <Link href={`/invoice-maker?copy=${d.id}`} className="btn-text">Make invoice</Link>}
        {invoice && d.paid_at && <Link href={`/receipt-maker?copy=${d.id}`} className="btn-text">Make receipt</Link>}
        <button onClick={() => onDelete(d)} className="text-slate-500 hover:text-red-700 font-medium">Delete</button>
      </div>
    </li>
  );
}

/** One entry per customer, newest details first. */
export function groupCustomers(docs: ProDoc[]) {
  const seen = new Map<string, { key: string; name: string; email: string; phone: string; address: string; jobs: number; lastId: string }>();
  for (const d of docs) {
    const key = (d.customer_email || d.customer_name).trim().toLowerCase();
    if (!key) continue;
    const c = seen.get(key);
    if (!c) seen.set(key, { key, name: d.customer_name, email: d.customer_email, phone: d.customer_phone, address: d.customer_address, jobs: 1, lastId: d.id });
    else {
      c.jobs++;
      c.phone ||= d.customer_phone;
      c.address ||= d.customer_address;
    }
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
