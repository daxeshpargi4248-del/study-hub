// Study Hub Offline Service Worker — study-hub-v1.0.10-20270102074517
const CACHE_NAME = "study-hub-v1.0.10-20270102074517";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./tailwind.css",
  "./inter-latin.woff2",
  "./manifest.webmanifest",
  "./sem2_chemistry.html",
  "./sem2_english.html",
  "./sem2_qp_digital_electronics.html",
  "./sem2_qp_instrumentation.html",
  "./sem3_organic_chemistry.html",
  "./sem3_physical_chemistry.html",
  "./sem3_qp_organic.html",
  "./sem3_qp_physical.html",
  "./sem4_analytical_5marks.html",
  "./sem4_analytical_clean.html",
  "./sem4_qp_analytical.html",
  "./sem6_botany.html",
  "./sem6_chemistry.html",
  "./pdfs/BS23MD2PH1DigitalElectronicsAnswerKeyGujarati.pdf",
  "./pdfs/BS23MJ3CH1OrganicChemistryAnswerKeyGujarati.pdf",
  "./pdfs/BS23MJ3CH2PhysicalChemistryAnswerKeyGujarati.pdf",
  "./pdfs/BS23MJ4CH2AnalyticalChemistryAnswerKeyGujarati.pdf",
  "./pdfs/BSC23SE201InstrumentationAnswerKeyGujarati.pdf",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Strip hash for cache lookup (e.g. index.html#sem2 -> index.html)
  const cacheReq = new Request(url.origin + url.pathname, { method: 'GET' });

  event.respondWith(
    caches.match(cacheReq).then((cached) => {
      const networkFetch = fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheReq, copy));
        }
        return resp;
      }).catch(() => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));

      return cached || networkFetch;
    })
  );
});
