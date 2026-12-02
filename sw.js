/* 飯店單據：離線快取
   - 程式本身：有網路時一律抓最新版（並存一份），沒網路才用存好的那份 → 自動更新照舊
   - 字型：第一次抓到後存起來，離線也能用
   - 不經手任何客人資料（資料都在瀏覽器本機，從不上傳） */
const CACHE='hotel-docs-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    const net=fetch(new Request(u.origin+u.pathname.replace(/index\.html$/,''),{cache:'no-cache',credentials:'same-origin'}))
      .then(res=>{if(!res.ok)throw new Error(res.status);const c=res.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return res});
    e.respondWith(net.catch(()=>caches.match('./index.html',{ignoreSearch:true}).then(m=>m||caches.match('./',{ignoreSearch:true}))));return}
  if(u.origin===location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>m);return m||f})));return}
});
