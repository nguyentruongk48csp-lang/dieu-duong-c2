/* Lưu sẵn TỆP CHƯƠNG TRÌNH để mở nhanh trên điện thoại. KHÔNG lưu bất kỳ lệnh/dữ liệu nào của HIS (bệnh nhân). */
const CACHE = 'dd-c2-202701021651';
const LUU_LAU = [/^https:\/\/cdn\.jsdelivr\.net\/pyodide\//, /^https:\/\/files\.pythonhosted\.org\//];   // bộ chạy Python + gói đọc PDF

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'manifest.json', 'icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('dd-c2-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = r.url;
  if (r.method !== 'GET') return;
  if (LUU_LAU.some((x) => x.test(u))) {                 // tệp có phiên bản cố định: lấy từ bộ nhớ, không có mới tải
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const co = await c.match(r); if (co) return co;
      const m = await fetch(r); if (m.ok) c.put(r, m.clone()); return m;
    }));
    return;
  }
  if (new URL(u).origin === location.origin) {          // trang của mình: ưu tiên bản mới, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(r).then((m) => { if (m.ok) caches.open(CACHE).then((c) => c.put(r, m.clone())); return m; })
      .catch(() => caches.match(r).then((x) => x || caches.match('./'))));
  }
  // mọi lệnh tới HIS (pmbv.bachmai.gov.vn) đi thẳng, không lưu
});
