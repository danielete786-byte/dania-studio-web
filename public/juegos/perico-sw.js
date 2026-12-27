/* Perico: Selva Veloz, para jugar sin conexión. Pide siempre la versión nueva y, si no hay red o tarda, abre la guardada. */
const CACHE = 'perico-1';
const ARCHIVOS = ['perico-selva-veloz.html', 'perico.webmanifest', 'perico-icono-192.png', 'perico-icono-512.png', 'perico-icono-recortable-512.png'];

addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => skipWaiting())));

addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('perico-') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())
));

addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  let n = u.pathname.slice(u.pathname.lastIndexOf('/') + 1);
  if (n === 'perico-selva-veloz') n += '.html';
  if (!ARCHIVOS.includes(n)) return;
  let guardar;
  const red = fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); guardar = caches.open(CACHE).then(c => c.put(n, copia)); }
    return r;
  });
  e.waitUntil(red.then(() => guardar).catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(n)).then(hay => {
    if (!hay) return red;
    return Promise.race([red.then(r => (r.ok ? r : hay), () => hay), new Promise(s => setTimeout(s, 4000, hay))]);
  }));
});
