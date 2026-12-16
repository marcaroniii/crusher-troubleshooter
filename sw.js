// Offline cache for Melron field tools.
// Bump VERSION whenever any file changes so phones pick up the update.
const VERSION = "mft-v10";
const CORE = ["./", "index.html", "motors.html", "app.css", "app.js", "crusher-kb.js", "motor-kb.js",
  "manifest.webmanifest", "motors.webmanifest",
  "icon-192.png", "icon-512.png", "apple-touch-icon.png",
  "icon-motor-192.png", "icon-motor-512.png", "apple-touch-icon-motor.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Pages and app code: network first so updates land, cache when there's no signal.
// Icons and fonts: cache first.
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  const fresh = r.mode === "navigate" || (url.origin === location.origin && /\.(js|css|html|webmanifest)$/.test(url.pathname));
  if (fresh) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(hit => hit || caches.match(r.mode === "navigate" && url.pathname.endsWith("motors.html") ? "motors.html" : "index.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); }
    return res;
  })));
});
