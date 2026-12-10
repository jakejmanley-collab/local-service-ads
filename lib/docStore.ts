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

export async function loadRecord(id: string): Promise<SharedDocRecord | null> {
  noStore(); // status changes (viewed/approved) must never come from a cache
  if (!validId(id)) return null;
  const sb = getServiceSupabase();
  const { data, error } = await sb.storage.from(BUCKET).download(`${id}.json`);
  if (error || !data) return null;
  try {
    return JSON.parse(await data.text()) as SharedDocRecord;
  } catch {
    return null;
  }
}
