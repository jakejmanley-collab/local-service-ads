// Stripe for Aretifi Pro. Server-only.
//
// The Stripe account is shared with other sites, so every Aretifi customer and
// subscription carries aretifi_user_id, and anything without it is ignored.
import Stripe from 'stripe';
import { getServiceSupabase } from '@/lib/supabase';

export const PRICE_KEYS = { month: 'aretifi_pro_month', year: 'aretifi_pro_year' } as const;
export type Plan = keyof typeof PRICE_KEYS;

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is missing');
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16', maxNetworkRetries: 2, timeout: 15000 }));
}

/**
 * Copies a subscription's current state from Stripe to our account row. Always asks
 * Stripe instead of trusting the message that prompted it, so late or repeated
 * messages can't put an account in the wrong state. False means it isn't ours.
 */
export async function syncSubscription(id: string): Promise<boolean> {
  const sub = await stripe().subscriptions.retrieve(id);
  const userId = sub.metadata?.aretifi_user_id;
  if (!userId) return false;
  const db = getServiceSupabase();
  const { data: row, error: readError } = await db.from('pro_accounts').select('stripe_subscription_id,status').eq('user_id', userId).maybeSingle();
  if (readError) throw new Error(readError.message);
  if (!row) return false;
  const live = ['active', 'trialing', 'past_due'].includes(sub.status);
  // An old, finished subscription must not switch off a newer one.
  if (!live && row.stripe_subscription_id && row.stripe_subscription_id !== sub.id) return true;
  const { error } = await db.from('pro_accounts').update({
    status: sub.status,
    plan: sub.items.data[0]?.price.recurring?.interval ?? null,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    period_end: new Date(sub.current_period_end * 1000).toISOString(),
    ends_at_period_end: sub.cancel_at_period_end || !!sub.cancel_at,
    updated_at: new Date().toISOString(),
  }).eq('user_id', userId);
  if (error) throw new Error(error.message);
  return true;
}
