import { NextResponse } from 'next/server';
import { type DocData, sanitizeDoc, totals } from '@/lib/docs';
import { getProAccount } from '@/lib/pro';
import { getServiceSupabase } from '@/lib/supabase';
import { takeUsage } from '@/lib/usage';
import { deleteRecord, hashKey, loadRecord, newId, newKey, saveRecord } from '@/lib/docStore';

export const dynamic = 'force-dynamic';

/** The columns a Pro account's list and reminders need. */
function summary(d: DocData) {
  const t = totals(d);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(d.dueDate) && !Number.isNaN(Date.parse(d.dueDate)) ? d.dueDate : null;
  return {
    kind: d.kind, number: d.number, customer_name: d.customer.name, customer_email: d.customer.email.trim(), customer_phone: d.customer.phone, customer_address: d.customer.address,
    job_title: d.jobTitle, total: Math.round((d.kind === 'invoice' ? t.balance : t.total) * 100) / 100, due_date: day,
  };
}

// Create a shareable online estimate/invoice. Returns its id and a private
// owner key (kept in the contractor's browser) for checking its status.
export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (raw.length > 400_000) return NextResponse.json({ error: 'That document is too large. Try a smaller logo.' }, { status: 413 });
    const { doc } = JSON.parse(raw);
    const clean = sanitizeDoc(doc);
    if (!clean) return NextResponse.json({ error: 'Invalid document' }, { status: 400 });
    if (!clean.business.name || !clean.customer.name) {
      return NextResponse.json({ error: 'Add your business name and the customer’s name first.' }, { status: 400 });
    }
    // Signed in with Pro: it's also saved to their account.
    const account = req.headers.get('authorization') ? await getProAccount(req) : null;
    const stop = await takeUsage(req, 'doc');
    if (stop) return stop;
    const id = newId();
    const key = newKey();
    await saveRecord({ id, doc: clean, status: 'sent', createdAt: new Date().toISOString(), ownerKeyHash: hashKey(key), ...(account && { pro: true }) });
    if (account) {
      const { error } = await getServiceSupabase().from('pro_docs').insert({ id, user_id: account.user_id, ...summary(clean) });
      if (error) {
        await deleteRecord(id).catch(() => {}); // don't leave a link that isn't in their list
        throw new Error(error.message);
      }
      // Reminders use these details, and other devices start from them.
      const kept = await getServiceSupabase().from('pro_accounts').update({ business: clean.business }).eq('user_id', account.user_id);
      if (kept.error) console.error('business details not saved', kept.error.message);
    }
    return NextResponse.json({ id, key, saved: !!account });
  } catch (err) {
    console.error('docs POST failed', err);
    return NextResponse.json({ error: 'Could not create the link. Please try again.' }, { status: 500 });
  }
}

// Status check for the contractor who created it.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') || '';
  const key = searchParams.get('key') || '';
  const rec = await loadRecord(id);
  if (!rec || rec.ownerKeyHash !== hashKey(key)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(
    { status: rec.status, viewedAt: rec.viewedAt, approvedAt: rec.approvedAt, approvedBy: rec.approvedBy },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
