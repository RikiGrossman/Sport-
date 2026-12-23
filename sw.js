const C='sport-v5',A=['./','index.html','css/app.css','js/data-exercises.js','js/figures.js','js/levels.js','js/data-food.js','js/state.js','js/choices.js','js/home.js','js/food.js','js/native-timer.js','js/run.js','js/account-delete.js','js/cloud.js','js/goals-inbox.js','js/settings.js','js/reminder.js','js/main.js','js/play-update.js','js/update-check.js','firebase-config.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request)));});
