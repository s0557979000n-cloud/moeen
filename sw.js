const C="moeen-shell-v3",FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
const EXEC="https://script.google.com/macros/s/AKfycbyigc1k4Y-cUDjlnpr2hzFZjDb_cUhodIMpTyunHC7tABEQdmZ_B0_8W5kq61YD8Elt/exec";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});

/* إشعارات الجوال: يصل تنبيه بلا محتوى، فيجلب العنوان القصير من معين ثم يعرضه */
async function hashEp(ep){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ep));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,32)}
async function pushMsg(){
  try{const s=await self.registration.pushManager.getSubscription();if(!s)return null;
    const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);
    const r=await fetch(EXEC+"?pn="+await hashEp(s.endpoint),{signal:ctl.signal,cache:"no-store"});clearTimeout(t);
    const d=await r.json();return d&&d.t?d:null}catch(e){return null}}
self.addEventListener("push",e=>{e.waitUntil(pushMsg().then(d=>{
  d=d||{t:"معين",b:"لديك تنبيه جديد في معين. اضغط للفتح.",u:"./",g:"moeen"};
  return self.registration.showNotification(String(d.t).slice(0,80),{body:String(d.b||"").slice(0,200),icon:"icon-192.png",badge:"icon-192.png",
    tag:String(d.g||"moeen"),renotify:true,dir:"rtl",lang:"ar",vibrate:[200,100,200],data:{u:String(d.u||"./")}})}))});
self.addEventListener("notificationclick",e=>{e.notification.close();
  let u;try{u=new URL((e.notification.data&&e.notification.data.u)||"./",self.registration.scope);if(u.origin!==location.origin)u=new URL("./",self.registration.scope)}catch(x){u=new URL("./",self.registration.scope)}
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){if(c.url.startsWith(self.registration.scope)&&"focus" in c){return c.navigate(u.href).then(w=>(w||c).focus()).catch(()=>c.focus())}}
    return self.clients.openWindow(u.href)}))});
