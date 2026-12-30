import { NextResponse } from 'next/server';
import { sendDueReminders } from '@/lib/autoRemind';
import { getServiceSupabase } from '@/lib/supabase';
import { syncSubscription } from '@/lib/billing';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Vercel calls this once a day (vercel.json). A stranger calling it can't do harm: it only
// works around the usual time, and each reminder can only ever go out once.
export async function GET(req: Request) {
  const hour = new Date().getUTCHours();
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Not allowed' }, { status: 401 });
  if (hour < 15 || hour > 19) return NextResponse.json({ skipped: 'outside the sending hours' });
  try {
    // Catch any renewal or cancellation Stripe couldn't tell us about.
    const { data } = await getServiceSupabase().from('pro_accounts').select('stripe_subscription_id')
      .in('status', ['active', 'trialing', 'past_due']).lt('period_end', new Date().toISOString()).limit(20);
    await Promise.all((data || []).map((a) => syncSubscription(a.stripe_subscription_id).catch((e) => console.error('subscription check failed', e))));
    return NextResponse.json(await sendDueReminders());
  } catch (e) {
    console.error('reminder run failed', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
