// 离线缓存：先用手机里存的版本秒开，后台再悄悄更新，下次打开就是新版。
const CACHE = '2048-zh-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './favicon.ico',
  './style/main.css', './style/fonts/clear-sans.css',
  './style/fonts/ClearSans-Light-webfont.woff', './style/fonts/ClearSans-Regular-webfont.woff', './style/fonts/ClearSans-Bold-webfont.woff',
  './meta/icon-180.png', './meta/icon-192.png', './meta/icon-512.png',
   './js/animframe_polyfill.js',   './js/application.js',   './js/bind_polyfill.js',   './js/classlist_polyfill.js',   './js/game_manager.js',   './js/grid.js',   './js/html_actuator.js',   './js/keyboard_input_manager.js',   './js/local_storage_manager.js',   './js/tile.js', 
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const net = fetch(req).then(async res => {
    if (res.ok && res.type === 'basic') { const c = await caches.open(CACHE); await c.put(key, res.clone()); }
    return res;
  }).catch(() => null);
  e.waitUntil(net);
  e.respondWith(caches.match(key, { ignoreSearch: true, cacheName: CACHE }).then(hit => hit || net.then(res =>
    res || new Response('现在离线，且还没有缓存过这个游戏。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))));
});
