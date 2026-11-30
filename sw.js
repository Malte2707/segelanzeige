// Offline-Cache für die Segelanzeige
const CACHE = "segelanzeige-v6";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)
    .then(() => c.add("./hafenliste.json").catch(() => {})))   // Hafenliste: schön, aber nicht zwingend
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Nur die eigenen App-Dateien: Cache zuerst, damit die App auf See ohne Netz startet.
// Ortssuche, Karte und Kartenkacheln (fremde Server) laufen direkt übers Netz.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match("./index.html")))
  );
});
