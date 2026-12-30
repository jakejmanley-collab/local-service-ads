// Posts approved aretifi videos to the @Aretifi YouTube channel. Free.
//   node scripts/shorts/publish-approved.mjs connect    one time: allow this script to upload to @Aretifi
//   node scripts/shorts/publish-approved.mjs            show what would happen; uploads nothing
//   node scripts/shorts/publish-approved.mjs --go       do it (the Windows task "Aretifi poster" runs this)
// Approving a video on the hub's Review page is the go-ahead. Each approved video gets the next free day at 5pm
// Toronto, one a day, whatever date it had before. To keep a video's own date, put {"keep_date":true} in its data.
// The file uploaded is the copy on the hub, so it is always the exact version that was approved.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ENV = ROOT + '.env.local';
const RECORD = ROOT + 'output/shorts/youtube.json'; // item id -> what was uploaded, so nothing goes up twice
const ERROR = ROOT + 'output/shorts/last-error.txt';
const HUB = 'C:/Users/user/project-hub/scripts/hub.mjs';
const PROJECT = 'aretifi';
const CHANNEL = 'UCRJF6S_JiRMjWVVS0p3GjSg'; // @Aretifi
const TOKEN = 'ARETIFI_YOUTUBE_REFRESH_TOKEN';
const SCOPES = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly';
const REDIRECT = 'http://localhost:3000/auth/youtube/callback'; // the address registered with Google
const API = 'https://www.googleapis.com';
const ZONE = 'America/Toronto', HOUR = '17:00', LEAD = 30 * 60000;

const parse = (f) => (fs.existsSync(f) ? dotenv.parse(fs.readFileSync(f)) : {});
const env = parse(ENV), hubEnv = parse('C:/Users/user/project-hub/.env.local');
const record = () => (fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {});
const hub = (...a) => execFileSync(process.execPath, [HUB, ...a], { encoding: 'utf8', windowsHide: true });

// --- dates
const dayIn = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(ms); // YYYY-MM-DD
export function publishTime(day) {
  const want = Date.parse(`${day}T${HOUR}:00Z`);
  const local = (ms) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map((x) => [x.type, x.value]));
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  };
  let ms = want;
  for (let i = 0; i < 2; i++) ms += want - local(ms);
  return new Date(ms).toISOString();
}
const nextDay = (day) => new Date(Date.parse(day + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
/** First day from today whose 5pm is at least 30 minutes away and has no video yet. */
export function freeDay(taken, now = Date.now()) {
  let day = dayIn(now);
  while (taken.has(day) || Date.parse(publishTime(day)) < now + LEAD) day = nextDay(day);
  return day;
}
/** Which approved videos to upload, and when. */
export function plan(items, done, now = Date.now()) {
  const up = (i) => done[i.id] || i.url?.includes('youtu');
  const taken = new Set(items.filter(up).map((i) => (done[i.id]?.publishAt ? dayIn(Date.parse(done[i.id].publishAt)) : i.scheduled_at?.slice(0, 10))));
  const approved = items
    .filter((i) => i.status === 'scheduled' && i.data?.media?.video && !up(i))
    .sort((a, b) => (a.scheduled_at ?? '9').localeCompare(b.scheduled_at ?? '9'));
  return approved.map((item) => {
    const own = item.data.keep_date && item.scheduled_at?.slice(0, 10);
    const day = own && Date.parse(publishTime(own)) >= now + LEAD ? own : freeDay(taken, now);
    taken.add(day);
    return { item, day, publishAt: publishTime(day) };
  });
}
export function problems({ title, data }) {
  const d = data.media.description ?? '', no = [];
  if (title.length > 100) no.push(`title is ${title.length} characters; YouTube allows 100`);
  if (/[<>]/.test(title + d)) no.push('YouTube does not allow < or > in the title or description');
  if (!d) no.push('no description');
  if (Buffer.byteLength(d) > 5000) no.push('description is too long');
  return no;
}

// --- Google
async function tokenRequest(params) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: env.YOUTUBE_CLIENT_ID, client_secret: env.YOUTUBE_CLIENT_SECRET, ...params }) });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google sign-in: ${j.error} ${j.error_description ?? ''}`);
  return j;
}
async function yt(value, path, query) {
  const r = await fetch(`${API}/youtube/v3/${path}?${new URLSearchParams(query)}`, { headers: { Authorization: `Bearer ${value}` } });
  const j = await r.json();
  if (!r.ok) throw new Error(`YouTube ${path}: ${r.status} ${j.error?.message}`);
  return j;
}
// Nothing is saved or uploaded unless the sign-in is for @Aretifi.
async function checkChannel(value) {
  const mine = (await yt(value, 'channels', { part: 'snippet', mine: 'true' })).items?.[0];
  if (mine?.id !== CHANNEL) throw new Error(`This sign-in is for ${mine ? `"${mine.snippet.title}"` : 'an account with no channel'}, not Aretifi. Nothing was saved or uploaded.`);
  return mine.snippet.title;
}
async function connect() {
  const state = crypto.randomBytes(16).toString('hex');
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: env.YOUTUBE_CLIENT_ID, redirect_uri: REDIRECT, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent select_account', state })}`;
  await new Promise((done, fail) => {
    const server = http.createServer(async (req, res) => {
      const u = new URL(req.url, REDIRECT);
      if (u.pathname !== new URL(REDIRECT).pathname || u.searchParams.get('state') !== state) return res.writeHead(404).end();
      const say = (t) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' }).end(`<body style="font:20px system-ui;margin:15vh auto;max-width:32em">${t.replace(/[<&]/g, '')}`);
      try {
        if (!u.searchParams.get('code')) throw new Error(`Google said: ${u.searchParams.get('error')}`);
        const j = await tokenRequest({ code: u.searchParams.get('code'), redirect_uri: REDIRECT, grant_type: 'authorization_code' });
        if (!j.refresh_token) throw new Error('Google did not return a lasting sign-in. Please try again.');
        const title = await checkChannel(j.access_token);
        const text = fs.readFileSync(ENV, 'utf8').replace(new RegExp(`^${TOKEN}=.*\\r?\\n?`, 'm'), '').replace(/\s*$/, '\n');
        fs.writeFileSync(ENV, `${text}${TOKEN}=${j.refresh_token}\n`);
        say(`Connected to ${title}. You can close this tab.`);
        console.log(`connected to ${title}`);
        done();
      } catch (e) {
        say(`That did not work. ${e.message}`);
        fail(e);
      } finally {
        server.close();
      }
    });
    server.on('error', fail);
    server.listen(3000, 'localhost', () => console.log(`Open this address, pick the Aretifi channel, and allow access:\n\n${url}\n\nwaiting...`));
  });
}

// --- hub
const hubHeaders = { apikey: hubEnv.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${hubEnv.SUPABASE_SERVICE_ROLE_KEY}` };
async function hubItems() {
  const r = await fetch(`${hubEnv.SUPABASE_URL}/rest/v1/hub_items?select=*&project_slug=eq.${PROJECT}`, { headers: hubHeaders });
  if (!r.ok) throw new Error(`hub: ${r.status}`);
  return r.json();
}
async function hubFile(path) {
  const r = await fetch(`${hubEnv.SUPABASE_URL}/storage/v1/object/hub-media/${path}`, { headers: hubHeaders });
  if (!r.ok) throw new Error(`hub video: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

async function upload(value, { item, publishAt }) {
  const video = await hubFile(item.data.media.video);
  const auth = { Authorization: `Bearer ${value}` };
  const start = await fetch(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(video.length) },
    body: JSON.stringify({
      snippet: { title: item.title, description: item.data.media.description.replace(/\r/g, '').trim(), categoryId: '26', defaultLanguage: 'en', defaultAudioLanguage: 'en' }, // 26 = Howto & Style
      // Private until publishAt, when YouTube makes it public by itself. The voice is AI, so that is declared.
      status: { privacyStatus: 'private', publishAt, selfDeclaredMadeForKids: false, containsSyntheticMedia: true },
    }),
  });
  if (!start.ok) throw new Error(`YouTube upload: ${start.status} ${(await start.text()).slice(0, 300)}`);
  const r = await fetch(start.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: video });
  if (!r.ok) throw new Error(`YouTube upload: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return (await r.json()).id;
}

async function run(go) {
  const items = await hubItems(), todo = plan(items, record());
  for (const t of todo) {
    t.no = problems(t.item);
    console.log(`${t.no.length ? 'NOT READY' : 'READY'}  ${t.item.title}\n  ${t.no.length ? t.no.join('; ') : `public ${t.day} at 5pm Toronto (${t.publishAt})`}`);
  }
  // Uploaded videos whose time has passed: mark them posted once YouTube really shows them as public.
  const due = items.filter((i) => i.status === 'scheduled' && record()[i.id] && Date.parse(record()[i.id].publishAt) < Date.now());
  const ready = todo.filter((t) => !t.no.length);
  if (!todo.length && !due.length) return console.log('nothing to do');
  if (!go) return console.log('\nNothing was uploaded. Add --go to do it.');
  if (!env[TOKEN]) throw new Error('not connected yet; run: node scripts/shorts/publish-approved.mjs connect');
  const { access_token: value } = await tokenRequest({ refresh_token: env[TOKEN], grant_type: 'refresh_token' });
  await checkChannel(value);
  for (const t of ready) {
    const id = await upload(value, t);
    fs.writeFileSync(RECORD, JSON.stringify({ ...record(), [t.item.id]: { id, publishAt: t.publishAt, title: t.item.title } }, null, 2)); // written down before anything else can fail
    hub('set', t.item.id, '--url', `https://youtu.be/${id}`, '--date', t.day);
    hub('log', PROJECT, `Approved Short uploaded to @Aretifi, public ${t.day} at 5pm Toronto: ${t.item.title} https://youtu.be/${id}`);
    console.log(`uploaded https://youtu.be/${id}`);
  }
  if (due.length) {
    const { items: live } = await yt(value, 'videos', { part: 'status', id: due.map((i) => record()[i.id].id).join(',') });
    for (const i of due) {
      const s = live.find((v) => v.id === record()[i.id].id)?.status;
      if (s?.privacyStatus === 'public') hub('set', i.id, '--status', 'done');
      else if (Date.now() - Date.parse(record()[i.id].publishAt) > 36e5) throw new Error(`"${i.title}" should be public but is ${s ? `${s.privacyStatus} ${s.rejectionReason ?? s.failureReason ?? ''}` : 'missing'}`);
    }
  }
  const bad = todo.filter((t) => t.no.length);
  if (bad.length) throw new Error(bad.map((t) => `${t.item.title}: ${t.no.join('; ')}`).join('\n'));
  fs.rmSync(ERROR, { force: true });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const go = process.argv.includes('--go');
  try {
    if (process.argv[2] === 'connect') await connect();
    else await run(go);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
    // Runs with nobody watching, so a new problem goes in the hub's log. The same one isn't repeated every 15 minutes.
    if (go && (!fs.existsSync(ERROR) || fs.readFileSync(ERROR, 'utf8') !== e.message)) {
      fs.writeFileSync(ERROR, e.message);
      try { hub('log', PROJECT, `Posting to YouTube needs a look: ${e.message}`); } catch {}
    }
  }
}
