/* DurianSense service worker: keeps the app shell available offline.
 * - Page loads: network first, falling back to the cached shell.
 * - Built assets (hashed /assets/*), icons, fonts: cache first.
 * Paths are relative to this file so it works under any base path. */
const VERSION = "v1";
const CACHE = `duriansense-${VERSION}`;
const SHELL = ["./", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./durian-mascot.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isStatic(url) {
  if (url.origin === self.location.origin) {
    return /\/assets\/|\.(png|svg|webmanifest|woff2?)$/.test(url.pathname);
  }
  return url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    const copy = response.clone();
    caches.open(CACHE).then((c) => c.put(request, copy));
  }
  return response;
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((c) => c.put("./", copy));
    }
    return response;
  } catch {
    return (await caches.match("./")) || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  } else if (isStatic(url)) {
    event.respondWith(cacheFirst(request));
  }
});
