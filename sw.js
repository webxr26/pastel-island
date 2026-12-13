/* 파스텔 아일랜드 서비스 워커 — 오프라인 실행과 업데이트 관리
   새 버전을 배포할 때는 아래 VERSION 값만 올려 주세요. (저장 데이터는 localStorage에 있어 지워지지 않아요) */
const VERSION = '0.7.0';
const CACHE = 'pastel-island-' + VERSION;
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/game.css',
  'css/ipad.css',
  'js/game.js',
  'js/pwa.js',
  'icons/apple-touch-icon.png',
  'icons/favicon-64.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'assets/bear.webp',
  'assets/bear_sprite.webp',
  'assets/bird.webp',
  'assets/bird_sprite.webp',
  'assets/cafe.webp',
  'assets/cat.webp',
  'assets/cat_sprite.webp',
  'assets/decor_arch.png',
  'assets/decor_bed.png',
  'assets/decor_bench.png',
  'assets/decor_flowers.png',
  'assets/decor_fountain.png',
  'assets/decor_lamp.png',
  'assets/decor_pine.png',
  'assets/decor_plant.png',
  'assets/decor_rug.png',
  'assets/decor_shelf.png',
  'assets/decor_sofa.png',
  'assets/decor_streetlamp.png',
  'assets/decor_swing.png',
  'assets/decor_table.png',
  'assets/decor_tree.png',
  'assets/decor_window.png',
  'assets/dog.webp',
  'assets/dog_sprite.webp',
  'assets/empty_room.svg',
  'assets/home.webp',
  'assets/human.webp',
  'assets/human_cloudpajama.webp',
  'assets/human_floralhat.webp',
  'assets/human_lavender.webp',
  'assets/human_skyblue.webp',
  'assets/human_strawberry.webp',
  'assets/look_cloudpajama.webp',
  'assets/look_floralhat.webp',
  'assets/look_lavender.webp',
  'assets/look_skyblue.webp',
  'assets/look_strawberry.webp',
  'assets/plaza.webp',
  'assets/rabbit.webp',
  'assets/rabbit_sprite.webp',
  'assets/room.webp',
  'assets/sky.webp',
  'assets/village.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(CORE.map(url => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('pastel-island-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 열기: 인터넷이 되면 최신 페이지, 안 되면 저장해 둔 페이지
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const net = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))
        ]);
        if (net && net.ok) return net;
        throw new Error('bad response');
      } catch (e) {
        return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 그림·스타일·스크립트: 저장본을 먼저 쓰고, 없으면 받아서 저장
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const net = await fetch(req);
      if (net && net.ok && net.type === 'basic') cache.put(req, net.clone());
      return net;
    } catch (e) {
      return Response.error();
    }
  })());
});
