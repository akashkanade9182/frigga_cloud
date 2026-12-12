self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "CafePOS update", message: event.data?.text() || "" };
  }
  const url = data.trackingToken ? `/track/${data.trackingToken}` : "/";
  event.waitUntil(
    self.registration.showNotification(data.title || "CafePOS order update", {
      body: data.message || "Your order status has changed.",
      tag: data.event || data.tokenNumber || "cafepos-order",
      data: { url },
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(
    event.notification.data?.url || "/",
    self.location.origin,
  ).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        const existing = clients.find((client) => client.url === target);
        if (existing) return existing.focus();
        return self.clients.openWindow(target);
      }),
  );
});
