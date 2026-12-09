/* Baza KZ service worker — push notifications only.
   Deliberately caches nothing: base data must never land in Cache Storage on a device. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = { title: "Baza KZ", body: "", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    // Non-JSON payload: show the default title.
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url },
      lang: "pl",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const controlled = windows.find((c) => "navigate" in c && c.url.startsWith(self.location.origin));
      if (controlled) {
        return controlled
          .navigate(url.href)
          .then((c) => (c || controlled).focus())
          .catch(() => self.clients.openWindow(url.href));
      }
      return self.clients.openWindow(url.href);
    }),
  );
});
