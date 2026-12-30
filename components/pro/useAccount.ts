'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { BusinessInfo } from '@/lib/docs';

export interface Account {
  email: string;
  pro: boolean;
  status: string;
  plan: 'month' | 'year' | null;
  periodEnd: string | null;
  ending: boolean;
  autoRemind: boolean;
  business: BusinessInfo;
  billing: boolean;
}

/** A request to our own API as the signed-in visitor. Throws with a message fit to show. */
export async function api<T = any>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(path, {
    method: init.method || 'GET',
    cache: 'no-store',
    headers: { ...(init.body !== undefined && { 'Content-Type': 'application/json' }), ...(data.session && { Authorization: `Bearer ${data.session.access_token}` }) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || 'Something went wrong. Please try again.'), { status: res.status });
  return json;
}

/** Who is signed in. `state` is 'loading' until we know, then 'in', 'out' or 'error'. */
export function useAccount(session?: string) {
  const [account, setAccount] = useState<Account | null>(null);
  const [state, setState] = useState<'loading' | 'in' | 'out' | 'error'>('loading');
  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setAccount(null);
      setState('out');
      return;
    }
    try {
      setAccount(await api<Account>(`/api/pro/account${session ? `?session=${encodeURIComponent(session)}` : ''}`));
      setState('in');
    } catch (e: any) {
      if (e.status === 401) await supabase.auth.signOut({ scope: 'local' });
      setAccount(null);
      setState(e.status === 401 ? 'out' : 'error');
    }
  }, [session]);
  useEffect(() => { refresh(); }, [refresh]);
  return { account, state, refresh, setAccount };
}
