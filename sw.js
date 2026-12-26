// Имена и версия подставляются после шифрования.
const FILES = ["./","apple-touch-icon.png?v=2117c9c1c36e","assets/index-C7FwDyh5.js","assets/index-DwrLig1H.css","assets/oswald-cyrillic-wght-normal-C8sJyxwB.woff2","assets/oswald-latin-wght-normal-CzS3kehr.woff2","assets/ronin-hlp69I0s.svg","icon-192.png?v=beeb04bd2532","icon-512.png?v=dca3e73a951a","icon.svg?v=e05808841188","index.html","locked.svg?v=3aae639e737e","manifest.webmanifest","maskable.png?v=f010020d5f89","oswald-license.txt","vault.json"]
const PREFIX = 'personal-site-shell:'
const NAME = PREFIX + 'f24942909d00459e1ecd'
const absolute = (path) => new URL(path, self.registration.scope).href
const known = new Set(FILES.map(absolute))

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(NAME)
      await cache.addAll(FILES.map((path) => new Request(absolute(path), { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(PREFIX) && key !== NAME) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !known.has(request.url)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(NAME)
      const saved = await cache.match(request.url)
      if (request.url !== absolute('vault.json') && saved) return saved
      try {
        const fresh = await fetch(request, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
        if (fresh.ok && request.url === absolute('vault.json')) await cache.put(request.url, fresh.clone())
        return fresh.ok || !saved ? fresh : saved
      } catch (error) {
        if (saved) return saved
        throw error
      }
    })(),
  )
})
