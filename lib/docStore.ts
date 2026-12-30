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

// Views and approvals each get their own write-once file, and the document is
// never rewritten. Supabase's CDN can keep serving the old copy of a file that was
// just replaced, which made approved documents look unapproved. Files that never
// change can't go stale, and list() asks the database, so it always sees new ones.
export interface Approval {
  approvedAt: string;
  approvedBy: string;
}

async function saveNote(name: string, note: object): Promise<boolean> {
  const body = new Blob([JSON.stringify(note)], { type: 'application/json' });
  const { error } = await getServiceSupabase().storage.from(BUCKET).upload(name, body, { upsert: false, contentType: 'application/json', cacheControl: '0' });
  if (!error) return true;
  if (/already exists|duplicate/i.test(error.message)) return false;
  throw new Error(error.message);
}

export async function markViewed(id: string) {
  if (validId(id)) await saveNote(`${id}.viewed.json`, { viewedAt: new Date().toISOString() });
}

/** Saves the approval. False means someone had already approved it, and theirs stands. */
export const saveApproval = (id: string, approval: Approval) => saveNote(`${id}.approved.json`, approval);

/** Takes a shared document offline for good, along with its view and approval. */
export async function deleteRecord(id: string) {
  if (!validId(id)) return;
  const { error } = await getServiceSupabase().storage.from(BUCKET).remove(['', '.viewed', '.approved'].map((x) => `${id}${x}.json`));
  if (error) throw new Error(error.message);
}

/** Keeps the owner's Pro list in step. Does nothing for documents sent without an account. */
export async function noteStatus(id: string, status: 'viewed' | 'approved') {
  let q = getServiceSupabase().from('pro_docs').update({ status }).eq('id', id);
  if (status === 'viewed') q = q.eq('status', 'sent'); // never step back from approved
  const { error } = await q;
  if (error) console.error('Pro list not updated', id, error.message);
}

export async function loadRecord(id: string): Promise<SharedDocRecord | null> {
  noStore(); // status changes (viewed/approved) must never come from a cache
  if (!validId(id)) return null;
  const files = getServiceSupabase().storage.from(BUCKET);
  const read = async (name: string) => {
    const { data, error } = await files.download(name);
    return error || !data ? null : JSON.parse(await data.text());
  };
  const [doc, notes] = await Promise.all([read(`${id}.json`).catch(() => null), files.list('', { search: id, limit: 10 })]);
  if (!doc) return null;
  if (notes.error) throw new Error(notes.error.message); // better an error than a wrong status
  const has = (name: string) => notes.data.some((f) => f.name === name);
  if (!has(`${id}.json`)) return null; // deleted, but the CDN still had a copy
  const rec = doc as SharedDocRecord;
  if (has(`${id}.approved.json`)) return { ...rec, ...(await read(`${id}.approved.json`)), status: 'approved' };
  if (rec.status === 'sent' && has(`${id}.viewed.json`)) return { ...rec, ...(await read(`${id}.viewed.json`)), status: 'viewed' };
  return rec;
}
