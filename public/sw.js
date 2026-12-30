// Keeps the makers and calculators working with no signal. Always tries the
// network first for pages, so an update to the site shows up straight away.
// Customer documents (/d/), the API and admin pages are never stored.
const PAGES = 'aretifi-pages-v1';
const FILES = 'aretifi-files-v1';
const START = ['/estimate-maker', '/quote-maker', '/invoice-maker', '/receipt-maker', '/tools'];
const canStore = (path) => START.includes(path) || path.startsWith('/tools/');

async function keep(path, res) {
  const copy = res.clone();
  await (await caches.open(PAGES)).put(path, res.clone());
  const files = [...(await copy.text()).matchAll(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css|woff2)/g)].map((m) => m[0]);
  const store = await caches.open(FILES);
  await Promise.all([...new Set(files)].map(async (f) => { if (!(await store.match(f))) await store.add(f).catch(() => {}); }));
}

self.addEventListener('install', (e) => {
  e.waitUntil(Promise.all(START.map(async (p) => { const r = await fetch(p, { cache: 'no-cache' }); if (r.ok && !r.redirected) await keep(p, r); })).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('aretifi-') && k !== PAGES && k !== FILES) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/static/')) {
    // These file names change whenever their contents do, so a stored copy is always right.
    e.respondWith((async () => {
      const store = await caches.open(FILES);
      const hit = await store.match(url.pathname);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) {
        await store.put(url.pathname, res.clone());
        const keys = await store.keys();
        for (const k of keys.slice(0, Math.max(0, keys.length - 250))) await store.delete(k); // oldest first
      }
      return res;
    })());
  } else if (e.request.mode === 'navigate' && canStore(url.pathname)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(e.request);
        if (res.ok && !res.redirected) e.waitUntil(keep(url.pathname, res.clone()));
        return res;
      } catch (err) {
        const hit = (await (await caches.open(PAGES)).match(url.pathname)) || (await (await caches.open(PAGES)).match('/estimate-maker'));
        if (hit) return hit;
        throw err;
      }
    })());
  }
});
