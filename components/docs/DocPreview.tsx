import { DOC_LABEL, DocData, fmtDate, money, totals } from '@/lib/docs';

/** The printable estimate, quote, invoice or receipt. No hooks, so it renders on the server too. */
export default function DocPreview({ doc, showBranding = true }: { doc: DocData; showBranding?: boolean }) {
  const t = totals(doc);
  const isOffer = doc.kind === 'estimate' || doc.kind === 'quote'; // sent before the work
  const isReceipt = doc.kind === 'receipt';
  const paidInFull = isReceipt && t.total > 0 && t.balance === 0;
  const b = doc.business;
  const c = doc.customer;
  const items = doc.items.filter((i) => i.description.trim() || i.unitPrice);

  return (
    <div className="doc-sheet bg-white text-slate-900 shadow-sheet border border-slate-200 rounded-md p-6 sm:p-10 text-sm leading-relaxed">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between gap-6 pb-7">
        <div className="flex gap-4 items-start">
          {b.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.logo} alt={`${b.name || 'Business'} logo`} className="w-16 h-16 object-contain" />
          )}
          <div>
            <p className="font-display text-xl font-bold">{b.name || 'Your Business Name'}</p>
            {b.address && <p className="text-slate-600 whitespace-pre-line">{b.address}</p>}
            <p className="text-slate-600">{[b.phone, b.email].filter(Boolean).join(' · ')}</p>
            {b.license && <p className="text-slate-500 text-xs mt-1">License #{b.license}</p>}
          </div>
        </div>
        <div className="sm:text-right">
          <p className="font-display text-3xl font-bold text-blue-700 leading-none mb-2">{DOC_LABEL[doc.kind]}</p>
          <p className="font-semibold">#{doc.number}</p>
          <p className="text-slate-600">{isReceipt ? 'Date paid' : 'Date'}: {fmtDate(doc.date)}</p>
          {doc.dueDate && !isReceipt && (
            <p className="text-slate-600">
              {isOffer ? 'Valid until' : 'Due'}: {!isOffer && doc.dueDate === doc.date ? 'on receipt' : fmtDate(doc.dueDate)}
            </p>
          )}
          {paidInFull && (
            <p className="inline-block mt-2 bg-green-600 text-white font-bold rounded px-2.5 py-1">Paid in full</p>
          )}
        </div>
      </div>

      {/* Customer + job */}
      <div className="grid sm:grid-cols-2 gap-6 py-6 border-t border-slate-200">
        <div>
          <p className="text-[13px] text-slate-500 mb-0.5">{isOffer ? 'Prepared for' : isReceipt ? 'Received from' : 'Bill to'}</p>
          <p className="font-semibold">{c.name || 'Customer name'}</p>
          {c.address && <p className="text-slate-600 whitespace-pre-line">{c.address}</p>}
          <p className="text-slate-600">{[c.phone, c.email].filter(Boolean).join(' · ')}</p>
        </div>
        {doc.jobTitle && (
          <div>
            <p className="text-[13px] text-slate-500 mb-0.5">Job</p>
            <p className="font-semibold">{doc.jobTitle}</p>
          </div>
        )}
        {isReceipt && doc.paymentMethod && (
          <div>
            <p className="text-[13px] text-slate-500 mb-0.5">Paid by</p>
            <p className="font-semibold">{doc.paymentMethod === 'Check' && /^\d+$/.test(doc.paymentRef || '') ? `Check #${doc.paymentRef}` : [doc.paymentMethod, doc.paymentRef].filter(Boolean).join(' · ')}</p>
          </div>
        )}
      </div>

      {/* Items */}
      <table className="w-full table-fixed text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-900 text-slate-900">
            <th className="py-2 pr-3 font-semibold">Description</th>
            <th className="hidden sm:table-cell py-2 px-3 font-semibold text-right w-16">Qty</th>
            <th className="hidden sm:table-cell py-2 px-3 font-semibold text-right w-28">Rate</th>
            <th className="py-2 pl-3 font-semibold text-right w-28">Amount</th>
          </tr>
        </thead>
        <tbody>
          {(items.length ? items : [{ description: 'Add your first line item', qty: 1, unitPrice: 0 }]).map((i, idx) => (
            <tr key={idx} className="border-b border-slate-200 align-top">
              <td className="py-2.5 pr-3 whitespace-pre-line break-words">
                {i.description}
                <span className="sm:hidden block text-xs text-slate-500">
                  {i.qty} × {money(Number(i.unitPrice) || 0)}
                </span>
              </td>
              <td className="hidden sm:table-cell py-2.5 px-3 text-right tabular-nums">{i.qty}</td>
              <td className="hidden sm:table-cell py-2.5 px-3 text-right tabular-nums">{money(Number(i.unitPrice) || 0)}</td>
              <td className="py-2.5 pl-3 text-right tabular-nums">{money((Number(i.qty) || 0) * (Number(i.unitPrice) || 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end pt-4">
        <div className="w-full sm:w-72 space-y-1">
          <Row label="Subtotal" value={money(t.subtotal)} />
          {t.discount > 0 && <Row label="Discount" value={`-${money(t.discount)}`} />}
          {doc.taxRate > 0 && <Row label={`Tax (${doc.taxRate}%)`} value={money(t.tax)} />}
          <div className="flex justify-between border-t-2 border-slate-900 pt-2 mt-2 text-lg font-bold">
            <span>{doc.kind === 'quote' ? 'Fixed price' : 'Total'}</span>
            <span>{money(t.total)}</span>
          </div>
          {t.deposit > 0 && (
            <>
              <Row label={isOffer ? 'Deposit to start' : isReceipt ? 'Amount paid' : 'Paid'} value={doc.kind === 'invoice' ? `-${money(t.deposit)}` : money(t.deposit)} />
              {!isOffer && (
                <div className="flex justify-between font-bold text-blue-700">
                  <span>Balance due</span>
                  <span>{money(t.balance)}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {doc.kind === 'quote' && doc.exclusions?.trim() && (
        <div className="mt-8">
          <p className="text-[13px] text-slate-500 mb-0.5">Not included &amp; assumptions</p>
          <p className="text-slate-700 whitespace-pre-line">{doc.exclusions}</p>
        </div>
      )}

      {doc.notes && (
        <div className="mt-8">
          <p className="text-[13px] text-slate-500 mb-0.5">Notes</p>
          <p className="text-slate-700 whitespace-pre-line">{doc.notes}</p>
        </div>
      )}

      {showBranding && (
        <p className="mt-10 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
          Made free at aretifi.com
        </p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-slate-700">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
