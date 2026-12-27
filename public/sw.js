// Список FILES собирает vite.config.ts
importScripts('./precache.js');

const CACHE = 'tonix';
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const current = new Set(FILES.map((url) => new URL(url, location.href).href));
      const old = (await cache.keys()).filter(({ url }) => !current.has(url));
      await Promise.all(old.map((request) => cache.delete(request)));
      await self.clients.claim();
    })(),
  );
});

// Страница берётся из сети, чтобы обновления приходили сразу, а без связи — из памяти
async function page(request) {
  const cache = await caches.open(CACHE);
  try {
    return await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(reject, NETWORK_TIMEOUT_MS)),
    ]);
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) ?? cache.match('./');
  }
}

async function file(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Google Drive и вход идут мимо
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : file(request));
});
