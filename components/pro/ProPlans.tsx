'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import SignIn from './SignIn';
import { api, useAccount } from './useAccount';

/** The price, the monthly or yearly switch, and the way to Stripe's payment page. */
export default function ProPlans() {
  const { account, state, refresh } = useAccount();
  const [plan, setPlan] = useState<'month' | 'year'>('month');
  const [signIn, setSignIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (signIn) box.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [signIn]);

  async function pay() {
    setError('');
    setBusy(true);
    try {
      const { url } = await api<{ url: string }>('/api/pro/checkout', { method: 'POST', body: { plan } });
      window.location.assign(url);
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
      if (e.status === 409) refresh();
    }
  }

  if (account?.pro) {
    return (
      <div className="panel sm:p-7 max-w-md mx-auto text-center">
        <p className="text-xl font-bold mb-3">You have Pro</p>
        <Link href="/account" className="btn btn-primary w-full">Open your account</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="panel sm:p-7 max-w-md mx-auto">
        <div role="radiogroup" aria-label="How to pay" className="grid grid-cols-2 bg-slate-100 rounded-lg p-1 mb-5">
          {(['month', 'year'] as const).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)} className={`min-h-[44px] rounded-md font-bold ${plan === p ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}>
              {p === 'month' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>
        <p className="font-display text-5xl font-bold">{plan === 'month' ? '$9' : '$90'}<span className="text-lg text-slate-500">{plan === 'month' ? '/month' : '/year'}</span></p>
        <p className="text-slate-600 mt-1 mb-5">{plan === 'month' ? 'US dollars. Cancel any time.' : 'US dollars. Two months free compared with paying monthly.'}</p>
        <button onClick={() => (account ? pay() : setSignIn(true))} disabled={busy || state === 'loading'} className="btn btn-primary btn-lg w-full">
          {busy ? 'Opening payment page…' : 'Get Pro'}
        </button>
        {error && <p role="alert" className="text-red-700 text-[15px] mt-3">{error}</p>}
        {state === 'error' && <p role="alert" className="text-red-700 text-[15px] mt-3">We couldn’t check your account. Reload the page to try again.</p>}
        <p className="text-sm text-slate-500 mt-3">You pay on Stripe’s secure page, so we never see your card. It renews automatically until you cancel.</p>
      </div>
      {signIn && !account && (
        <div ref={box}><SignIn title="First, your email" onDone={refresh} /></div>
      )}
      {signIn && account && !account.pro && <p className="text-center font-medium text-green-700">You’re signed in. Press “Get Pro” to continue.</p>}
    </div>
  );
}
