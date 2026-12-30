// Stores shared estimates/invoices as JSON files in a private Supabase Storage
// bucket. Server-only (uses the service role key).
import { createHash, randomBytes } from 'crypto';
import { unstable_noStore as noStore } from 'next/cache';
import { getServiceSupabase } from '@/lib/supabase';
import type { SharedDocRecord } from '@/lib/docs';

const BUCKET = 'shared-docs';

export const newId = () => randomBytes(12).toString('base64url'); // 16 chars, unguessable
export const newKey = () => randomBytes(18).toString('base64url');
export const hashKey = (key: string) => createHash('sha256').update(key).digest('hex');
export const validId = (id: string) => /^[A-Za-z0-9_-]{16}$/.test(id);

async function ensureBucket() {
  const sb = getServiceSupabase();
  const { data } = await sb.storage.getBucket(BUCKET);
  if (!data) await sb.storage.createBucket(BUCKET, { public: false });
}

export async function saveRecord(rec: SharedDocRecord) {
  const sb = getServiceSupabase();
  const body = new Blob([JSON.stringify(rec)], { type: 'application/json' });
  let { error } = await sb.storage.from(BUCKET).upload(`${rec.id}.json`, body, { upsert: true, contentType: 'application/json', cacheControl: '0' });
  if (error && /not found/i.test(error.message)) {
    await ensureBucket();
    ({ error } = await sb.storage.from(BUCKET).upload(`${rec.id}.json`, body, { upsert: true, contentType: 'application/json', cacheControl: '0' }));
  }
  if (error) throw new Error(error.message);
}

// A view is noted in its own file and never touches the document itself. When both
// were saved in one file, a view landing late could wipe out the customer's approval.
export async function markViewed(id: string) {
  if (!validId(id)) return;
  const body = new Blob([JSON.stringify({ viewedAt: new Date().toISOString() })], { type: 'application/json' });
  await getServiceSupabase().storage.from(BUCKET).upload(`${id}.viewed.json`, body, { upsert: false, contentType: 'application/json', cacheControl: '0' });
}

export async function loadRecord(id: string): Promise<SharedDocRecord | null> {
  noStore(); // status changes (viewed/approved) must never come from a cache
  if (!validId(id)) return null;
  const sb = getServiceSupabase();
  const { data, error } = await sb.storage.from(BUCKET).download(`${id}.json`);
  if (error || !data) return null;
  try {
    const rec = JSON.parse(await data.text()) as SharedDocRecord;
    if (rec.status === 'sent') {
      const viewed = await sb.storage.from(BUCKET).download(`${id}.viewed.json`);
      if (viewed.data) return { ...rec, status: 'viewed', viewedAt: JSON.parse(await viewed.data.text()).viewedAt };
    }
    return rec;
  } catch {
    return null;
  }
}
