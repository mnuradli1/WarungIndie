/* Only the explicit 01–16 distribution. Never cache user input or external requests. */
importScripts('./malam-files.js');
const base=self.registration.scope;
const prefix='malam-02:'+base+':';
const current=prefix+version;
const urls=new Set(files.map(name=>new URL(name,base).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(current);
   await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==current)await caches.delete(name);
   await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 if(url.pathname.endsWith('/'))url.pathname+='index.html';
 if(!urls.has(url.href))return;
 event.respondWith((async()=>{
   const cache=await caches.open(current);
   const response=await cache.match(url.href);
   if(!response)return fetch(req);
   const range=req.headers.get('Range');
   if(!range)return response;
   const match=/^bytes=(\d+)-(\d*)$/.exec(range);
   if(!match)return fetch(req);
   const blob=await response.blob();
   const first=Number(match[1]),last=Math.min(blob.size-1,match[2]?Number(match[2]):blob.size-1);
   if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   return new Response(blob.slice(first,last+1),{status:206,headers:{
     'Content-Type':blob.type,'Content-Length':String(last-first+1),
     'Content-Range':'bytes '+first+'-'+last+'/'+blob.size,'Accept-Ranges':'bytes'
   }});
 })());
});
