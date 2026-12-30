import { NextResponse } from 'next/server';
import { type ProAccount, ensureAccount, getUser, isPro } from '@/lib/pro';
import { stripe, syncSubscription } from '@/lib/billing';
import { emptyBusiness, sanitizeDoc } from '@/lib/docs';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
const noStore = { headers: { 'Cache-Control': 'no-store' } };

const view = (a: ProAccount) => ({
  email: a.email, pro: isPro(a), status: a.status, plan: a.plan, periodEnd: a.period_end, ending: a.ends_at_period_end,
  autoRemind: a.auto_remind, business: { ...emptyBusiness, ...a.business }, billing: !!a.stripe_customer_id,
});

export async function GET(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    let account = await ensureAccount(user);
    // Just back from paying: ask Stripe directly, so Pro is on straight away.
    const session = new URL(req.url).searchParams.get('session') || '';
    if (/^cs_[A-Za-z0-9_]+$/.test(session)) {
      const s = await stripe().checkout.sessions.retrieve(session);
      if (s.metadata?.aretifi_user_id === user.id && typeof s.subscription === 'string') {
        await syncSubscription(s.subscription);
        account = await ensureAccount(user);
      }
    }
    return NextResponse.json(view(account), noStore);
  } catch (e) {
    console.error('account GET failed', e);
    return NextResponse.json({ error: 'We couldn’t load your account. Please try again.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    const account = await ensureAccount(user);
    if (!isPro(account)) return NextResponse.json({ error: 'This is part of Pro.' }, { status: 402 });
    const raw = await req.text();
    if (raw.length > 260_000) return NextResponse.json({ error: 'That logo is too large.' }, { status: 413 });
    const body = JSON.parse(raw);
    const change: Record<string, unknown> = {};
    if (typeof body.autoRemind === 'boolean') change.auto_remind = body.autoRemind;
    if (body.business) change.business = sanitizeDoc({ kind: 'invoice', business: body.business })!.business;
    if (!Object.keys(change).length) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });
    const { error } = await getServiceSupabase().from('pro_accounts').update({ ...change, updated_at: new Date().toISOString() }).eq('user_id', user.id);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('account PATCH failed', e);
    return NextResponse.json({ error: 'That didn’t save. Please try again.' }, { status: 500 });
  }
}
