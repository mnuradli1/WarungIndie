"use strict";
const key = "kalang-17-v20-8eaeacc8cdb7";
const portable = "portable/Kalang.html";
const assets = ["kalang.webmanifest", "kalang-192.png", "kalang-512.png"];
const pages = new Set(["", "index.html", portable, "portable/Kalang"]);
async function install() {
  const html = await fetch(portable, { cache: "reload" });
  if (!html.ok || !html.headers.get("content-type")?.includes("text/html"))
    throw new Error("Missing Kalang offline build");
  // Do not activate an older HTML response, an error page served as 200
  // or a partial upload. Keep the previous working version in all three cases.
  const file=await html.blob();
  const tail=await file.slice(-8192).text();
  if(!tail.includes(key)||!/<\/html\s*>/i.test(tail))throw new Error("Incomplete or mismatched Kalang build");
  // Pages redirects .html to an extensionless URL. A navigation fetch uses
  // manual redirect mode, so replaying a followed response fails in Chrome.
  const headers = new Headers(html.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  const cache = await caches.open(key);
  await cache.addAll(assets);
  await cache.put(portable, new Response(file, { headers }));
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

