// sw.js: lets the castle be installed as an app and played without a connection once it has been opened.
// The page and its scripts come from the network when there is one (so a new version shows at once) and from the
// cache when there is not; textures, sounds and the libraries from their CDNs come from the cache first.
// Bump VERSION when a texture or sound changes, so the new one replaces the cached one.
const VERSION = 'v6';
const CACHE = 'vimianzo-' + VERSION;
const CORE = ['./', 'index.html', 'manifest.json', 'manifest-es.json', 'manifest-en.json', 'castle.js', 'joystick.js', 'sortija.js', 'emisario.js', 'torre.js', 'vaca.js', 'revolta.js', 'dragon.js', 'paseo.json', 'caballero.json',
  'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'icon-180.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@700&family=Alegreya+Sans:wght@400;500;700&display=swap';   // as index.html asks for it
const MEDIA = ['baldosa_ia.jpg', 'cal_ia.jpg', 'cantos.jpg', 'cantos_n.jpg', 'cesta_ia.jpg', 'chapa_ia.jpg', 'chapa_n.jpg', 'corteza_ia.jpg', 'empedrado_cc.jpg', 'estuco_ia.jpg', 'follaje_ia.jpg', 'foso_ia.jpg',
  'granito_ia.jpg', 'labrado_ia.jpg', 'musgo_ia.jpg', 'ortofoto_pnoa.jpg', 'suelo_pnoa.jpg', 'tarima_ia.jpg', 'tejas_ia.jpg', 'tejas_n.jpg', 'tierra_ia.jpg', 'verde_ia.jpg', 'pajaros_cc0.mp3'];

self.addEventListener('install', e => {
  // the fonts' stylesheet names font files that depend on the browser: fetch it, then the files it names
  const fonts = c => fetch(FONTS).then(r => r.ok ? r.clone().text().then(t => c.put(FONTS, r).then(() =>
    Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1]).catch(() => {})))))  : null).catch(() => {});
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...[...CORE, ...MEDIA].map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})), fonts(c)])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vimianzo-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const fresh = /\.(html|js|json)$|\/$/;
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), own = u.origin === location.origin;
  if (own && /\.(stl|3mf|obj|zip|mtl)$/i.test(u.pathname)) return;   // the downloads for 3D printing stay out of the cache
  if (!own && !/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)) return;
  if (r.mode === 'navigate' || (own && fresh.test(u.pathname))) {
    // network first, the cached copy if offline (the start address carries ?app=1: the page is the same)
    // no-cache: ask the server whether the page changed, past the browser's own copy (GitHub Pages lets it keep one 10 minutes)
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const k = r.mode === 'navigate' ? './' : r, cp = res.clone(); caches.open(CACHE).then(c => c.put(k, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: own }).then(m => m || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c2 = res.clone(); caches.open(CACHE).then(c => c.put(r, c2)); }
    return res;
  })));
});
