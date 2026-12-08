/* KAFFAH MR PRO — service worker versi web (PWA).
   Menyimpan halaman dan pustaka agar aplikasi tetap terbuka tanpa internet.
   Data dari internet (alamat, peta, ketinggian medan, cek jam) tidak disimpan. */
const VERSI = 'kaffah-pwa-2.18';
const INTI = ['./', 'index.html', 'manifest.webmanifest', 'config.js', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
const PUSTAKA = ["https://cdn.tailwindcss.com", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", "https://unpkg.com/react@18.3.1/umd/react.production.min.js", "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js", "https://unpkg.com/@babel/standalone@7.26.10/babel.min.js", "https://unpkg.com/astronomy-engine@2.1.19/astronomy.browser.min.js", "https://unpkg.com/jspdf@2.5.2/dist/jspdf.umd.min.js", "https://unpkg.com/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js", "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@300;400;600;800&family=Noto+Sans+JP:wght@400;700&family=Noto+Sans+SC:wght@400;700&display=swap"];
const HOST_PUSTAKA = ['unpkg.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSI);
    await c.addAll(INTI);
    await Promise.all(PUSTAKA.map(async (u) => {
      try {
        const r = await fetch(u, { mode: u.includes('tailwindcss') ? 'no-cors' : 'cors' });
        if (r && (r.ok || r.type === 'opaque')) await c.put(u, r);
      } catch (err) { /* dicoba lagi saat dipakai */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSI) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const lokal = url.origin === self.location.origin;

  // halaman: utamakan versi terbaru dari internet, cadangan dari simpanan
  if (req.mode === 'navigate' && lokal) {
    e.respondWith((async () => {
      const c = await caches.open(VERSI);
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 4000);
        const r = await fetch(req, { signal: ctl.signal });
        clearTimeout(t);
        if (r.ok) c.put('index.html', r.clone());
        return r;
      } catch (err) {
        return (await c.match('index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  // berkas aplikasi dan pustaka: pakai simpanan, perbarui di belakang
  if (lokal || HOST_PUSTAKA.includes(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(VERSI);
      const ada = await c.match(req, { ignoreVary: true });
      const baru = fetch(req).then((r) => {
        if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
        return r;
      }).catch(() => null);
      if (ada) { e.waitUntil(baru); return ada; }
      return (await baru) || Response.error();
    })());
  }
});
