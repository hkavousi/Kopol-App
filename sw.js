const prefix='kopol-'+self.registration.scope+'-',version=prefix+'3'
const files=['./','./index.html','./app.js?v=3','./voice.js?v=3','./icon.png','./apple.png','./small.png','./app.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(fetch(e.request).then(r=>{if(!r.ok)throw Error();return r}).catch(async()=>{const c=await caches.open(version);return await c.match(e.request,{ignoreSearch:true})||await c.match('./index.html')}))
})

