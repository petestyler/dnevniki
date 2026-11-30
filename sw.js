// кэш оболочки: страница открывается мгновенно и без сети; новая версия скачивается целиком и ждёт нажатия «Обновить»
var C="dnevniki-30112026-0432";
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"].map(function(u){return new Request(u,{cache:"reload"})}))}))});
self.addEventListener("message",function(e){if(e.data==="skip")self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("dnevniki-")===0&&k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin||/\/rt-[0-9-]+\.bin$/.test(new URL(r.url).pathname))return;
  e.respondWith(caches.open(C).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(m){
    return m||fetch(r).then(function(x){if(x&&x.ok)c.put(r,x.clone());return x});
  })}));
});
