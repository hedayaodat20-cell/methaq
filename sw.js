const CACHE='methaq-v2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // لا تخزّن طلبات خادم التذكير (workers.dev) في الكاش
  const u=new URL(e.request.url);
  if(u.hostname.endsWith('.workers.dev')||u.pathname.endsWith('/vapid-public-key'))return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request)));
});

// 🔔 إشعار التذكير اليومي
self.addEventListener('push',e=>{
  let data={};
  try{data=e.data?e.data.json():{};}catch(_){data={body:e.data?e.data.text():''};}
  const title=data.title||'ميثاق الحفظ';
  const scope=self.registration.scope;
  e.waitUntil(self.registration.showNotification(title,{
    body:data.body||'حان وقت وردك اليوم 🤍 خطوة صغيرة كل يوم',
    icon:new URL('icon-192.png',scope).href,
    badge:new URL('icon-192.png',scope).href,
    dir:'rtl',
    lang:'ar',
    tag:'methaq-daily',
    data:{url:new URL(data.url||'./',scope).href}
  }));
});

// فتح التطبيق أو التركيز عليه عند الضغط على الإشعار
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const target=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){
      if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus();
    }
    return clients.openWindow?clients.openWindow(target):undefined;
  }));
});
