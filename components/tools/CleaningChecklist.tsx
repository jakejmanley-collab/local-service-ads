'use client';

import { Printer, X } from 'lucide-react';
import { fmtDate } from '@/lib/docs';
import { CLEANS, Level, ROOMS, tasksFor } from '@/lib/cleaning';
import { useSaved } from '@/lib/useSaved';

const START = { level: 1 as Level, rooms: ROOMS.map((r) => r.name), hidden: [] as string[], extra: '', business: '', customer: '', date: '' };

export default function CleaningChecklist() {
  const [f, setF] = useSaved('aretifi.cleaning', START, (b) => ({ business: b.name }));
  const clean = CLEANS.find((c) => c.value === f.level) || CLEANS[0];
  const extra = f.extra.split('\n').map((x) => x.trim()).filter(Boolean);
  const groups = [...ROOMS.filter((r) => f.rooms.includes(r.name)).map((r) => ({ name: r.name, tasks: tasksFor(r.name, clean.value).filter((t) => !f.hidden.includes(`${r.name}|${t}`)) })), { name: 'Extras', tasks: extra }].filter((g) => g.tasks.length);
  const box = (k: 'business' | 'customer', label: string, placeholder: string) => (
    <div className="min-w-0"><label htmlFor={k} className="field-label">{label}</label><input id={k} className="field" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={placeholder} /></div>
  );
  const chip = (on: boolean) => `px-3 min-h-[40px] rounded-lg text-[15px] font-medium border ${on ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 text-slate-700 hover:border-blue-500'}`;

  return (
    <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 items-start">
      <div className="no-print panel sm:p-6 space-y-5">
        <fieldset><legend className="field-label">Type of clean</legend><div className="flex flex-wrap gap-2">{CLEANS.map((c) => <button key={c.value} type="button" aria-pressed={clean.value === c.value} onClick={() => setF({ ...f, level: c.value })} className={chip(clean.value === c.value)}>{c.label}</button>)}</div></fieldset>
        <fieldset><legend className="field-label">Rooms</legend><div className="flex flex-wrap gap-2">{ROOMS.map((r) => { const on = f.rooms.includes(r.name); return <button key={r.name} type="button" aria-pressed={on} onClick={() => setF({ ...f, rooms: on ? f.rooms.filter((x) => x !== r.name) : [...f.rooms, r.name] })} className={chip(on)}>{r.name}</button>; })}</div></fieldset>
        <div className="grid sm:grid-cols-2 gap-4">{box('business', 'Your business (optional)', 'Sunny Side Cleaning')}{box('customer', 'Customer (optional)', 'Jane Smith')}</div>
        <div><label htmlFor="cd" className="field-label">Date (optional)</label><input id="cd" type="date" className="field" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
        <div><label htmlFor="cx" className="field-label">Your own tasks, one per line</label><textarea id="cx" rows={4} className="field" value={f.extra} onChange={(e) => setF({ ...f, extra: e.target.value })} placeholder={'Water the plants\nWipe down patio furniture'} /></div>
      </div>
      <div className="space-y-4">
        <div className="no-print grid grid-cols-2 gap-2">
          <button onClick={() => window.print()} disabled={!groups.length} className="btn btn-primary px-2"><Printer className="w-[18px] h-[18px]" aria-hidden /> Print or save PDF</button>
          <button onClick={() => setF({ ...f, hidden: [], rooms: ROOMS.map((r) => r.name) })} className="btn btn-secondary px-2">Put everything back</button>
        </div>
        <div className="print-area">
          <div className="doc-sheet bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8">
            <div className="flex justify-between gap-4 items-start mb-5">
              <div className="min-w-0 break-words"><p className="font-display text-2xl font-bold text-blue-800">{clean.title}</p>{f.business && <p className="text-slate-600">{f.business}</p>}</div>
              <div className="text-right text-[15px]">{f.customer && <p className="font-bold">{f.customer}</p>}{f.date && <p className="text-slate-600">{fmtDate(f.date)}</p>}</div>
            </div>
            {groups.length ? (
              <div className="sm:columns-2 print:columns-2 gap-8">
                {groups.map((g) => (
                  <section key={g.name} className="break-inside-avoid mb-5 print:mb-3">
                    <h3 className="font-bold border-b-2 border-slate-800 pb-1 mb-1">{g.name}</h3>
                    <ul>{g.tasks.map((t, i) => (
                      <li key={`${t}${i}`} className="flex gap-2.5 py-1 print:py-[2px] text-[14px] print:text-[13px] leading-snug">
                        <span className="w-4 h-4 mt-px border-2 border-slate-500 rounded-sm shrink-0" aria-hidden /><span className="flex-1 min-w-0 break-words">{t}</span>
                        {g.name !== 'Extras' && <button type="button" aria-label={`Leave out: ${t}`} onClick={() => setF({ ...f, hidden: [...f.hidden, `${g.name}|${t}`] })} className="no-print shrink-0 w-7 h-7 -my-1 inline-flex items-center justify-center rounded text-slate-400 hover:text-red-700"><X className="w-4 h-4" aria-hidden /></button>}
                      </li>
                    ))}</ul>
                  </section>
                ))}
              </div>
            ) : <p className="text-slate-600">Pick at least one room.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
