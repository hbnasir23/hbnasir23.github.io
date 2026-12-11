// Service worker: GitHub Pages only lets browsers cache files for 10 minutes, so repeat visits
// re-download images and libraries. This keeps them on the device.
//  - CDN libraries + Google font files (versioned URLs): cache-first
//  - images / 3D models / font files on this site: stale-while-revalidate (instant, refreshed in background)
//  - HTML / JS / CSS on this site: network-first (always the latest deploy), cache only when offline
const V = "hbn-v1", KEEP = [V];
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const put = (req, res) => { if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(V).then(ca => ca.put(req, c)); } return res; };
const cacheFirst = async req => (await caches.match(req)) || put(req, await fetch(req));
const swr = async req => { const hit = await caches.match(req); const net = fetch(req).then(r => put(req, r)).catch(() => hit); return hit || net; };
const netFirst = async req => { try { return put(req, await fetch(req)); } catch (e) { const hit = await caches.match(req); if (hit) return hit; throw e; } };

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const u = new URL(req.url);
  if (u.hostname === "cdn.jsdelivr.net" || u.hostname === "fonts.gstatic.com") return e.respondWith(cacheFirst(req));
  if (u.hostname === "fonts.googleapis.com") return e.respondWith(swr(req));
  if (u.origin !== location.origin) return;
  if (/\/shots\//.test(u.pathname)) return;
  if (/\.(webp|png|jpe?g|gif|svg|avif|glb|gltf|woff2?|ttf|mp3|hdr)$/i.test(u.pathname)) return e.respondWith(swr(req));
  e.respondWith(netFirst(req));
});
