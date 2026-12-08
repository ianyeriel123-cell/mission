// Mission service worker. __PRECACHE__ and __VERSION__ are filled in by scripts/postbuild.mjs.
// Offline after first load: precache the built files, serve cache-first, navigations fall back to index.html.
const VERSION = 'dcbe0ff42b'
const PRECACHE = JSON.parse('["./","./apple-touch-icon.png","./art/arrow-cut.png","./art/arrow.jpg","./art/obito.jpg","./art/requiem.jpg","./assets/barlow-condensed-latin-900-italic-BRE8F-lA.woff2","./assets/engine-B344tywL.js","./assets/index-BFfe2KXA.js","./assets/index-Cr-l_RtN.css","./assets/libs-DrdjBBp4.js","./assets/opening-VK9r5CpK.js","./fighter.jpg","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest","./opening/app-standin.jpg","./vendor/gsap-3.12.5.min.js","./vendor/pixi-7.4.2.min.js","./vendor/pixi-filters-5.3.0.js"]')
const CACHE = `mission-${VERSION}`
const scope = self.registration.scope
const abs = (p) => new URL(p, scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((p) => new Request(abs(p), { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mission-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit
      return fetch(req).catch(() =>
        req.mode === 'navigate' ? caches.match(abs('./index.html')) : Response.error(),
      )
    }),
  )
})
