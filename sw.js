// Имена и версия подставляются после шифрования.
const FILES = ["./","./widget/","apple-touch-icon.png?v=7e8d3bb4077b","assets/cinema-C1RR3GlO.webp","assets/index-CQG4-JPU.css","assets/index-DZOD6wu-.js","assets/iron-NFImgXYo.webp","assets/onest-cyrillic-wght-normal-DayYxulF.woff2","assets/onest-latin-wght-normal-Dun_Rd-l.woff2","assets/oswald-cyrillic-wght-normal-C8sJyxwB.woff2","assets/oswald-latin-wght-normal-CzS3kehr.woff2","icon-192.png?v=311aa1adcb84","icon-512.png?v=28a0f0986a9a","icon.svg?v=c94c6c86d160","index.html","locked.svg?v=3aae639e737e","manifest.webmanifest","maskable.png?v=14665f00ea3b","onest-license.txt","oswald-license.txt","vault.json","widget/index.html"]
const PREFIX = 'personal-site-shell:'
const NAME = PREFIX + 'bab02bcfad93e5c3d06c'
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
