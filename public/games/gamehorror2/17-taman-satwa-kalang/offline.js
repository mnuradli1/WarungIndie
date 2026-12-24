"use strict";
const key = "kalang-17-v6";
const files = [
  "./portable/Kalang.html",
  "./kalang.webmanifest",
  "./kalang-192.png",
  "./kalang-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("kalang-17-") && key !== k) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (!r.url.startsWith(self.registration.scope) || r.method !== "GET") return;
  const path = r.url.slice(self.registration.scope.length).split("?")[0];
  const shell =
    r.mode === "navigate" &&
    ["", "index.html", "portable/Kalang.html"].includes(path);
  if (shell || files.includes("./" + path))
    e.respondWith(
      caches
        .open(key)
        .then(async (c) => (await c.match(shell ? files[0] : r)) || fetch(r)),
    );
});
