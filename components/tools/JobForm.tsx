'use client';

import { useEffect, useState } from 'react';
import { Printer, Trash2 } from 'lucide-react';
import { fmtDate, today } from '@/lib/docs';
import { useSaved } from '@/lib/useSaved';

interface Item { d: string; q: string; p: string }
const START = { business: '', bizPhone: '', number: '', date: '', name: '', phone: '', address: '', shipTo: '', when: '', time: '', who: '', title: '', tasks: '', parts: '', notes: '', tax: '', ship: '', items: [{ d: '', q: '1', p: '' }] as Item[] };
type Key = Exclude<keyof typeof START, 'items'>;
const money = (x: number) => x.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const num = (s: string) => { const x = Number(s); return Number.isFinite(x) && x > 0 ? x : 0; };

/** A work order for the crew, or a purchase order for a supplier. */
export default function JobForm({ kind }: { kind: 'work' | 'purchase' }) {
  const work = kind === 'work';
  const [f, setF, clear] = useSaved(work ? 'aretifi.workorder' : 'aretifi.purchaseorder', { ...START, number: work ? 'WO-1001' : 'PO-1001' }, (b) => ({ business: b.name, bizPhone: b.phone }));
  const [now, setNow] = useState('');
  useEffect(() => setNow(today()), []);
  const date = f.date || now;
  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const item = (i: number, k: keyof Item, v: string) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const sub = f.items.reduce((a, x) => a + Math.round(num(x.q) * num(x.p) * 100) / 100, 0);
  const tax = Math.round(sub * num(f.tax)) / 100;

  const box = (k: Key, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = false) => (
    <div className={wide ? 'col-span-2' : 'min-w-0'}><label htmlFor={k} className="field-label">{label}</label><input id={k} className="field" value={f[k]} onChange={set(k)} {...props} /></div>
  );
  const area = (k: Key, label: string, placeholder: string, rows = 4) => (
    <div className="col-span-2"><label htmlFor={k} className="field-label">{label}</label><textarea id={k} rows={rows} className="field" value={f[k]} onChange={set(k)} placeholder={placeholder} /></div>
  );
  const list = (title: string, text: string, spare: number) => (
    <div className="mt-6">
      <p className="font-bold border-b-2 border-slate-800 pb-1.5">{title}</p>
      <ul>
        {[...lines(text), ...Array(lines(text).length ? 0 : spare).fill('')].map((x, i) => (
          <li key={i} className="flex gap-3 border-b border-slate-200 py-2 min-h-[38px]"><span className="w-4 h-4 mt-0.5 border-2 border-slate-500 rounded-sm shrink-0" aria-hidden /><span className="min-w-0 break-words">{x}</span></li>
        ))}
      </ul>
    </div>
  );
  function next() {
    const n = f.number.replace(/(\d+)(?!.*\d)/, (d) => String(Number(d) + 1).padStart(d.length, '0'));
    clear({ ...START, business: f.business, bizPhone: f.bizPhone, number: n, shipTo: f.shipTo });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="no-print panel sm:p-6 grid grid-cols-2 gap-4 items-end">
        {box('business', 'Your business', { placeholder: 'Acme Plumbing' })}{box('bizPhone', 'Your phone', { type: 'tel' })}
        {box('number', work ? 'Work order #' : 'PO #')}
        <div className="min-w-0"><label htmlFor="date" className="field-label">Date</label><input id="date" type="date" className="field" value={date} onChange={set('date')} /></div>
        {box('name', work ? 'Customer' : 'Supplier', { placeholder: work ? 'Jane Smith' : 'City Supply Co.' })}{box('phone', work ? 'Customer phone' : 'Supplier phone', { type: 'tel' })}
        {box('address', work ? 'Job address' : 'Supplier address', { placeholder: '42 Oak Lane, Springfield' }, true)}
        {work ? (
          <>
            {box('when', 'Scheduled for', { type: 'date' })}{box('time', 'Arrival time', { type: 'time' })}
            {box('who', 'Assigned to', { placeholder: 'Sam and Alex' }, true)}
            {box('title', 'Job', { placeholder: 'Replace water heater' }, true)}
            {area('tasks', 'Tasks, one per line', 'Shut off gas and water\nDrain and remove the old heater\nInstall and test the new one')}
            {area('parts', 'Materials, one per line', '40 gallon gas water heater\nShutoff valve\nFlex connector')}
          </>
        ) : (
          <>
            {box('shipTo', 'Deliver to', { placeholder: 'Shop or job address' }, true)}
            {box('when', 'Needed by', { type: 'date' })}{box('title', 'Job name (optional)')}
            <fieldset className="col-span-2 space-y-3">
              <legend className="field-label">What you’re ordering</legend>
              {f.items.map((x, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_44px] sm:grid-cols-[1fr_72px_100px_44px] gap-2">
                  <input aria-label={`Item ${i + 1}`} className="field col-span-3 sm:col-span-1" value={x.d} onChange={(e) => item(i, 'd', e.target.value)} placeholder="Item and part number" />
                  <input aria-label={`Quantity ${i + 1}`} type="number" min={0} step="any" inputMode="decimal" className="field" value={x.q} onChange={(e) => item(i, 'q', e.target.value)} placeholder="Qty" />
                  <input aria-label={`Unit price ${i + 1}`} type="number" min={0} step="any" inputMode="decimal" className="field" value={x.p} onChange={(e) => item(i, 'p', e.target.value)} placeholder="$ each" />
                  <button type="button" aria-label={`Remove item ${i + 1}`} disabled={f.items.length === 1} onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== i) })} className="btn btn-secondary px-0"><Trash2 className="w-[18px] h-[18px]" aria-hidden /></button>
                </div>
              ))}
              <button type="button" onClick={() => setF({ ...f, items: [...f.items, { d: '', q: '1', p: '' }] })} className="btn-text text-[15px] py-2">Add another item</button>
            </fieldset>
            {box('tax', 'Tax (%)', { type: 'number', min: 0, step: 'any', inputMode: 'decimal' })}{box('ship', 'Delivery ($)', { type: 'number', min: 0, step: 'any', inputMode: 'decimal' })}
          </>
        )}
        {area('notes', work ? 'Notes for the crew' : 'Notes for the supplier', work ? 'Gate code, pets, parking, what to photograph' : 'Call before delivery', 3)}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20">
        <div className="no-print grid grid-cols-2 gap-2">
          <button onClick={() => window.print()} className="btn btn-primary px-2"><Printer className="w-[18px] h-[18px]" aria-hidden /> Print or save PDF</button>
          <button onClick={next} className="btn btn-secondary px-2">Start a new one</button>
        </div>
        <div className="print-area">
          <div className="doc-sheet bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8 text-[15px]">
            <div className="flex justify-between gap-4 items-start">
              <div className="min-w-0 break-words"><p className="font-display text-xl font-bold">{f.business || 'Your business'}</p><p className="text-slate-600">{f.bizPhone}</p></div>
              <div className="text-right shrink-0"><p className="font-display text-2xl font-bold text-blue-800">{work ? 'Work order' : 'Purchase order'}</p><p className="font-bold">#{f.number}</p><p className="text-slate-600">{fmtDate(date)}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6 border-t border-slate-200 pt-4 break-words">
              <div className="min-w-0"><p className="text-sm text-slate-500">{work ? 'Customer' : 'Supplier'}</p><p className="font-bold">{f.name || (work ? 'Customer name' : 'Supplier name')}</p><p>{f.address}</p><p>{f.phone}</p></div>
              <div className="min-w-0">
                {!work && <><p className="text-sm text-slate-500">Deliver to</p><p className="mb-2">{f.shipTo || f.business}</p></>}
                {(f.when || f.time) && <><p className="text-sm text-slate-500">{work ? 'Scheduled for' : 'Needed by'}</p><p className="font-bold">{fmtDate(f.when)}{work && f.time ? ` ${new Date(`2000-01-01T${f.time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''}</p></>}
                {work && f.who && <><p className="text-sm text-slate-500 mt-2">Assigned to</p><p>{f.who}</p></>}
              </div>
            </div>
            {f.title && <p className="mt-5 text-lg font-bold break-words">{f.title}</p>}
            {work ? <>{list('Tasks', f.tasks, 5)}{list('Materials', f.parts, 4)}</> : (
              <>
                <table className="w-full mt-6 border-collapse">
                  <thead><tr className="border-b-2 border-slate-800 text-left"><th className="py-2 pr-2">Item</th><th className="py-2 px-2 text-right">Qty</th><th className="py-2 px-2 text-right">Each</th><th className="py-2 pl-2 text-right">Total</th></tr></thead>
                  <tbody>{f.items.map((x, i) => <tr key={i} className="border-b border-slate-200 align-top"><td className="py-2 pr-2 break-words [overflow-wrap:anywhere]">{x.d}</td><td className="py-2 px-2 text-right">{x.q}</td><td className="py-2 px-2 text-right">{num(x.p) ? money(num(x.p)) : ''}</td><td className="py-2 pl-2 text-right">{num(x.p) ? money(num(x.q) * num(x.p)) : ''}</td></tr>)}</tbody>
                </table>
                <dl className="mt-4 ml-auto max-w-[260px] space-y-1.5">
                  {(tax > 0 || num(f.ship) > 0) && <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(sub)}</dd></div>}
                  {tax > 0 && <div className="flex justify-between"><dt>Tax ({num(f.tax)}%)</dt><dd>{money(tax)}</dd></div>}
                  {num(f.ship) > 0 && <div className="flex justify-between"><dt>Delivery</dt><dd>{money(num(f.ship))}</dd></div>}
                  <div className="flex justify-between font-bold text-lg border-t border-slate-300 pt-1.5"><dt>Total</dt><dd>{money(sub + tax + num(f.ship))}</dd></div>
                </dl>
              </>
            )}
            {f.notes && <div className="mt-6"><p className="font-bold">Notes</p><p className="whitespace-pre-line break-words">{f.notes}</p></div>}
            <div className="grid grid-cols-3 gap-5 mt-12 text-slate-600 text-sm">{(work ? ['Completed by', 'Date', 'Hours on site'] : ['Ordered by', 'Date', 'Supplier order #']).map((x) => <p key={x} className="border-t border-slate-400 pt-1.5">{x}</p>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
