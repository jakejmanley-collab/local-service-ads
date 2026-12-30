'use client';

import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import qrcode from '@/lib/vendor/qrcode.mjs';
import { useSaved } from '@/lib/useSaved';

const QUIET = 4; // the blank border scanners need

function makeQr(text: string) {
  qrcode.stringToBytes = (s) => Array.from(new TextEncoder().encode(s));
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  let path = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) path += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
  return { size: size + QUIET * 2, path };
}

function asUrl(text: string): URL | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/]+:\d/.test(t) ? t : `https://${t}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u : null;
  } catch {
    return null;
  }
}
const isGoogle = (h: string) => /(^|\.)(google\.[a-z.]{2,6}|g\.page|goo\.gl|g\.co)$/.test(h);
const opensReviewBox = (u: URL) => (u.hostname === 'g.page' && /\/review\/?$/.test(u.pathname)) || /\/local\/writereview/.test(u.pathname);

const START = { kind: 'web', link: '', phone: '', text: '', business: '', line: '', customer: '' };

export default function QrMaker({ review = false }: { review?: boolean }) {
  const [f, setF] = useSaved(review ? 'aretifi.reviewcard' : 'aretifi.qr', { ...START, line: review ? 'Scan to leave us a Google review' : 'Scan for a free estimate' }, (b) => ({ business: b.name, ...(review ? {} : { phone: b.phone }) }));
  const [copied, setCopied] = useState('');
  const set = (k: keyof typeof START) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setCopied(''); };

  const url = asUrl(f.link);
  const digits = f.phone.replace(/[^\d+]/g, '');
  let data = '', problem = '';
  if (review || f.kind === 'web') {
    if (f.link.trim() && !url) problem = 'That doesn’t look like a web address. Copy the whole link and paste it here.';
    else if (review && url && !isGoogle(url.hostname)) problem = 'That isn’t a Google link. Copy the review link from your Business Profile.';
    else if (url) data = url.href;
  } else if (digits.replace('+', '').length >= 7) data = f.kind === 'call' ? `tel:${digits}` : `SMSTO:${digits}:${f.text}`;
  const qr = useMemo(() => { try { return data ? makeQr(data) : null; } catch { return null; } }, [data]);
  if (data && !qr) problem = 'That’s too long for a QR code. Shorten it and try again.';
  const unsure = review && url && data && !opensReviewBox(url);
  const message = `Hi ${f.customer.trim() || 'there'}, thanks for choosing ${f.business.trim() || 'us'}. If you have a minute, would you leave us a Google review? It helps other people find us: ${data}`;

  function png() {
    if (!qr) return;
    const cell = Math.ceil(1000 / qr.size), c = document.createElement('canvas');
    c.width = c.height = qr.size * cell;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.scale(cell, cell); g.fillStyle = '#000'; g.fill(new Path2D(qr.path));
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png'); a.download = review ? 'google-review-qr.png' : 'qr-code.png'; a.click();
  }
  const copy = (what: string, text: string) => navigator.clipboard.writeText(text).then(() => setCopied(what)).catch(() => setCopied(''));
  const box = (k: keyof typeof START, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label htmlFor={k} className="field-label">{label}</label><input id={k} className="field" value={f[k]} onChange={set(k)} {...props} /></div>
  );

  return (
    <div className="grid md:grid-cols-2 gap-5 items-start">
      <div className="no-print panel sm:p-6 space-y-4">
        {!review && (
          <div>
            <label htmlFor="kind" className="field-label">What should it open?</label>
            <select id="kind" className="field" value={f.kind} onChange={set('kind')}>
              <option value="web">A website or page</option><option value="call">A phone call to you</option><option value="text">A text message to you</option>
            </select>
          </div>
        )}
        {(review || f.kind === 'web') && box('link', review ? 'Your Google review link' : 'Web address', { type: 'url', inputMode: 'url', autoCapitalize: 'none', placeholder: review ? 'https://g.page/r/…/review' : 'www.yourbusiness.com' })}
        {!review && f.kind !== 'web' && box('phone', 'Your phone number', { type: 'tel', placeholder: '(555) 555-0123' })}
        {!review && f.kind === 'text' && box('text', 'Message to start them off (optional)', { placeholder: 'Hi, I’d like an estimate for…', maxLength: 160 })}
        {problem && <p role="alert" className="text-red-700 text-[15px]">{problem}</p>}
        {unsure && <p className="text-amber-800 bg-amber-50 rounded-lg p-3 text-[15px]">This link may open your profile, not the review box. Open it once to check, or copy the one under “Get more reviews”.</p>}
        {box('business', 'Business name (for the card)', { placeholder: 'Acme Plumbing', maxLength: 60 })}
        {box('line', 'Line under the code', { maxLength: 80 })}
        {review && (
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <p className="font-bold">Text or email it instead</p>
            {box('customer', 'Customer’s first name (optional)', { placeholder: 'Jane' })}
            {data ? (
              <>
                <p className="bg-slate-50 rounded-lg p-4 text-[15px] leading-relaxed break-words">{message}</p>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => copy('msg', message)} className="btn btn-secondary px-2">{copied === 'msg' ? 'Copied' : 'Copy'}</button>
                  <a href={`sms:?&body=${encodeURIComponent(message)}`} className="btn btn-secondary px-2">Text it</a>
                  <a href={`mailto:?subject=${encodeURIComponent(`How did we do? ${f.business}`.trim())}&body=${encodeURIComponent(message)}`} className="btn btn-secondary px-2">Email it</a>
                </div>
              </>
            ) : <p className="text-slate-600 text-[15px]">Paste your link above and a message appears here.</p>}
          </div>
        )}
      </div>

      <div className="space-y-4 md:sticky md:top-20">
        <div className="print-area">
          <div className="doc-sheet bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center">
            {f.business && <p className="font-display text-2xl font-bold break-words">{f.business}</p>}
            {qr ? (
              <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="w-full max-w-[280px] mx-auto my-3" shapeRendering="crispEdges" role="img" aria-label="Your QR code"><rect width={qr.size} height={qr.size} fill="#fff" /><path d={qr.path} fill="#000" /></svg>
            ) : (
              <div className="w-full max-w-[240px] aspect-square mx-auto my-6 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 flex items-center justify-center p-6 text-[15px]">Your code shows up here</div>
            )}
            <p className="text-lg text-slate-700 break-words">{f.line}</p>
          </div>
        </div>
        <div className="no-print grid grid-cols-2 gap-2">
          <button onClick={png} disabled={!qr} className="btn btn-primary px-2">Download image</button>
          <button onClick={() => window.print()} disabled={!qr} className="btn btn-secondary px-2"><Printer className="w-[18px] h-[18px]" aria-hidden /> Print card</button>
        </div>
        {qr && <p className="no-print text-sm text-slate-500">Scan it with your own phone before you print a stack of them.</p>}
      </div>
    </div>
  );
}
