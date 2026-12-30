import { NextResponse } from 'next/server';
import { getAccount, getUser } from '@/lib/pro';
import { stripe } from '@/lib/billing';

export const dynamic = 'force-dynamic';

// Opens Stripe's own page for changing a card, seeing invoices or cancelling.
export async function POST(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    const account = await getAccount(user.id);
    if (!account?.stripe_customer_id) return NextResponse.json({ error: 'There’s no billing on this account yet.' }, { status: 404 });
    const session = await stripe().billingPortal.sessions.create({
      customer: account.stripe_customer_id,
      return_url: `${process.env.NODE_ENV === 'production' ? 'https://www.aretifi.com' : 'http://localhost:3200'}/account`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('portal failed', e);
    return NextResponse.json({ error: 'We couldn’t open billing. Please try again.' }, { status: 500 });
  }
}
