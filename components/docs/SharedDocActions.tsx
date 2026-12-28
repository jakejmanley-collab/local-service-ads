'use client';

import { useEffect, useState } from 'react';
import type { DocKind } from '@/lib/docs';

export default function SharedDocActions({
  id,
  kind,
  status,
  approvedBy,
  approvedAt,
  paymentLink,
  businessName,
  businessPhone,
}: {
  id: string;
  kind: DocKind;
  status: string;
  approvedBy?: string;
  approvedAt?: string;
  paymentLink: string;
  businessName: string;
  businessPhone: string;
}) {
  const [name, setName] = useState('');
  const [state, setState] = useState<{ approved: boolean; by?: string; at?: string }>({
    approved: status === 'approved',
    by: approvedBy,
    at: approvedAt,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Count the first view, unless this is the contractor's own device.
  useEffect(() => {
    try {
      const mine = JSON.parse(localStorage.getItem('aretifi.sent') || '[]').some((s: { id: string }) => s.id === id);
      if (!mine && status === 'sent') {
        fetch('/api/docs/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      }
    } catch {
      /* ignore */
    }
  }, [id, status]);

  async function approve() {
    setError('');
    setBusy(true);
    try {
      const r = await fetch('/api/docs/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Something went wrong');
      setState({ approved: true, by: name, at: j.approvedAt });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
      {kind === 'estimate' &&
        (state.approved ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-900">
            <p className="font-extrabold">✅ Approved{state.by ? ` by ${state.by}` : ''}</p>
            {state.at && <p className="text-sm">on {new Date(state.at).toLocaleString()}</p>}
            <p className="text-sm mt-1">{businessName} can now see your approval.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="font-extrabold text-lg">Ready to go ahead?</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Type your full name"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button onClick={approve} disabled={busy} className="w-full bg-green-600 hover:bg-green-700 text-white font-extrabold py-3 rounded-xl disabled:opacity-60">
              {busy ? 'Approving…' : 'Approve this estimate'}
            </button>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <p className="text-xs text-slate-500">Approving lets {businessName} know you’d like to go ahead with the work as described.</p>
          </div>
        ))}

      {paymentLink && kind !== 'receipt' && (
        <a href={paymentLink} target="_blank" rel="noopener noreferrer nofollow" className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl">
          {kind === 'estimate' ? 'Pay deposit' : 'Pay now'}
        </a>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => window.print()} className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100">
          Download PDF
        </button>
        {businessPhone ? (
          <a href={`tel:${businessPhone.replace(/[^\d+]/g, '')}`} className="border-2 border-slate-900 font-bold py-2.5 rounded-xl hover:bg-slate-100 text-center">
            Call now
          </a>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
