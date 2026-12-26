/* کارکرد آفلاین: همه فایل‌های برنامه هنگام نصب ذخیره می‌شوند.
   Fiber.html در هر بار باز شدن در پس‌زمینه به‌روز می‌شود (نسخه جدید در اجرای بعدی دیده می‌شود).
   با تغییر هر فایل دیگر، شماره CACHE را بالا ببرید. */
const PREFIX = 'fiber-users-';
const CACHE = PREFIX + 'v1';
const PAGE = new URL('Fiber.html', self.location).href;
const ASSETS = [
  PAGE,
  ...['manifest.webmanifest', 'vendor/xlsx.full.min.js', 'vendor/vazirmatn.woff2',
      'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']
    .map(p => new URL(p, self.location).href),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function refreshPage(){
  const res = await fetch(PAGE, {cache: 'no-cache'});
  if (res.ok && !res.redirected) await (await caches.open(CACHE)).put(PAGE, res);
}

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !ASSETS.includes(url)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(hit => hit || fetch(e.request)));
  if (url === PAGE) e.waitUntil(refreshPage().catch(() => {}));
});
