import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { loadRecord, noteStatus, saveApproval } from '@/lib/docStore';
import { money, quoteExpired, totals } from '@/lib/docs';

export const dynamic = 'force-dynamic';

// The customer approves an estimate, or accepts a quote, from the shared link.
export async function POST(req: Request) {
  try {
    const { id, name } = await req.json();
    const rec = await loadRecord(String(id || ''));
    if (!rec || (rec.doc.kind !== 'estimate' && rec.doc.kind !== 'quote')) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const kind = rec.doc.kind;
    const did = kind === 'quote' ? 'accepted' : 'approved';
    const signer = String(name || '').trim().slice(0, 120);
    if (signer.length < 2) return NextResponse.json({ error: `Please type your name to ${kind === 'quote' ? 'accept' : 'approve'}.` }, { status: 400 });
    if (rec.status === 'approved') return NextResponse.json({ ok: true, approvedAt: rec.approvedAt });
    if (quoteExpired(rec.doc)) return NextResponse.json({ error: 'This quote has expired. Please ask for an up-to-date one.' }, { status: 409 });

    const approvedAt = new Date().toISOString();
    const first = await saveApproval(rec.id, { approvedAt, approvedBy: signer });
    if (!first) return NextResponse.json({ ok: true, approvedAt: (await loadRecord(rec.id))?.approvedAt });

    if (rec.pro) await noteStatus(rec.id, 'approved');

    // Let the contractor know, when email sending is set up.
    const to = rec.doc.business.email;
    if (process.env.RESEND_API_KEY && to && to.includes('@')) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const total = money(totals(rec.doc).total);
        const url = `https://www.aretifi.com/d/${rec.id}`;
        await resend.emails.send({
          from: 'Aretifi <hello@aretifi.com>',
          to,
          subject: `✅ ${signer} ${did} ${kind} #${rec.doc.number} (${total})`,
          text: `Good news! ${signer} ${did} your ${kind} #${rec.doc.number} for ${total}.\n\nView it: ${url}\n\nWhen the job is done, open your ${kind} maker and click "Turn into invoice".\n\n— Aretifi`,
        });
      } catch (e) {
        console.error('approval email failed', e);
      }
    }
    return NextResponse.json({ ok: true, approvedAt });
  } catch (err) {
    console.error('approve failed', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
