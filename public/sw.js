const CACHE = 'digital-garden-shell-v1'
const SHELL = ['/', '/manifest.webmanifest', '/garden-icon.svg', '/favicon.svg']
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        await cache.addAll(SHELL)
        const page = await cache.match('/')
        const html = await page.text()
        const assets = [
          ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)
        ].map((match) => match[1])
        await cache.addAll(assets)
      })
      .then(() => self.skipWaiting())
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('digital-garden-shell-') && key !== CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            event.waitUntil(
              caches.open(CACHE).then((cache) => cache.put('/', copy))
            )
          }
          return response
        })
        .catch(() =>
          caches.match('/').then((cached) => cached || Response.error())
        )
    )
  } else if (/\.(js|css|svg|png|webp|woff2)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone()
              event.waitUntil(
                caches.open(CACHE).then((cache) => cache.put(request, copy))
              )
            }
            return response
          })
      )
    )
  }
})
