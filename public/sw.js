const CACHE = "babushka-v0.59";
const scopedUrl = (path) => new URL(path, self.registration.scope).toString();
const SHELL = [
  scopedUrl("./"),
  scopedUrl("index.html"),
  scopedUrl("data/manifest.json"),
  scopedUrl("data/world/manifest.json"),
  scopedUrl("assets/music/tea.mp3"),
  scopedUrl("assets/music/music.mp3"),
  ...[
    "chair.mp3", "countryside.mp3", "cup.mp3", "fluorescent_light.mp3", "fridge.mp3", "keys.mp3",
    "kitchen_sounds.mp3", "oil_lamp.mp3", "old_car.mp3", "old_tram.mp3", "papers.mp3", "plate.mp3",
    "rain_window.mp3", "tea2.mp3", "wardrobe.mp3", "water_sink.mp3", "window_close.mp3", "writing.mp3"
  ].map((name) => scopedUrl(`assets/music/${name}`)),
  scopedUrl("assets/icons/sound-on.png"),
  scopedUrl("assets/icons/sound-off.png")
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const response = await fetch(scopedUrl("./"));
      const html = await response.clone().text();
      await cache.put(scopedUrl("./"), response);
      const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)]
        .map((match) => new URL(match[1], self.registration.scope).toString());
      await cache.addAll([...new Set([...SHELL, ...assets])]);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith("babushka-v") && key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Third-party requests (analytics, external links) go straight to the network and are never cached.
  if (new URL(event.request.url).origin !== self.location.origin) return;
  // Clone while the body is still untouched and keep the worker alive until the write finishes.
  // This includes the language chunks that are not in the initial shell.
  const response = caches.match(event.request).then((cached) => {
    if (cached && event.request.url.startsWith(scopedUrl("assets/"))) {
      return { result: cached, update: Promise.resolve() };
    }
    const fresh = fetch(event.request).then((result) => {
      if (!result.ok) return { result };
      const copy = result.clone();
      const write = caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      return { result, write };
    });
    return {
      result: cached || fresh.then(({ result }) => result),
      update: fresh.then(({ write }) => write).catch(() => undefined)
    };
  });
  event.waitUntil(response.then(({ update }) => update));
  event.respondWith(response.then(({ result }) => result));
});
