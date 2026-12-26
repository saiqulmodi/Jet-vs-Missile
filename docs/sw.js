// Offline play: the game is cached the first time it loads, then it opens without a network.
// Cache-first for the game's own files; a new version replaces the old cache.
const CACHE = 'fighter-v15'; // v15: narrow upright phones, nothing overlaps (26-Dec); v14: buttons on tablets and touch laptops, nothing overlaps (26-Dec); v13: phone turned sideways, nothing overlaps (26-Dec); v12: the game script is saved on the first visit, and a failed load is tried again (25-Dec); v11: mute button, phone top half with nothing overlapping, controls page without scrolling (25-Dec); v9: Stratos Resume, continue the war where you left it (18-Nov); v8: built from source with manoeuvres, return to base, landing, pilot G (17-Nov); v7: first-flight tutorial, touch hints, no FPS (17-Nov); v6: war goal, coaching, results panel + Stratos Coins (16-Nov); v3: world to the horizon, streamlined jet, new emblem + icons (01-Nov)

self.addEventListener('install', (e) => {
  // the page itself, and every script and style it names: the first visit already works offline and after a reload
  e.waitUntil(
    caches.open(CACHE).then(async (c) => {
      await c.addAll(['./', './index.html', './manifest.webmanifest']);
      const html = await (await c.match('./index.html')).text();
      const own = [...html.matchAll(/(?:src|href)="(\.\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
      await Promise.all(own.map((u) => c.add(u).catch(() => {})));
    }).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).catch(() => fetch(req.url)).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});