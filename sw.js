// Life OS · Service Worker
// App-Dateien: zuerst Netz (automatische Updates), bei Funkloch aus dem Cache.
// Bibliotheken & Schriften: aus dem Cache. Daten (Supabase, Wetter): immer live.
const CACHE = "lifeos-v3";
const CORE = ["./", "./index.html", "./config.js", "./manifest.webmanifest", "./icon-192.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname.endsWith("supabase.co") || u.hostname.includes("open-meteo")) return;
  const put = (res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); } return res; };
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(put).catch(() => caches.match(r).then((m) => m || caches.match("./index.html"))));
  } else if (/jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then(put)));
  }
});
