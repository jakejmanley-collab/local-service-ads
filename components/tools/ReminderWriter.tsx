'use client';

import { useEffect, useState } from 'react';
import { today } from '@/lib/docs';
import { ReminderStage, STAGES, daysLate, reminder, stageFor } from '@/lib/reminders';

/** Writes a payment reminder from set wording. Nothing is sent to a server. */
export default function ReminderWriter() {
  const [f, setF] = useState({ customer: '', business: '', number: '', amount: '', dueDate: '', link: '', phone: '' });
  const [picked, setPicked] = useState<ReminderStage | ''>('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let b = { name: '', phone: '' };
    try {
      b = { ...b, ...JSON.parse(localStorage.getItem('aretifi.business') || '{}') };
    } catch {
      /* no saved business yet */
    }
    setF((x) => ({ ...x, dueDate: today(-3), business: b.name, phone: b.phone }));
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.value }); setCopied(false); };
  const stage = picked || (f.dueDate ? stageFor(daysLate(f.dueDate)) : 'first');
  const amount = Number(f.amount);
  const ready = amount > 0 && !!f.dueDate;
  const msg = ready ? reminder(stage, { ...f, amount }) : null;
  const box = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={k} className="field-label">{label}</label>
      <input id={k} className="field" value={f[k]} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <div className="grid md:grid-cols-2 gap-5 items-start">
      <div className="panel sm:p-6 grid grid-cols-2 gap-4 items-end">
        {box('customer', 'Customer name', { placeholder: 'Jane Smith' })}
        {box('amount', 'Amount owed ($)', { type: 'number', inputMode: 'decimal', min: 0, step: 'any', placeholder: '450' })}
        {box('dueDate', 'Due date', { type: 'date' })}
        {box('number', 'Invoice # (optional)', { placeholder: 'INV-1001' })}
        {box('business', 'Your business', { placeholder: 'Acme Plumbing' })}
        {box('phone', 'Your phone (optional)', { type: 'tel' })}
        <div className="col-span-2">{box('link', 'Link to the invoice or payment page (optional)', { type: 'url', placeholder: 'https://…' })}</div>
      </div>
      <div className="panel sm:p-6">
        <fieldset>
          <legend className="field-label">How firm should it be?</legend>
          <div className="flex flex-wrap gap-2 mb-4">
            {STAGES.map((s) => (
              <button key={s.id} type="button" title={s.when} aria-pressed={stage === s.id} onClick={() => { setPicked(s.id); setCopied(false); }} className={`px-3 min-h-[40px] rounded-lg text-[15px] font-medium border ${stage === s.id ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 text-slate-700 hover:border-blue-500'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div aria-live="polite">
          {msg ? (
            <>
              <p className="text-sm text-slate-500">Subject</p>
              <p className="font-medium mb-3 break-words">{msg.subject}</p>
              <p className="whitespace-pre-line break-words bg-slate-50 rounded-lg p-4 text-[15px] leading-relaxed">{msg.text}</p>
              <div className="grid grid-cols-3 gap-2 mt-4">
                <button onClick={() => { navigator.clipboard.writeText(msg.text); setCopied(true); }} className="btn btn-primary px-2">{copied ? 'Copied' : 'Copy'}</button>
                <a href={`sms:?&body=${encodeURIComponent(msg.text)}`} className="btn btn-secondary px-2">Text it</a>
                <a href={`mailto:?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.text)}`} className="btn btn-secondary px-2">Email it</a>
              </div>
            </>
          ) : (
            <p className="text-slate-600">Enter the amount and due date, and your message shows up here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
