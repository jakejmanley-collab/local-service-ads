'use client';

import { useRef, useState } from 'react';
import { COLORS, Sig, signatureHtml } from '@/lib/signature';
import { useSaved } from '@/lib/useSaved';

const START: Sig = { name: '', role: '', business: '', phone: '', email: '', web: '', license: '', line: '', color: COLORS[0][0] };

export default function SignatureMaker() {
  const [f, setF] = useSaved('aretifi.signature', START, (b) => ({ business: b.name, phone: b.phone, email: b.email, license: b.license }));
  const [note, setNote] = useState('');
  const view = useRef<HTMLDivElement>(null);
  const html = signatureHtml(f);
  const box = (k: keyof Sig, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = false) => (
    <div className={wide ? 'col-span-2' : 'min-w-0'}><label htmlFor={k} className="field-label">{label}</label><input id={k} className="field" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setNote(''); }} {...props} /></div>
  );
  async function copy() {
    const node = view.current!;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([node.innerText], { type: 'text/plain' }) })]);
      setNote('Copied. Now paste it into your email settings.');
    } catch {
      const range = document.createRange(); range.selectNodeContents(node);
      const sel = window.getSelection()!; sel.removeAllRanges(); sel.addRange(range);
      setNote(document.execCommand('copy') ? 'Copied. Now paste it into your email settings.' : 'It’s selected. Press Ctrl+C or Cmd+C to copy.');
    }
  }
  return (
    <div className="grid md:grid-cols-2 gap-5 items-start max-w-5xl mx-auto">
      <div className="panel sm:p-6 grid grid-cols-2 gap-4 items-end">
        {box('name', 'Your name', { placeholder: 'Jane Smith' })}{box('role', 'Role', { placeholder: 'Owner' })}
        {box('business', 'Business', { placeholder: 'Acme Plumbing' }, true)}
        {box('phone', 'Phone', { type: 'tel', placeholder: '(555) 555-0123' })}{box('license', 'License # (optional)')}
        {box('email', 'Email', { type: 'email', placeholder: 'jane@acmeplumbing.com' }, true)}
        {box('web', 'Website', { placeholder: 'acmeplumbing.com', autoCapitalize: 'none' }, true)}
        {box('line', 'Last line (optional)', { placeholder: 'Free estimates across Springfield', maxLength: 90 }, true)}
        <fieldset className="col-span-2"><legend className="field-label">Color</legend><div className="flex gap-3">{COLORS.map(([c, n]) => <button key={c} type="button" aria-label={n} aria-pressed={f.color === c} onClick={() => setF({ ...f, color: c })} className={`w-11 h-11 rounded-full ring-offset-2 ${f.color === c ? 'ring-2 ring-slate-900' : ''}`} style={{ background: c }} />)}</div></fieldset>
      </div>
      <div className="panel sm:p-6 md:sticky md:top-20">
        <p className="field-label">Preview</p>
        <div className="border border-slate-200 rounded-lg p-4 min-h-[120px] overflow-x-auto bg-white">
          {html ? <div ref={view} dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-slate-500 text-[15px]">Start typing and your signature shows up here.</p>}
        </div>
        <button onClick={copy} disabled={!html} className="btn btn-primary w-full mt-4">Copy signature</button>
        <p role="status" className="text-[15px] text-green-800 mt-3 min-h-[1.5em]">{note}</p>
      </div>
    </div>
  );
}
