'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { fmtDate, today } from '@/lib/docs';
import { DAYS, Day, clock, hm, minutes } from '@/lib/timesheet';
import { useSaved } from '@/lib/useSaved';

const blankDays = (): Day[] => DAYS.map(() => ({ start: '', end: '', brk: '', job: '' }));
const blank = () => ({ business: '', employee: '', week: '', days: blankDays() });

export default function Timesheet() {
  const [t, setT, clear] = useSaved('aretifi.timesheet', blank(), (b) => ({ business: b.name }));
  const [monday, setMonday] = useState('');
  useEffect(() => setMonday(today(-((new Date().getDay() + 6) % 7))), []);
  const days = Array.isArray(t.days) && t.days.length === 7 ? t.days : blankDays();
  const week = t.week || monday;
  const day = (i: number, k: keyof Day, v: string) => setT({ ...t, days: days.map((d, j) => (j === i ? { ...d, [k]: v } : d)) });
  const total = days.reduce((a, d) => a + (minutes(d) ?? 0), 0);
  const dateOf = (i: number) => { if (!week) return ''; const [y, m, d] = week.split('-').map(Number); return new Date(y, m - 1, d + i).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const dayName = (i: number) => { if (!week) return DAYS[i]; const [y, m, d] = week.split('-').map(Number); return new Date(y, m - 1, d + i).toLocaleDateString('en-US', { weekday: 'long' }); };

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="no-print panel sm:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4 items-end">
          <div className="col-span-2 sm:col-span-1"><label htmlFor="ts-e" className="field-label">Employee</label><input id="ts-e" className="field" value={t.employee} onChange={(e) => setT({ ...t, employee: e.target.value })} placeholder="Sam Lee" /></div>
          <div className="col-span-2 sm:col-span-1"><label htmlFor="ts-b" className="field-label">Business</label><input id="ts-b" className="field" value={t.business} onChange={(e) => setT({ ...t, business: e.target.value })} placeholder="Acme Plumbing" /></div>
          <div className="col-span-2 sm:col-span-1"><label htmlFor="ts-w" className="field-label">First day of the week</label><input id="ts-w" type="date" className="field" value={week} onChange={(e) => setT({ ...t, week: e.target.value })} /></div>
          <button type="button" onClick={() => setT({ ...t, days: days.map((d, i) => (i < 5 ? { ...days[0], job: d.job } : d)) })} disabled={!days[0].start} className="btn btn-secondary col-span-2 sm:col-span-1 px-2">Copy day 1 to days 2–5</button>
        </div>
        {days.map((d, i) => (
          <fieldset key={i} className="border-t border-slate-200 pt-4">
            <legend className="sr-only">{dayName(i)}</legend>
            <p className="flex justify-between font-bold mb-2" aria-hidden><span>{dayName(i)} <span className="font-normal text-slate-500">{dateOf(i)}</span></span><span>{minutes(d) === null ? '' : hm(minutes(d)!)}</span></p>
            <div className="grid grid-cols-[1fr_1fr_84px] gap-2">
              <label className="min-w-0"><span className="field-label">Start</span><input type="time" className="field" value={d.start} onChange={(e) => day(i, 'start', e.target.value)} /></label>
              <label className="min-w-0"><span className="field-label">Finish</span><input type="time" className="field" value={d.end} onChange={(e) => day(i, 'end', e.target.value)} /></label>
              <label className="min-w-0"><span className="field-label">Break (min)</span><input type="number" min={0} inputMode="numeric" className="field" value={d.brk} onChange={(e) => day(i, 'brk', e.target.value)} /></label>
            </div>
            <input aria-label={`${dayName(i)} job or notes`} className="field mt-2" value={d.job} onChange={(e) => day(i, 'job', e.target.value)} placeholder="Job or notes (optional)" maxLength={80} />
          </fieldset>
        ))}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20">
        <div className="no-print grid grid-cols-2 gap-2">
          <button onClick={() => window.print()} className="btn btn-primary px-2"><Printer className="w-[18px] h-[18px]" aria-hidden /> Print or save PDF</button>
          <button onClick={() => clear({ ...blank(), business: t.business, employee: t.employee })} className="btn btn-secondary px-2">Clear the week</button>
        </div>
        <p className="no-print text-sm text-slate-500">Leave the times empty and print it for a blank sheet to fill in by hand.</p>
        <div className="print-area">
          <div className="doc-sheet bg-white border border-slate-200 rounded-xl shadow-sm p-4 sm:p-8 text-[13px] sm:text-[15px]">
            <div className="flex justify-between gap-4 items-start mb-5">
              <div className="min-w-0"><p className="font-display text-2xl font-bold text-blue-800">Timesheet</p><p className="text-slate-600 break-words">{t.business}</p></div>
              <p className="text-right text-slate-600">Week of<br /><span className="font-bold text-slate-900">{fmtDate(week)}</span></p>
            </div>
            <p className="mb-4 break-words">Employee: <span className="font-bold">{t.employee || '______________________'}</span></p>
            <table className="w-full border-collapse">
              <thead><tr className="text-left border-b-2 border-slate-800">{['Day', 'Start', 'Finish', 'Break', 'Hours'].map((h, i) => <th key={h} className={`py-2 font-bold ${i === 4 ? 'text-right' : 'pr-2'}`}>{h}</th>)}</tr></thead>
              <tbody>
                {days.map((d, i) => (
                  <tr key={i} className="border-b border-slate-300 align-top">
                    <td className="py-2.5 pr-2">{dayName(i).slice(0, 3)} <span className="text-slate-500">{dateOf(i)}</span>{d.job && <span className="block text-slate-600 text-[13px] break-words">{d.job}</span>}</td>
                    <td className="py-2.5 pr-2">{clock(d.start)}</td><td className="py-2.5 pr-2">{clock(d.end)}</td><td className="py-2.5 pr-2">{Number(d.brk) > 0 ? `${d.brk} min` : ''}</td>
                    <td className="py-2.5 text-right font-medium">{minutes(d) === null ? '' : hm(minutes(d)!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="flex justify-between font-bold text-lg mt-4"><span>Total</span><span>{total ? `${hm(total)} (${(total / 60).toFixed(2)} hours)` : ''}</span></p>
            <div className="grid grid-cols-2 gap-8 mt-12 text-slate-600"><p className="border-t border-slate-400 pt-1.5">Employee</p><p className="border-t border-slate-400 pt-1.5">Approved by</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
