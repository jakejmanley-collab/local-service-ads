'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FilePen } from 'lucide-react';
import { findCalculator, runCalculator } from '@/lib/calculators';
import { DocData, blankDoc } from '@/lib/docs';

const ESTIMATE_DRAFT = 'aretifi.draft.estimate'; // the same draft the estimate maker opens

export default function CalculatorForm({ slug }: { slug: string }) {
  const calc = findCalculator(slug)!;
  const router = useRouter();
  const [raw, setRaw] = useState<Record<string, string>>(() => Object.fromEntries(calc.fields.map((f) => [f.id, f.initial])));
  const [saveError, setSaveError] = useState('');
  const result = runCalculator(calc, raw);
  const ok = typeof result !== 'string';

  function addToEstimate() {
    if (typeof result === 'string' || !result.item) return;
    const line = { description: result.item.description, qty: result.item.quantity, unitPrice: result.item.unitPrice ?? 0 };
    try {
      let draft: DocData | null = null;
      try {
        draft = JSON.parse(localStorage.getItem(ESTIMATE_DRAFT) || 'null');
      } catch {
        /* unreadable draft: start a new one */
      }
      const doc = draft && Array.isArray(draft.items) ? draft : blankDoc('estimate');
      const items = doc.items.filter((i) => i.description || i.unitPrice); // drop the empty starter line
      localStorage.setItem(ESTIMATE_DRAFT, JSON.stringify({ ...doc, items: [...items, line] }));
      router.push('/estimate-maker');
    } catch {
      setSaveError('Your browser is blocking saved data, so this can’t be carried over. Copy the number across instead.');
    }
  }

  return (
    <div className="grid md:grid-cols-[1.1fr_1fr] gap-5 items-start">
      <form className="panel sm:p-6 grid grid-cols-2 gap-x-4 gap-y-4 items-end" onSubmit={(e) => e.preventDefault()}>
        {calc.fields.map((f) => (
          <div key={f.id} className={f.type === 'select' && !f.half ? 'col-span-2' : ''}>
            <label htmlFor={f.id} className="field-label">
              {f.label}{f.unit && f.unit !== '$' ? <span className="text-slate-500 font-normal"> ({f.unit})</span> : f.unit === '$' ? <span className="text-slate-500 font-normal"> ($)</span> : null}
            </label>
            {f.type === 'select' ? (
              <select id={f.id} className="field" value={raw[f.id]} onChange={(e) => setRaw({ ...raw, [f.id]: e.target.value })}>
                {f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input
                id={f.id}
                className="field"
                type={f.type === 'time' ? 'time' : 'number'}
                inputMode={f.type === 'time' ? undefined : 'decimal'}
                step={f.type === 'time' ? undefined : 'any'}
                min={f.type === 'time' ? undefined : f.min ?? 0}
                value={raw[f.id]}
                onChange={(e) => setRaw({ ...raw, [f.id]: e.target.value })}
                onFocus={(e) => f.type !== 'time' && e.target.select()}
              />
            )}
            {f.hint && <p className="text-sm text-slate-500 mt-1">{f.hint}</p>}
          </div>
        ))}
      </form>

      <div className="md:sticky md:top-20 rounded-xl bg-blue-950 text-white p-6" aria-live="polite">
        {ok ? (
          <>
            <p className="text-blue-200">{result.headlineLabel}</p>
            <p className="font-display text-4xl font-bold mt-1 mb-4 break-words">{result.headline}</p>
            <dl className="divide-y divide-white/15 border-y border-white/15">
              {result.rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 py-2.5 text-[15px]">
                  <dt className="text-blue-200">{r.label}</dt>
                  <dd className="font-medium text-right">{r.value}</dd>
                </div>
              ))}
            </dl>
            {result.warning && <p className="text-[15px] text-amber-200 mt-4">{result.warning}</p>}
            {result.item && (
              <button onClick={addToEstimate} className="btn btn-light w-full mt-5">
                <FilePen className="w-[18px] h-[18px]" aria-hidden /> Add to an estimate
              </button>
            )}
            {saveError && <p className="text-[15px] text-amber-200 mt-3">{saveError}</p>}
          </>
        ) : (
          <p className="text-blue-100">{result}</p>
        )}
      </div>
    </div>
  );
}
