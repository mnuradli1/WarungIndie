"use strict";
const key = "kalang-17-v17";
const portable = "portable/Kalang.html";
const assets = ["kalang.webmanifest", "kalang-192.png", "kalang-512.png"];
const pages = new Set(["", "index.html", portable, "portable/Kalang"]);
async function install() {
  const cache = await caches.open(key);
  const html = await fetch(portable, { cache: "reload" });
  if (!html.ok || !html.headers.get("content-type")?.includes("text/html"))
    throw new Error("Missing Kalang offline build");
  // Pages redirects .html to an extensionless URL. A navigation fetch uses
  // manual redirect mode, so replaying a followed response fails in Chrome.
  const headers = new Headers(html.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  await cache.put(portable, new Response(html.body, { headers }));
  await cache.addAll(assets);
  await self.skipWaiting();
}
self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) =>
  event.waitUntil((async () => {
    for (const k of await caches.keys())
      if (k.startsWith("kalang-17-") && key !== k) await caches.delete(k);
    await self.clients.claim();
  })()),
);
async function serve(request, path) {
  const page = request.mode === "navigate" && pages.has(path);
  // Keep the live host's iframe bridge and the original URL when online.
  if (page && request.destination === "iframe") {
    try {
      const live = await fetch(request);
      if (live.ok || live.type === "opaqueredirect") return live;
    } catch {
      // Offline: the self-contained copy needs no other network requests.
    }
  }
  const cache = await caches.open(key);
  return (await cache.match(page ? portable : path)) || fetch(request);
}
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  const path = r.url.slice(self.registration.scope.length).split("?")[0];
  if ((r.mode === "navigate" && pages.has(path)) || assets.includes(path))
    event.respondWith(serve(r, path));
});

