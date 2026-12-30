const CACHE = 'lera-nails-v1';
const CORE = [
  './', './manifest.webmanifest', './icon.png',
  'https://cdn.tailwindcss.com/3.4.16',
  'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
  'https://unpkg.com/htm@3.1.1/dist/htm.umd.js',
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js',
  'https://fonts.googleapis.com/css2?family=Montserrat+Alternates:wght@600;700&display=swap'
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u =>
    (u.startsWith('http') ? fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)) : c.add(u)).catch(() => {})
  ))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith('http')) return;
  const save = res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? './' : r, copy)));
    }
    return res;
  };
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(save).catch(() => caches.match('./')));
  else e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(save)));
}); 
