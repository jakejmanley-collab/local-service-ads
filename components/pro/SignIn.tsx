'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

/** Sign in with a code sent by email. The same form works for new and returning visitors. */
export default function SignIn({ onDone, title = 'Sign in or create an account' }: { onDone: () => void; title?: string }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/pro/code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setCode('');
      setStep('code');
    } catch (x: any) {
      setError(x.message || 'We couldn’t send the code. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: bad } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (bad) setError('That code didn’t work. Check it, or ask for a new one.');
    else onDone();
  }

  return (
    <div className="panel sm:p-7 max-w-md mx-auto">
      <h2 className="text-2xl font-extrabold mb-1">{title}</h2>
      {step === 'email' ? (
        <form onSubmit={send}>
          <p className="text-slate-600 mb-4">We’ll email you a code. No password to remember.</p>
          <label htmlFor="signin-email" className="field-label">Email</label>
          <input id="signin-email" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.com" />
          <button disabled={busy} className="btn btn-primary w-full mt-4">{busy ? 'Sending…' : 'Email me a code'}</button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p className="text-slate-600 mb-4">We sent a code to <strong className="text-slate-900 break-words">{email}</strong>. It can take a minute, and it may land in spam.</p>
          <label htmlFor="signin-code" className="field-label">Code</label>
          <input id="signin-code" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={10} className="field text-lg tracking-widest" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <button disabled={busy || code.length < 6} className="btn btn-primary w-full mt-4">{busy ? 'Checking…' : 'Sign in'}</button>
          <div className="flex justify-between mt-4 text-[15px]">
            <button type="button" onClick={() => { setStep('email'); setError(''); }} className="btn-text">Change email</button>
            <button type="button" onClick={() => send()} disabled={busy} className="btn-text">Send a new code</button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="text-red-700 text-[15px] mt-3">{error}</p>}
    </div>
  );
}
