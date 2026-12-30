import { NextResponse } from 'next/server';
import { goodStopToken } from '@/lib/autoRemind';
import { validId } from '@/lib/docStore';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// A customer asks for no more automatic reminders about one invoice. POST only, because
// email scanners open links by themselves.
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const id = q.get('id') || '';
  if (!validId(id) || !goodStopToken(id, q.get('t') || '')) return NextResponse.json({ error: 'That link isn’t valid.' }, { status: 400 });
  const { error } = await getServiceSupabase().from('pro_docs').update({ remind: false }).eq('id', id);
  if (error) {
    console.error('stop reminders failed', error.message);
    return NextResponse.json({ error: 'That didn’t work. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
