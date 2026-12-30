// Aretifi Pro: who is signed in, and whether they're paid up. Server-only.
import type { User } from '@supabase/supabase-js';
import { getServiceSupabase } from '@/lib/supabase';

export interface ProAccount {
  user_id: string;
  email: string;
  status: string;
  plan: 'month' | 'year' | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  period_end: string | null;
  ends_at_period_end: boolean;
  business: Record<string, string>;
  auto_remind: boolean;
}

const GRACE = 3 * 86400000; // a renewal can take a little while to reach us

/** Paid up. A failed renewal keeps Pro while Stripe retries the card, but never long past the paid period. */
export function isPro(a: Pick<ProAccount, 'status' | 'period_end'> | null | undefined, now = Date.now()) {
  if (!a || !['active', 'trialing', 'past_due'].includes(a.status) || !a.period_end) return false;
  return Date.parse(a.period_end) + GRACE > now;
}

/** The signed-in visitor, checked with Supabase. Null when there's no valid sign-in. */
export async function getUser(req: Request): Promise<User | null> {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const { data, error } = await getServiceSupabase().auth.getUser(token);
  return error || !data.user?.email ? null : data.user;
}

export async function getAccount(userId: string): Promise<ProAccount | null> {
  const { data, error } = await getServiceSupabase().from('pro_accounts').select('*').eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** The account row, made on first use. */
export async function ensureAccount(user: User): Promise<ProAccount> {
  const { error } = await getServiceSupabase().from('pro_accounts').upsert({ user_id: user.id, email: user.email!.toLowerCase() }, { onConflict: 'user_id', ignoreDuplicates: true });
  if (error) throw new Error(error.message);
  return (await getAccount(user.id))!;
}

/** For routes that need a paid account: the account, or null. */
export async function getProAccount(req: Request): Promise<ProAccount | null> {
  const user = await getUser(req);
  if (!user) return null;
  const account = await getAccount(user.id);
  return isPro(account) ? account : null;
}
