const C="lf-v37";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim();const cs=await self.clients.matchAll({type:"window"});cs.forEach(c=>{try{c.navigate(c.url)}catch(e){}})})())});
// network-first for everything same-origin (fresh design/data), cache only as offline fallback
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin||new URL(r.url).pathname.startsWith("/api/"))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const k=res.clone();caches.open(C).then(c=>c.put(r,k))}return res}).catch(()=>caches.match(r).then(x=>x||caches.match("index.html"))))});

self.addEventListener("push",e=>e.waitUntil((async()=>{let m={title:"تنبيه سعر",body:"في تغيير في أسعار منتجاتك",url:"/#/fav"};try{const s=await self.registration.pushManager.getSubscription();const h=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s.endpoint))))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");const r=await fetch("/api/push/msg?k="+h);if(r.ok)m=await r.json()}catch(_){}await self.registration.showNotification(m.title,{body:m.body,icon:"icon.svg",dir:"rtl",lang:"ar",data:{url:m.url}})})()));
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow((e.notification.data&&e.notification.data.url)||"/"))});
