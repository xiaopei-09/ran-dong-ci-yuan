/* 燃动次元 · SWEAT HEROES —— 离线应用壳 Service Worker
 * 策略：
 *  - 只预缓存应用外壳与首屏轻量图（约 1 MB），不预缓存 159 条配音与原始高清 PNG
 *  - 页面导航 / JS：网络优先，离线时回退缓存
 *  - 轻量图（assets/opt、assets/icons、assets/chibi）：缓存优先，并按需写入缓存
 *  - 配音（assets/voice、*.wav）：完全不拦截，交给浏览器处理 Range 与流式播放
 */
const VERSION = 'sh-shell-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'game.js',
  'multi.js',
  'plan.js',
  'voice-manifest.js',
  'assets/opt/harune.webp',
  'assets/opt/av_harune.webp',
  'assets/opt/q_harune.webp',
  'assets/icons/favicon-32.png',
  'assets/icons/icon-192.png',
  'assets/icons/apple-touch-icon.png'
];
const abs = p => new URL(p, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(SHELL.map(p => cache.add(abs(p)).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k.indexOf('sh-shell-') === 0 && k !== VERSION).map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;

  /* 配音不做缓存拦截：保留 Range 支持，避免占满用户存储 */
  if (path.indexOf('/assets/voice/') >= 0 || /\.wav$/i.test(path)) return;

  /* 页面导航：网络优先，离线时回退到缓存的应用壳 */
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const cache = await caches.open(VERSION);
          cache.put(abs('index.html'), fresh.clone()).catch(() => null);
        }
        return fresh;
      } catch (e) {
        const cache = await caches.open(VERSION);
        return (await cache.match(abs('index.html'))) || (await cache.match(abs('./'))) || Response.error();
      }
    })());
    return;
  }

  /* 脚本与清单：网络优先，保证更新及时，离线可用缓存版本 */
  if (/\.(?:js|webmanifest)$/i.test(path)) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const cache = await caches.open(VERSION);
          cache.put(req, fresh.clone()).catch(() => null);
        }
        return fresh;
      } catch (e) {
        const cache = await caches.open(VERSION);
        return (await cache.match(req)) || Response.error();
      }
    })());
    return;
  }

  /* 轻量图：缓存优先，未命中再请求并写入缓存 */
  if (/\/assets\/(?:opt|icons|chibi)\//i.test(path) || /\/assets\/icons\//i.test(path)) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => null);
        return fresh;
      } catch (e) {
        return Response.error();
      }
    })());
  }
});
