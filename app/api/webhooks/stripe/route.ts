import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe, syncSubscription } from '@/lib/billing';

export const dynamic = 'force-dynamic'; // Stripe signs the exact bytes it sends

// Stripe tells us when a subscription starts, renews, fails or ends.
export async function POST(req: Request) {
  const body = await req.text();
  let event: Stripe.Event;
  try {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET is missing');
    event = stripe().webhooks.constructEvent(body, req.headers.get('stripe-signature') || '', secret);
  } catch (e: any) {
    console.error('Stripe signature check failed:', e.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Newer Stripe versions moved an invoice's subscription, so look in both places.
  const o = event.data.object as any;
  const ref = event.type.startsWith('customer.subscription.') ? o.id
    : event.type === 'checkout.session.completed' || event.type.startsWith('invoice.') ? o.subscription ?? o.parent?.subscription_details?.subscription
    : null;
  const id = typeof ref === 'string' ? ref : ref?.id;
  try {
    // Payments for the other sites on this Stripe account come here too, and are ignored.
    const ours = id ? await syncSubscription(id) : false;
    return NextResponse.json({ received: true, ours });
  } catch (e) {
    console.error(`Stripe ${event.type} failed`, e);
    return NextResponse.json({ error: 'Try again' }, { status: 500 }); // Stripe will resend it
  }
}
