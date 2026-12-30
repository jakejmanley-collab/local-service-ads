// Records a vertical 1080x1920 Short of the live estimate maker.
//
//   node scripts/shorts/make-short.mjs plumbing            silent test, costs nothing
//   node scripts/shorts/make-short.mjs plumbing --voice    adds the OpenAI voice (paid, cached)
//
// Every frame is a screenshot and time only moves when a frame is taken, so the
// result is smooth however slow the page is. The voice is made one line at a
// time and each line starts exactly when its scene does.
import dotenv from 'dotenv';
import { chromium } from 'playwright';
import { createClient } from '@supabase/supabase-js';
import { spawnSync } from 'child_process';
import ffmpegPath from 'ffmpeg-static';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SHORTS } from './scripts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: path.join(ROOT, '.env.local'), quiet: true });

const slug = process.argv[2];
const withVoice = process.argv.includes('--voice');
const cfg = SHORTS[slug];
if (!cfg) {
  console.error(`Usage: node scripts/shorts/make-short.mjs <${Object.keys(SHORTS).join('|')}> [--voice]`);
  process.exit(1);
}

const SITE = 'https://www.aretifi.com';
const LOCAL = process.env.SHORTS_LOCAL; // e.g. http://localhost:3200: pages come from the test copy, the address on screen stays the real one
const OUT = path.join(ROOT, 'output', 'shorts');
const CACHE = path.join(OUT, 'cache');
const FRAMES = path.join(OUT, `frames-${slug}`);
const FPS = 30;
const GAP = 0.12; // seconds of quiet after each line
const TEMPO = 1.2; // voice speed-up, done here from the saved recording so it costs nothing (Jake found 1.0 too slow)
const PACE = 1.45; // how much faster than real time the on-screen action plays, so it keeps up with the voice
fs.mkdirSync(CACHE, { recursive: true });
fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });

// ── Voice ───────────────────────────────────────────────────────────────────
const SPEND_FILE = path.join(OUT, 'spend.json');
const SPEND_CAP = 0.25; // USD, all Shorts together. Agreed limit; raise only with Jake's OK.
const PRICE_PER_CHAR = 30 / 1e6; // tts-1-hd

function run(args) {
  const r = spawnSync(ffmpegPath, args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg failed:\n${(r.stderr || '').slice(-1500)}`);
  return r.stderr;
}

function duration(file) {
  const m = spawnSync(ffmpegPath, ['-i', file], { encoding: 'utf8' }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}

async function voiceLine(text) {
  const req = { model: 'tts-1-hd', voice: 'onyx', input: text, speed: 1.0 };
  const id = crypto.createHash('sha256').update(JSON.stringify(req)).digest('hex').slice(0, 16);
  const file = path.join(CACHE, `voice-${id}.mp3`);
  if (fs.existsSync(file)) return file;

  const spent = fs.existsSync(SPEND_FILE) ? JSON.parse(fs.readFileSync(SPEND_FILE, 'utf8')) : { usd: 0, calls: [] };
  const cost = text.length * PRICE_PER_CHAR;
  if (spent.usd + cost > SPEND_CAP) throw new Error(`Stopped: this line would pass the $${SPEND_CAP} limit (spent $${spent.usd.toFixed(4)})`);

  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`OpenAI voice error ${res.status}: ${await res.text()}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  spent.usd += cost;
  spent.calls.push({ text, usd: cost, at: new Date().toISOString() });
  fs.writeFileSync(SPEND_FILE, JSON.stringify(spent, null, 2));
  return file;
}

// Shortens pauses to 0.15s and speeds the line up without changing its pitch.
function quicken(file) {
  const out = file.replace(/\.mp3$/, `-x${TEMPO}.wav`);
  if (!fs.existsSync(out)) {
    run(['-y', '-i', file, '-af', `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03:stop_periods=-1:stop_duration=0.15:stop_threshold=-45dB:stop_silence=0.15,atempo=${TEMPO}`, out]);
  }
  return out;
}

const lines = {};
for (const [beat, text] of Object.entries(cfg.beats)) {
  const file = withVoice ? quicken(await voiceLine(text)) : null;
  lines[beat] = { text, file, secs: file ? duration(file) : text.split(/\s+/).length / 3.9 };
}

// ── Stage: captions on top, the live site in a phone frame below ────────────
const SCALE = 900 / 390;
// Same mark, colours and fonts as the site (components/Logo.tsx, app/layout.tsx).
const LOGO = `<svg viewBox="0 0 32 32" width="190" height="190">
      <rect width="32" height="32" rx="8" fill="#2447ca" />
      <g transform="rotate(-5 14 15)">
        <rect x="8" y="6" width="13.5" height="18" rx="1.8" fill="#fff" />
        <rect x="10.4" y="9" width="6" height="1.9" rx=".95" fill="#2447ca" />
        <rect x="10.4" y="12.9" width="8.7" height="1.3" rx=".65" fill="#b9c4dc" />
        <rect x="10.4" y="15.8" width="8.7" height="1.3" rx=".65" fill="#b9c4dc" />
      </g>
      <circle cx="21.6" cy="22" r="5.6" fill="#16a34a" stroke="#2447ca" stroke-width="1.4" />
      <path d="M19.1 22.2l1.8 1.8 3.4-3.7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`;
const stageHtml = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@600;700&family=Public+Sans:wght@400;600&display=block"><style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#101b3f;font-family:"Public Sans","Segoe UI",sans-serif;color:#fff}
#cap{position:absolute;left:60px;right:60px;top:110px;height:270px;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Barlow,"Segoe UI",sans-serif;font-size:76px;line-height:1.1;font-weight:700;letter-spacing:-1px;text-wrap:balance}
#phone{position:absolute;left:76px;top:410px;width:928px;height:1600px;border:14px solid #020617;border-radius:64px;overflow:hidden;background:#fff;box-shadow:0 30px 90px rgba(0,0,0,.5)}
iframe{border:0;width:390px;height:${Math.ceil(1500 / SCALE)}px;transform:scale(${SCALE});transform-origin:0 0}
#tag{position:absolute;left:50%;transform:translateX(-50%);top:384px;background:#16a34a;padding:10px 30px;border-radius:99px;font-size:34px;font-weight:700;display:none;white-space:nowrap}
#dot{pointer-events:none;position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:rgba(37,99,235,.4);border:5px solid #fff;box-shadow:0 4px 18px rgba(0,0,0,.4);opacity:0}
#end{position:absolute;inset:0;background:#101b3f;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px 260px}
#end svg{margin-bottom:56px}
#end b{font-family:Barlow,"Segoe UI",sans-serif;font-size:150px;font-weight:700;letter-spacing:-4px;line-height:1}
#end p{font-size:54px;font-weight:600;margin-top:44px;line-height:1.25}
#end i{font-style:normal;font-size:30px;opacity:.7;margin-top:70px}
</style><div id="cap"></div><div id="phone"><iframe name="site" src="/estimate-maker"></iframe></div><div id="tag">What your customer sees</div><div id="dot"></div>
<div id="end">${LOGO}<b>aretifi.com</b><p>Free estimates &amp; invoices<br>for trades. No sign-up.</p><i>Voice is AI-generated</i></div>`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
page.on('pageerror', (e) => console.log('  page error:', e.message));
const cdp = await ctx.newCDPSession(page);
// Keep test visits out of the site's analytics.
await ctx.route(/googletagmanager|google-analytics|_vercel\/(insights|speed)/, (r) => r.abort());
if (LOCAL) await ctx.route(`${SITE}/**`, async (r) => r.fulfill({ response: await r.fetch({ url: r.request().url().replace(SITE, LOCAL) }) }));
await ctx.route(`${SITE}/__stage`, (r) => r.fulfill({ contentType: 'text/html', body: stageHtml }));
// Reuse the first AI answer so re-renders show the same estimate.
const aiCache = path.join(CACHE, `ai-${slug}.json`);
await ctx.route('**/api/tools/estimate-ai', async (r) => {
  if (!fs.existsSync(aiCache)) {
    const res = await r.fetch();
    if (!res.ok()) return r.fulfill({ response: res });
    fs.writeFileSync(aiCache, await res.text());
  } else {
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  await r.fulfill({ contentType: 'application/json', body: fs.readFileSync(aiCache, 'utf8') });
});
let docId = null;
page.on('response', async (res) => {
  if (res.url() === `${SITE}/api/docs` && res.request().method() === 'POST' && res.ok()) docId = (await res.json()).id;
});

// ── Frame clock ─────────────────────────────────────────────────────────────
let n = 0;
let beatNow = null;
const starts = {};

// Show a line in short pieces, timed by how long each piece is.
function pieces(text) {
  const parts = text.match(/[^.,?!]+[.,?!]+/g).map((s) => s.trim());
  const out = [];
  for (const p of parts) {
    if (out.length && !/[.?!]$/.test(out.at(-1)) && (out.at(-1) + ' ' + p).length <= 66) out[out.length - 1] += ' ' + p;
    else out.push(p);
  }
  return out;
}

let lastCap = null;
async function frame(still = false) {
  const { text, secs } = lines[beatNow];
  const at = (n - starts[beatNow]) / FPS / secs;
  const ps = pieces(text);
  const total = ps.join('').length;
  let sum = 0;
  let cap = ps.at(-1);
  for (const p of ps) {
    sum += p.length / total;
    if (at < sum) { cap = p; break; }
  }
  const file = (i) => path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`);
  if (still && cap === lastCap) {
    fs.copyFileSync(file(n - 1), file(n)); // nothing moved since the last frame
  } else {
    if (cap !== lastCap) await page.evaluate((c) => { document.getElementById('cap').textContent = c; }, cap);
    const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true });
    fs.writeFileSync(file(n), Buffer.from(shot.data, 'base64'));
    lastCap = cap;
  }
  n++;
}
// The first few frames are real, so short button animations can finish.
async function hold(secs) { for (let i = 0; i < Math.round((secs / PACE) * FPS); i++) await frame(i > 6); }
async function beat(name, fn) {
  beatNow = name;
  starts[name] = n;
  await fn();
  while (n - starts[name] < (lines[name].secs + GAP) * FPS) await frame(true);
  console.log(`  ${name.padEnd(9)} ${(starts[name] / FPS).toFixed(1)}s to ${(n / FPS).toFixed(1)}s  (voice ${lines[name].secs.toFixed(1)}s)`);
}

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
let site; // the iframe
let dot = { x: 900, y: 1500 };

async function scrollTo(target, { secs = 0.6, offset = 90 } = {}) {
  const from = await site.evaluate(() => document.scrollingElement.scrollTop);
  const to = typeof target === 'number' ? target
    : await target.evaluate((el, o) => Math.max(0, el.getBoundingClientRect().top + document.scrollingElement.scrollTop - o), offset);
  const k = Math.max(1, Math.round((secs / PACE) * FPS));
  for (let i = 1; i <= k; i++) {
    await site.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), from + (to - from) * ease(i / k));
    await frame();
  }
}
async function tap(loc, { press = true } = {}) {
  const b = await loc.boundingBox(); // already in stage pixels
  const to = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const from = dot;
  const draw = (x, y, s, o) => page.evaluate(([x, y, s, o]) => {
    const d = document.getElementById('dot');
    d.style.cssText = `left:${x}px;top:${y}px;opacity:${o};transform:scale(${s})`;
  }, [x, y, s, o]);
  for (let i = 1; i <= 10; i++) {
    const e = ease(i / 10);
    await draw(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e, 1, Math.min(1, i / 4));
    await frame();
  }
  for (const s of [0.85, 0.7]) { await draw(to.x, to.y, s, 1); await frame(); }
  if (press) await loc.click();
  for (const [s, o] of [[0.9, 1], [1.1, 0.7], [1.25, 0.3]]) { await draw(to.x, to.y, s, o); await frame(); }
  await draw(to.x, to.y, 1, 0);
  dot = to;
}
async function type(loc, text, secs) {
  const k = Math.max(1, Math.round((secs / PACE) * FPS));
  for (let i = 1; i <= k; i++) {
    await loc.fill(text.slice(0, Math.ceil((text.length * i) / k)));
    await frame();
  }
}

// ── The video ───────────────────────────────────────────────────────────────
try {
  await page.goto(`${SITE}/__stage`, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all(['700 76px Barlow', '600 54px "Public Sans"'].map((f) => document.fonts.load(f))));
  site = page.frame({ name: 'site' });
  await site.waitForLoadState('networkidle');
  await site.addStyleTag({ content: '::-webkit-scrollbar{display:none}' });

  const jobBox = site.locator('textarea').first();
  const aiCard = site.getByText('Describe the job, get the line items').locator('..');
  const button = (name) => site.getByRole('button', { name });

  await beat('hook', async () => { await hold(1.2); await scrollTo(aiCard, { secs: 1.2 }); });

  await beat('describe', async () => {
    // Not really pressed: the browser draws its own tiny list over the page.
    await tap(site.locator('select').first(), { press: false });
    await site.locator('select').first().selectOption(cfg.trade);
    await hold(0.3);
    await type(jobBox, cfg.job, 2.4);
  });

  await beat('review', async () => {
    await tap(button('Fill in my line items'));
    await hold(0.7);
    await site.locator('.print-area').first().waitFor({ state: 'visible' });
    await site.waitForTimeout(300);
    await scrollTo(site.locator('.print-area').first(), { secs: 0.8 });
    await hold(0.8);
    const y = await site.evaluate(() => document.scrollingElement.scrollTop);
    await scrollTo(y + 320, { secs: 1.8 });
  });

  await beat('names', async () => {
    await site.getByRole('button', { name: 'Edit', exact: true }).click();
    const biz = site.getByPlaceholder('Acme Plumbing');
    await scrollTo(biz, { secs: 0.01, offset: 150 });
    await type(biz, cfg.business, 0.8);
    await site.getByPlaceholder('(555) 555-0123').fill(cfg.phone);
    const cust = site.getByPlaceholder('Jane Smith');
    await scrollTo(cust, { secs: 0.5, offset: 150 });
    await type(cust, cfg.customer, 0.6);
  });

  await beat('send', async () => {
    await site.getByRole('button', { name: /^Preview & send/ }).click();
    await site.waitForTimeout(900);
    const send = button('Send a link they can approve');
    await scrollTo(send, { secs: 0.01, offset: 170 });
    await tap(send);
    await site.getByText('Your link is ready').waitFor({ timeout: 15000 });
    await hold(1.7);
  });

  await beat('approve', async () => {
    if (!docId) throw new Error('No shared estimate id came back');
    await site.goto(`${SITE}/d/${docId}`, { waitUntil: 'networkidle' });
    await site.addStyleTag({ content: '::-webkit-scrollbar{display:none}' });
    await page.evaluate(() => { document.getElementById('tag').style.display = 'block'; });
    await scrollTo(site.locator('.print-area').first(), { secs: 0.01, offset: 80 });
    await hold(0.9);
    const name = site.getByPlaceholder('Type your full name');
    await scrollTo(name, { secs: 0.9, offset: 260 });
    await type(name, cfg.customer, 0.6);
    await tap(button('Approve this estimate'));
    await site.getByText('Approved by').waitFor({ timeout: 15000 });
    await hold(1);
  });

  await beat('cta', async () => {
    await page.evaluate(() => { document.getElementById('end').style.display = 'flex'; });
    await hold((lines.cta.secs + 0.8) * PACE); // the address stays up a moment after the voice ends
  });
} catch (e) {
  await page.screenshot({ path: path.join(OUT, 'failed.jpg'), type: 'jpeg' });
  throw e;
} finally {
  await browser.close();
  // The demo estimate was only needed for the recording.
  if (docId) {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await db.storage.from('shared-docs').remove(['', '.viewed', '.approved'].map((x) => `${docId}${x}.json`));
    console.log(error || !data?.length ? `  Demo estimate ${docId} NOT removed: ${error?.message || 'not found'}` : '  Demo estimate removed');
  }
}

// ── Put it together ─────────────────────────────────────────────────────────
const video = path.join(OUT, `${slug}${withVoice ? '' : '-silent-test'}.mp4`);
const args = ['-y', '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.jpg')];
const enc = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
if (withVoice) {
  const beats = Object.keys(starts);
  beats.forEach((b) => args.push('-i', lines[b].file));
  const mix = beats.map((b, i) => `[${i + 1}:a]aresample=48000,adelay=${Math.round((starts[b] / FPS) * 1000)}:all=1[a${i}]`).join(';')
    + `;${beats.map((_, i) => `[a${i}]`).join('')}amix=inputs=${beats.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,apad[a]`;
  args.push('-filter_complex', mix, '-map', '0:v', '-map', '[a]', ...enc, '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-t', String(n / FPS), video);
} else {
  args.push(...enc, video);
}
run(args);
fs.rmSync(FRAMES, { recursive: true, force: true });
const chars = Object.values(cfg.beats).join('').length;
console.log(`\n${video}\n${(n / FPS).toFixed(1)}s, ${(fs.statSync(video).size / 1e6).toFixed(1)} MB, script ${chars} characters ($${(chars * PRICE_PER_CHAR).toFixed(4)} of voice)`);
