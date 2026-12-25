/* Retailer Connect — service worker
   Cache-first for the shell, but every launch checks version.json and
   silently installs a new build when one is published. */
const VERSION = '3.6.1';
const CACHE   = 'rc-' + VERSION;
const SHELL   = [
  './', './index.html', './manifest.webmanifest',
  './stock.json', './sales.json', './styles.json',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // never cache the stock API or version check
  if (url.pathname.endsWith('/version.json') || url.hostname.includes('script.google')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // the page and the worker: network first, so a new build lands immediately
  if (url.origin === location.origin &&
      (e.request.mode === 'navigate' || url.pathname.endsWith('/') ||
       url.pathname.endsWith('index.html') || url.pathname.endsWith('sw.js'))) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  // everything else same-origin: cache first, refresh in background
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => {
          if (res && res.status === 200) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
