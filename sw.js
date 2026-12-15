const CACHE_NAME = "jpt-2027-static-v20261215";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261215v2",
  "./data.js?v=20261215v2",
  "./app.js?v=20261215v2",
  "./assets/maplibre-gl.css",
  "./assets/maplibre-gl.min.js",
  "./assets/fonts/anthropic-serif-italic.woff2",
  "./assets/fonts/biz-udpmincho-400.woff2",
  "./assets/fonts/biz-udpmincho-700.woff2",
  "./assets/map/positron.json",
  "./assets/map/sprites/ofm.json",
  "./assets/map/sprites/ofm.png",
  "./assets/map/sprites/ofm@2x.json",
  "./assets/map/sprites/ofm@2x.png"
];

function isMapTileRequest(url) {
  return (
    url.hostname.includes("openfreemap.org") ||
    url.pathname.includes("/assets/map/tiles/") ||
    url.pathname.endsWith(".pbf")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Explicitly skip caching map tiles and external hosts
  if (isMapTileRequest(url) || url.origin !== self.location.origin) {
    return;
  }

  // Navigation requests: network-first, fallback to cached index.html for offline itinerary access
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() =>
          caches.match("./index.html", { ignoreSearch: true }).then((cached) =>
            cached || caches.match("./", { ignoreSearch: true })
          )
        )
    );
    return;
  }

  // Static app assets (CSS, JS, fonts, map style/sprites): stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match(request, { ignoreSearch: true }));

      return cached || networkFetch;
    })
  );
});
