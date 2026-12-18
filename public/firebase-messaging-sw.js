/* Firebase messaging service worker placeholder.
   Keep this file present so browsers do not repeatedly request a missing
   service worker during local development. */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
