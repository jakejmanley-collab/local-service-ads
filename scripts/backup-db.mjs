// Free daily backup of what customers would miss: Pro accounts, their job lists and
// reminders, and every shared document. Supabase's free plan keeps no backups.
//
//   node scripts/backup-db.mjs [folder]     default: aretifi-backups in your user folder
//
// Each day gets its own folder of table files, and the last 30 are kept. Documents
// never change once written, so they're only downloaded once. One that's been deleted
// from the site leaves the backup 30 days later.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

process.loadEnvFile(path.join(import.meta.dirname, '..', '.env.local'));
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const root = process.argv[2] || path.join(os.homedir(), 'aretifi-backups');
const day = new Date().toISOString().slice(0, 10);
const TABLES = { pro_accounts: ['user_id'], pro_docs: ['id'], pro_reminders: ['doc_id', 'stage'] };
const PAGE = 1000;

const temp = path.join(root, `${day}.partial`);
fs.rmSync(temp, { recursive: true, force: true });
fs.mkdirSync(temp, { recursive: true });
const counts = {};
for (const [table, order] of Object.entries(TABLES)) {
  const rows = [];
  for (;;) {
    let q = db.from(table).select('*', { count: 'exact' });
    for (const c of order) q = q.order(c);
    const { data, error, count } = await q.range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (!data.length || rows.length >= count) break;
  }
  fs.writeFileSync(path.join(temp, `${table}.json`), JSON.stringify(rows));
  counts[table] = rows.length;
}

const files = db.storage.from('shared-docs');
const docs = path.join(root, 'documents');
fs.mkdirSync(docs, { recursive: true });
const names = [];
for (;;) {
  const { data, error } = await files.list('', { limit: PAGE, offset: names.length, sortBy: { column: 'name', order: 'asc' } });
  if (error) throw new Error(`documents: ${error.message}`);
  names.push(...data.map((f) => f.name));
  if (data.length < PAGE) break;
}
const missing = names.filter((n) => /^[\w.-]+\.json$/.test(n) && !fs.existsSync(path.join(docs, n)));
for (let i = 0; i < missing.length; i += 5) {
  await Promise.all(missing.slice(i, i + 5).map(async (n) => {
    const { data, error } = await files.download(n);
    if (error) throw new Error(`${n}: ${error.message}`);
    const text = await data.text();
    JSON.parse(text);
    fs.writeFileSync(path.join(docs, n), text);
  }));
}
counts.documents = names.length;
const now = new Date();
const live = new Set(names);
for (const n of fs.readdirSync(docs)) {
  const file = path.join(docs, n);
  if (live.has(n)) fs.utimesSync(file, now, now); // last day it was seen on the site
  else if (now - fs.statSync(file).mtime > 30 * 86400000) fs.rmSync(file);
}

// Only a finished backup gets the day's name.
fs.rmSync(path.join(root, day), { recursive: true, force: true });
fs.renameSync(temp, path.join(root, day));
const days = fs.readdirSync(root).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort();
for (const old of days.slice(0, -30)) fs.rmSync(path.join(root, old), { recursive: true, force: true });
const line = `${new Date().toISOString()} ok ${JSON.stringify(counts)} new documents ${missing.length}`;
fs.appendFileSync(path.join(root, 'log.txt'), line + '\n');
console.log(line);
