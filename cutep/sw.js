/* CU-TEP Vocab Drill — เก็บทุกอย่างไว้ในเครื่องเพื่อให้เล่นได้ตอนออฟไลน์
   แก้เกมแล้วอย่าลืมเปลี่ยนเลขเวอร์ชันบรรทัดล่างนี้ เพื่อให้ iPad โหลดของใหม่ */
const CACHE = 'cutep-v1';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  /* หน้าเว็บหลัก: ลองเอาของใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้ของที่เก็บไว้ */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return r;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  /* ไฟล์อื่น (ไอคอน ฟอนต์ Google): ใช้ของที่เก็บไว้ก่อน แล้วเก็บของใหม่เพิ่มเรื่อยๆ */
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(r => {
        if (r && (r.ok || r.type === 'opaque')) {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return r;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
