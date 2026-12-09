const CACHE="nutdo-v2";
const FILES=["./","index.html","manifest.json","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
const save=(req,r)=>{if(r&&(r.ok||r.type==="opaque")){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r};
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  // Trang chính: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu
  if(req.mode==="navigate"){
    e.respondWith(fetch(req,{cache:"no-store"}).then(r=>save(req,r)).catch(()=>caches.match(req).then(h=>h||caches.match("index.html"))));
    return;
  }
  // Còn lại (icon, font): dùng bản đã lưu, cập nhật ngầm
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>save(req,r)).catch(()=>hit);
    return hit||net;
  }));
});
