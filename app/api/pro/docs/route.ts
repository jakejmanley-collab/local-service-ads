import { NextResponse } from 'next/server';
import { getUser, getAccount, isPro } from '@/lib/pro';
import { deleteRecord, loadRecord, validId } from '@/lib/docStore';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
const FIELDS = 'id,kind,number,customer_name,customer_email,customer_phone,customer_address,job_title,total,due_date,status,remind,paid_at,created_at,pro_reminders(stage,state,created_at)';

// Reading, marking paid and deleting stay open after someone cancels: it's their data.
async function owner(req: Request) {
  const user = await getUser(req);
  return user ? getAccount(user.id) : null;
}

/** The list, or with ?id= one full document to copy into a maker. */
export async function GET(req: Request) {
  try {
    const me = await owner(req);
    if (!me) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    const db = getServiceSupabase();
    const id = new URL(req.url).searchParams.get('id');
    if (id) {
      const { data } = await db.from('pro_docs').select('id').eq('id', id).eq('user_id', me.user_id).maybeSingle();
      const rec = data && (await loadRecord(id));
      return rec ? NextResponse.json({ doc: rec.doc }, { headers: { 'Cache-Control': 'no-store' } }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const { data, error } = await db.from('pro_docs').select(FIELDS).eq('user_id', me.user_id).order('created_at', { ascending: false }).limit(1000);
    if (error) throw new Error(error.message);
    return NextResponse.json({ docs: data.map((d) => ({ ...d, total: Number(d.total) })) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('pro docs GET failed', e);
    return NextResponse.json({ error: 'We couldn’t load your jobs. Please try again.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const me = await owner(req);
    if (!me) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    const { id, paid, remind } = await req.json();
    const change: Record<string, unknown> = {};
    if (typeof paid === 'boolean') change.paid_at = paid ? new Date().toISOString() : null;
    if (typeof remind === 'boolean') {
      if (remind && !isPro(me)) return NextResponse.json({ error: 'Automatic reminders are part of Pro.' }, { status: 402 });
      change.remind = remind;
    }
    if (!validId(String(id || '')) || !Object.keys(change).length) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });
    const { data, error } = await getServiceSupabase().from('pro_docs').update(change).eq('id', id).eq('user_id', me.user_id).select('id');
    if (error) throw new Error(error.message);
    return data.length ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (e) {
    console.error('pro docs PATCH failed', e);
    return NextResponse.json({ error: 'That didn’t save. Please try again.' }, { status: 500 });
  }
}

/** Removes it from the account and takes the customer's link down. */
export async function DELETE(req: Request) {
  try {
    const me = await owner(req);
    if (!me) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    const id = new URL(req.url).searchParams.get('id') || '';
    if (!validId(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const db = getServiceSupabase();
    const { data } = await db.from('pro_docs').select('id').eq('id', id).eq('user_id', me.user_id).maybeSingle();
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await deleteRecord(id); // first, so a failure leaves it in the list to try again
    const { error } = await db.from('pro_docs').delete().eq('id', id).eq('user_id', me.user_id);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('pro docs DELETE failed', e);
    return NextResponse.json({ error: 'That didn’t delete. Please try again.' }, { status: 500 });
  }
}
