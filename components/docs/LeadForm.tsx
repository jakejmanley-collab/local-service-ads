'use client';

import { useState } from 'react';

export default function LeadForm({ tool, cta = 'Notify me' }: { tool: string; cta?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      const r = await fetch('/api/tools/capture-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, tool }),
      });
      setState(r.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') return <p className="font-bold text-green-700">Thanks! We’ll email you when it’s ready.</p>;

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@business.com"
        className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
      />
      <button disabled={state === 'busy'} className="bg-slate-900 text-white font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-60">
        {state === 'busy' ? 'Saving…' : cta}
      </button>
      {state === 'error' && <p className="text-red-600 text-sm">Something went wrong. Try again.</p>}
    </form>
  );
}
