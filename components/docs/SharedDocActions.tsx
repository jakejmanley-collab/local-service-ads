'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DocKind, fmtDate } from '@/lib/docs';

export default function SharedDocActions({
  id,
  kind,
  status,
  approvedBy,
  approvedAt,
  paymentLink,
  businessName,
  businessPhone,
  expiredOn,
}: {
  id: string;
  kind: DocKind;
  status: string;
  approvedBy?: string;
  approvedAt?: string;
  paymentLink: string;
  businessName: string;
  businessPhone: string;
  expiredOn?: string; // set when a quote is past its last day
}) {
  const [name, setName] = useState('');
  const [state, setState] = useState<{ approved: boolean; by?: string; at?: string }>({
    approved: status === 'approved',
    by: approvedBy,
    at: approvedAt,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isQuote = kind === 'quote';
  const isOffer = isQuote || kind === 'estimate';
  const expired = !!expiredOn && !state.approved;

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
    <div className="no-print panel space-y-3">
      {isOffer &&
        (state.approved ? (
          <div className="bg-green-50 rounded-lg p-4 text-green-900">
            <p className="font-bold text-lg flex items-center gap-2"><CheckCircle2 className="w-6 h-6 text-green-600" aria-hidden /> {isQuote ? 'Accepted' : 'Approved'}{state.by ? ` by ${state.by}` : ''}</p>
            {state.at && <p className="text-sm">on {new Date(state.at).toLocaleString()}</p>}
            <p className="text-sm mt-1">{businessName} can now see your {isQuote ? 'acceptance' : 'approval'}.</p>
          </div>
        ) : expired ? (
          <div className="bg-amber-50 rounded-lg p-4 text-amber-900">
            <p className="font-bold text-lg">This quote has expired</p>
            <p className="text-sm mt-1">The price was good until {fmtDate(expiredOn!)}. Contact {businessName} for an up-to-date quote.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="font-bold text-xl">Ready to go ahead?</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Type your full name"
              aria-label="Your full name"
              className="field"
            />
            <button onClick={approve} disabled={busy} className="btn btn-lg w-full bg-green-700 hover:bg-green-800 text-white">
              {isQuote ? (busy ? 'Accepting…' : 'Accept this quote') : busy ? 'Approving…' : 'Approve this estimate'}
            </button>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <p className="text-sm text-slate-500">{isQuote ? 'Accepting' : 'Approving'} lets {businessName} know you’d like to go ahead with the work as described{isQuote ? ' at this price' : ''}.</p>
          </div>
        ))}

      {paymentLink && kind !== 'receipt' && !expired && (
        <a href={paymentLink} target="_blank" rel="noopener noreferrer nofollow" className="btn btn-primary btn-lg w-full">
          {isOffer ? 'Pay deposit' : 'Pay now'}
        </a>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => window.print()} className="btn btn-secondary">
          Download PDF
        </button>
        {businessPhone ? (
          <a href={`tel:${businessPhone.replace(/[^\d+]/g, '')}`} className="btn btn-secondary">
            Call now
          </a>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
