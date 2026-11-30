// кэш оболочки: страница берётся из сети (с запасом из кэша, когда сети нет); новая версия вступает в силу сразу
var C="dnevniki-30112026-0459";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"].map(function(u){return new Request(u,{cache:"reload"})}))}))});
self.addEventListener("message",function(e){if(e.data==="skip")self.skipWaiting();if(e.data==="v"&&e.source)e.source.postMessage({v:C})});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("dnevniki-")===0&&k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}).then(function(){return self.clients.matchAll()}).then(function(l){l.forEach(function(w){w.postMessage({v:C})})}))});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin||/\/rt-[0-9-]+\.bin$/.test(new URL(r.url).pathname))return;
  var cached=function(){return caches.open(C).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==="navigate"?c.match("index.html"):undefined)})})};
  if(r.mode==="navigate"){
    e.respondWith(new Promise(function(res){
      var done=false,fin=function(x){if(!done){done=true;res(x)}};
      var t=setTimeout(function(){cached().then(function(m){if(m)fin(m)})},4000);
      fetch(r.url,{cache:"no-store"}).then(function(x){if(!x.ok)throw 0;var y=x.clone();caches.open(C).then(function(c){c.put("index.html",y.clone());c.put("./",y)});clearTimeout(t);fin(x)})
        .catch(function(){clearTimeout(t);cached().then(function(m){fin(m||Response.error())})});
    }));
    return;
  }
  e.respondWith(cached().then(function(m){return m||fetch(r).then(function(x){if(x&&x.ok){var y=x.clone();caches.open(C).then(function(c){c.put(r,y)})}return x})}));
});
