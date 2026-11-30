// кэш оболочки: страница берётся из сети (с запасом из кэша, когда сети нет); новая версия вступает в силу сразу
var C="dnevniki-30112026-1734";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"].map(function(u){return new Request(u,{cache:"reload"})}))}))});
self.addEventListener("message",function(e){if(e.data==="skip")self.skipWaiting();if(e.data==="v"&&e.source)e.source.postMessage({v:C})});
// версии старше этой сами не перезагружаются: их экран входа (когда подключения ещё нет) перезагружает новый worker
function stamp(k){var m=/-(\d\d)(\d\d)(\d{4})-(\d{4})$/.exec(k);return m?m[3]+m[2]+m[1]+m[4]:""}
function connected(){return new Promise(function(res){try{var q=indexedDB.open("dnevniki-shell",1);q.onupgradeneeded=function(){q.result.createObjectStore("kv")};q.onerror=function(){res(true)};q.onsuccess=function(){try{var g=q.result.transaction("kv").objectStore("kv").get("conn");g.onsuccess=function(){res(!!g.result);q.result.close()};g.onerror=function(){res(true)}}catch(x){res(true)}}}catch(x){res(true)}})}
self.addEventListener("activate",function(e){var stuck=false;e.waitUntil(caches.keys().then(function(ks){var old=ks.filter(function(k){return k.indexOf("dnevniki-")===0&&k!==C});stuck=old.some(function(k){return stamp(k)<"202611300443"});return Promise.all(old.map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}).then(function(){return self.clients.matchAll({type:"window"})}).then(function(l){l.forEach(function(w){w.postMessage({v:C})});if(!stuck||!l.length)return;connected().then(function(c){if(!c)l.forEach(function(w){if(w.navigate)w.navigate(w.url).catch(function(){})})})}))});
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
