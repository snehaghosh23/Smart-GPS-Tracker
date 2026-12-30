
const CACHE_NAME = "smart-gps-cache-v2";

// Files required by the dashboard
const FILES_TO_CACHE = [
    "/",
    "/static/style.css",
    "/static/js/offline.js",
    "/static/js/gps.js",
    "/static/js/distance.js",
    "/static/js/geofence.js",
    "/static/js/history.js",
    "/static/js/reports.js"
];

// Install Service Worker and cache available files
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            const results = await Promise.allSettled(
                FILES_TO_CACHE.map(url => cache.add(url))
            );

            results.forEach((result, index) => {
                if (result.status === "rejected") {
                    console.warn(
                        "Could not cache:",
                        FILES_TO_CACHE[index],
                        result.reason
                    );
                }
            });

            console.log("Service Worker installation completed");
        })
    );

    self.skipWaiting();
});

// Activate Service Worker and remove old caches
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );
        }).then(() => {
            console.log("Old caches cleared");
            return self.clients.claim();
        })
    );
});

// Handle network requests
self.addEventListener("fetch", (event) => {
    const request = event.request;

    // Only handle GET requests
    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    // Do not cache requests to other websites
    if (url.origin !== self.location.origin) {
        return;
    }

    // Dashboard navigation: network first, cached page as fallback
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then(response => {
                    if (response.ok) {
                        const responseCopy = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put("/", responseCopy);
                        });
                    }

                    return response;
                })
                .catch(async () => {
                    const cachedPage = await caches.match("/");

                    if (cachedPage) {
                        return cachedPage;
                    }

                    return new Response(
                        "Dashboard is unavailable offline. Please reconnect.",
                        {
                            status: 503,
                            headers: {
                                "Content-Type": "text/plain"
                            }
                        }
                    );
                })
        );

        return;
    }

    // Static files: cache first, network fallback
    event.respondWith(
        caches.match(request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then(response => {
                if (response.ok) {
                    const responseCopy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, responseCopy);
                    });
                }

                return response;
            });
        }).catch(() => {
            return new Response(
                "You are offline. This resource is unavailable.",
                {
                    status: 503,
                    headers: {
                        "Content-Type": "text/plain"
                    }
                }
            );
        })
    );
});
