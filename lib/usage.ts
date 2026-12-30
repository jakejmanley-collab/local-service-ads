// Hard limits on anything free that costs us money or storage. Server-only.
//
// Every use claims a numbered slot: an empty file in a private Supabase bucket.
// A file name can only be created once, so two requests arriving together can't
// take the same slot, and nobody gets past the limit however many servers are
// running. If the count can't be checked, the request is refused, not let through.
import { createHmac } from 'crypto';
import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

const BUCKET = 'usage-limits';

const envLimit = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return process.env[name] && Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), 900) : fallback;
};

// Uses per day (UTC). `site` is everyone together, so it is the most a bad day can cost.
const LIMITS = {
  ai: { visitor: envLimit('AI_VISITOR_DAILY_LIMIT', 20), site: envLimit('AI_SITE_DAILY_LIMIT', 200) },
  image: { visitor: 1, site: 3 },
  doc: { visitor: 40, site: 500 },
  lead: { visitor: 5, site: 200 },
  login: { visitor: 15, site: 50 }, // sign-in emails
  code: { visitor: 5, site: 500 }, // sign-in emails to one address, counted by address
};
export type UsageKind = keyof typeof LIMITS;

const MESSAGES: Record<UsageKind, { visitor: string; site: string }> = {
  ai: {
    visitor: 'You’ve used today’s free AI help. It resets overnight, and everything else on the site still works.',
    site: 'Our free AI help is used up for today. It resets overnight, and everything else on the site still works.',
  },
  image: { visitor: 'You’ve reached today’s free limit. Please try again tomorrow.', site: 'Free images are used up for today. Please try again tomorrow.' },
  doc: { visitor: 'You’ve reached today’s limit for online links. You can still download the PDF.', site: 'Online links are busy right now. You can still download the PDF.' },
  lead: { visitor: 'That’s enough for today. Please try again tomorrow.', site: 'Please try again tomorrow.' },
  login: { visitor: 'That’s a lot of sign-in codes for one day. Please try again tomorrow.', site: 'Sign-in is busy right now. Please try again later.' },
  code: { visitor: 'We’ve already sent several codes to that address today. Use the newest one, or try again tomorrow.', site: 'Sign-in is busy right now. Please try again later.' },
};

const scramble = (text: string) => createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!).update(text).digest('hex').slice(0, 24);

/** A scrambled visitor id that changes daily, so no IP address is stored. */
function visitorId(req: Request, day: string) {
  // Only trust the header the host itself sets. A visitor can fake the others.
  const host = process.env.VERCEL ? 'x-real-ip' : 'x-nf-client-connecting-ip';
  let ip = req.headers.get(host) || (process.env.NODE_ENV === 'production' ? '' : req.headers.get('x-forwarded-for')) || 'unknown';
  // One home or office gets a whole block of IPv6 addresses, so count the block as one visitor.
  if (ip.includes(':') && !ip.startsWith('::ffff:')) {
    const [head, tail = ''] = ip.split('::');
    const h = head.split(':').filter(Boolean);
    const t = tail.split(':').filter(Boolean);
    const full = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
    ip = full.slice(0, 4).map((x) => x.toLowerCase().replace(/^0+(?=.)/, '')).join(':');
  }
  return scramble(`${day}|${ip}`);
}

type Store = ReturnType<ReturnType<typeof getServiceSupabase>['storage']['from']>;

async function used(store: Store, folder: string) {
  const { data, error } = await store.list(folder, { limit: 1000 });
  if (error) throw new Error(error.message);
  return (data || []).filter((f) => f.name.startsWith('n')).length;
}

/** Claims the next free slot. Returns its number, or 0 when the folder is full. */
async function claim(store: Store, folder: string, max: number, from: number): Promise<number> {
  // Other requests may take slots while we look, so step past them. Too many in one go is refused.
  for (let n = from + 1; n <= max && n <= from + 8; n++) {
    const { error } = await store.upload(`${folder}/n${String(n).padStart(4, '0')}`, new Blob(['1'], { type: 'text/plain' }), { upsert: false, contentType: 'text/plain' });
    if (!error) return n;
    if (!/exists|duplicate/i.test(error.message)) throw new Error(error.message);
  }
  return 0;
}

/** Yesterday's and older counts are no use, so clear them out on the first use of each day. */
async function tidy(store: Store, kind: UsageKind, today: string) {
  const { data: days } = await store.list(kind, { limit: 100 });
  for (const d of (days || []).filter((x) => x.name < today).slice(0, 3)) {
    const { data: who } = await store.list(`${kind}/${d.name}`, { limit: 1000 });
    const files = await Promise.all((who || []).map(async (w) => {
      const { data } = await store.list(`${kind}/${d.name}/${w.name}`, { limit: 1000 });
      return (data || []).map((f) => `${kind}/${d.name}/${w.name}/${f.name}`);
    }));
    const all = files.flat();
    for (let i = 0; i < all.length; i += 500) await store.remove(all.slice(i, i + 500));
  }
}

/** Takes one use. Returns null when it's fine to go ahead, or the reply to send back when it isn't. `who` counts by something other than the visitor's address. */
export async function takeUsage(req: Request, kind: UsageKind, who?: string): Promise<NextResponse | null> {
  const refuse = (error: string, status = 429) => NextResponse.json({ error }, { status });
  const max = LIMITS[kind];
  try {
    const sb = getServiceSupabase();
    const store = sb.storage.from(BUCKET);
    const day = new Date().toISOString().slice(0, 10);
    const mine = `${kind}/${day}/${who ? scramble(`${day}|${who}`) : visitorId(req, day)}`;
    const everyone = `${kind}/${day}/site`;

    const [a, b] = await Promise.all([used(store, mine), used(store, everyone)]);
    if (a >= max.visitor) return refuse(MESSAGES[kind].visitor);
    if (b >= max.site) return refuse(MESSAGES[kind].site);

    if (!(await claim(store, mine, max.visitor, a))) return refuse(MESSAGES[kind].visitor);
    const slot = await claim(store, everyone, max.site, b);
    if (!slot) return refuse(MESSAGES[kind].site);
    if (slot === 1) await tidy(store, kind, day).catch(() => {});
    return null;
  } catch (e) {
    console.error(`usage check failed (${kind})`, e);
    return refuse('This isn’t available right now. Please try again in a few minutes.', 503);
  }
}

const MAX_BODY = 12_000; // characters: plenty for any form here, too small to run up a big AI bill

/** Wraps a route that calls a paid AI service: checks the size of the request, then the limits. */
export function withLimit<R extends Request>(kind: UsageKind, handler: (req: R) => Promise<Response>) {
  return async (req: R): Promise<Response> => {
    const body = await req.clone().text().catch(() => '');
    if (body.length > MAX_BODY) return NextResponse.json({ error: 'That’s too long. Please shorten it and try again.' }, { status: 413 });
    return (await takeUsage(req, kind)) ?? handler(req);
  };
}
