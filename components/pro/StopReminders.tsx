'use client';

import { useState } from 'react';

export default function StopReminders({ id, token }: { id: string; token: string }) {
  const [state, setState] = useState<'ask' | 'busy' | 'done'>('ask');
  const [error, setError] = useState('');
  async function stop() {
    setState('busy');
    setError('');
    try {
      const r = await fetch(`/api/pro/stop?id=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`, { method: 'POST' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setState('done');
    } catch (e: any) {
      setError(e.message || 'That didn’t work. Please try again.');
      setState('ask');
    }
  }
  return (
    <div className="panel sm:p-7 max-w-md mx-auto">
      {state === 'done' ? (
        <>
          <h1 className="text-2xl font-extrabold mb-2">No more automatic reminders</h1>
          <p className="text-slate-600">You won’t get any more of these emails about this invoice. If it hasn’t been paid, it’s still owed, so contact the business with any questions.</p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-extrabold mb-2">Stop reminders for this invoice?</h1>
          <p className="text-slate-600 mb-5">We’ll stop emailing you about it. This doesn’t cancel the invoice.</p>
          <button onClick={stop} disabled={state === 'busy'} className="btn btn-primary w-full">{state === 'busy' ? 'Stopping…' : 'Stop reminders'}</button>
          {error && <p role="alert" className="text-red-700 text-[15px] mt-3">{error}</p>}
        </>
      )}
    </div>
  );
}
