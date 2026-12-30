import { NextResponse } from 'next/server';
import { ensureAccount, getUser, isPro } from '@/lib/pro';
import { PRICE_KEYS, type Plan, stripe, syncSubscription } from '@/lib/billing';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const SITE = process.env.NODE_ENV === 'production' ? 'https://www.aretifi.com' : 'http://localhost:3200';

// Starts a Stripe checkout for the signed-in visitor. Card details are only ever typed on Stripe's page.
export async function POST(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    const plan = (await req.json()).plan as Plan;
    if (!Object.hasOwn(PRICE_KEYS, plan)) return NextResponse.json({ error: 'Pick a plan.' }, { status: 400 });
    let account = await ensureAccount(user);
    const s = stripe();

    // Never sell a second subscription, even if the first one's news hasn't reached us yet.
    let customer = account.stripe_customer_id;
    if (customer) {
      const { data: subs } = await s.subscriptions.list({ customer, limit: 20 });
      const live = subs.find((x) => x.metadata.aretifi_user_id === user.id && ['active', 'trialing', 'past_due', 'unpaid'].includes(x.status));
      if (live) {
        await syncSubscription(live.id);
        account = await ensureAccount(user);
        return NextResponse.json({ error: isPro(account) ? 'You already have Pro.' : 'Your last payment didn’t go through. Open “Billing” to update your card.' }, { status: 409 });
      }
    } else {
      customer = (await s.customers.create({ email: user.email, metadata: { aretifi_user_id: user.id } }, { idempotencyKey: `aretifi-customer-${user.id}` })).id;
      const { error } = await getServiceSupabase().from('pro_accounts').update({ stripe_customer_id: customer }).eq('user_id', user.id);
      if (error) throw new Error(error.message);
    }

    // Close any checkout still open in another tab, so it can't be paid as well.
    const open = await s.checkout.sessions.list({ customer, status: 'open', limit: 10 } as any);
    await Promise.all(open.data.map((o) => s.checkout.sessions.expire(o.id).catch(() => null)));

    const { data: prices } = await s.prices.list({ lookup_keys: [PRICE_KEYS[plan]], active: true, limit: 1 });
    if (!prices[0]) throw new Error(`no price called ${PRICE_KEYS[plan]}`);
    const session = await s.checkout.sessions.create({
      mode: 'subscription',
      customer,
      line_items: [{ price: prices[0].id, quantity: 1 }],
      metadata: { aretifi_user_id: user.id },
      subscription_data: { metadata: { aretifi_user_id: user.id } },
      success_url: `${SITE}/account?session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE}/pro`,
      custom_text: { submit: { message: 'Aretifi Pro renews automatically. Cancel any time from your account page.' } },
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('checkout failed', e);
    return NextResponse.json({ error: 'We couldn’t open the payment page. You haven’t been charged. Please try again.' }, { status: 500 });
  }
}
