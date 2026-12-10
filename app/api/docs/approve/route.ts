import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { loadRecord, saveRecord } from '@/lib/docStore';
import { money, totals } from '@/lib/docs';

export const dynamic = 'force-dynamic';

// The customer approves an estimate from the shared link.
export async function POST(req: Request) {
  try {
    const { id, name } = await req.json();
    const rec = await loadRecord(String(id || ''));
    if (!rec || rec.doc.kind !== 'estimate') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const signer = String(name || '').trim().slice(0, 120);
    if (signer.length < 2) return NextResponse.json({ error: 'Please type your name to approve.' }, { status: 400 });
    if (rec.status === 'approved') return NextResponse.json({ ok: true, approvedAt: rec.approvedAt });

    rec.status = 'approved';
    rec.approvedAt = new Date().toISOString();
    rec.approvedBy = signer;
    await saveRecord(rec);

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
          subject: `✅ ${signer} approved estimate #${rec.doc.number} (${total})`,
          text: `Good news! ${signer} approved your estimate #${rec.doc.number} for ${total}.\n\nView it: ${url}\n\nWhen the job is done, open your estimate maker and click "Turn into invoice".\n\n— Aretifi`,
        });
      } catch (e) {
        console.error('approval email failed', e);
      }
    }
    return NextResponse.json({ ok: true, approvedAt: rec.approvedAt });
  } catch (err) {
    console.error('approve failed', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
