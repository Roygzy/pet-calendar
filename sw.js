const name27="petcalendar-community-2027-230",assets=["almanac.js","local.js","source-bundle.js","community.js","chinese.js","reading.js","reading-core.js","english.js","studio.js","locale.js","app.webmanifest", "art/m1.js", "art/m10.js", "art/m11.js", "art/m12.js", "art/m2.js", "art/m3.js", "art/m4.js", "art/m5.js", "art/m6.js", "art/m7.js", "art/m8.js", "art/m9.js", "art/poses.js", "days.js", "icons.js", "index.html", "journal.js", "media/audio.js", "media/flick.svg", "media/icon180.png", "media/icon192.png", "media/icon512.png", "media/palm.svg", "media/release.svg", "media/scratch.svg", "phone.css", "phone.js", "poetry-license.txt"]
// Project Pages is mounted at /pet-calendar/. Resolve every key under this worker's scope.
const scopeURL=new URL(self.registration.scope)
const browserCache=name27+'-'+encodeURIComponent(scopeURL.pathname)
const fileURL=key=>new URL(key,scopeURL).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(browserCache)
 for(let i=0;i<assets.length;i+=3)await Promise.all(assets.slice(i,i+3).map(async path=>{
  const r=await fetch(fileURL(path==='index.html'?'./':path),{credentials:'same-origin',cache:'no-cache'})
  if(!r.ok||r.redirected||path.endsWith('.js')&&/html/.test(r.headers.get('content-type')))throw Error('cache')
  await c.put(fileURL(path),r)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('petcalendar-community-2027-')&&key.endsWith('-'+encodeURIComponent(scopeURL.pathname))&&key!==browserCache)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return
 if(!u.pathname.startsWith(scopeURL.pathname))return
 const key=u.pathname.slice(scopeURL.pathname.length)||'index.html'
 if(!assets.includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(browserCache)
  const hit=await c.match(fileURL(key))
  return hit||fetch(e.request)
 })())
})
