// The site is off. This worker clears every cache from the old site and
// unregisters itself, so a browser that saved the old hub loads the off screen
// on its next visit.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(names.map((name) => caches.delete(name)));
      } catch (error) {}
      await self.registration.unregister();
      try {
        const clients = await self.clients.matchAll({ type: "window" });
        for (const client of clients) {
          if (typeof client.navigate === "function") {
            client.navigate(client.url).catch(() => {});
          }
        }
      } catch (error) {}
    })(),
  );
});
