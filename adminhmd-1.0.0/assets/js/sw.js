
const CACHE_NAME = 'tabunganku-v3';
const urlsToCache = [
  '/',
  '/index.html',
  '/transactions.html',
  '/wishlist.html',
  '/profile.html',
  '/notes.html',
  '/settings.html',
  '/adminhmd-1.0.0/assets/css/bootstrap.min.css',
  '/adminhmd-1.0.0/assets/css/style.css',
  '/adminhmd-1.0.0/assets/css/server.css',
  '/adminhmd-1.0.0/assets/vendors/bootstrap-icons/bootstrap-icons.css',
  '/adminhmd-1.0.0/assets/js/bootstrap.bundle.min.js',
  '/adminhmd-1.0.0/assets/js/main.js',
  '/adminhmd-1.0.0/assets/js/db.js',
  '/adminhmd-1.0.0/assets/js/ui.js',
  '/adminhmd-1.0.0/assets/js/view.js',
  '/adminhmd-1.0.0/assets/js/app.js',
  '/adminhmd-1.0.0/assets/js/load.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});