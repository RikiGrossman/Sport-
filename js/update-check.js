/* בדיקת עדכון: רק באפליקציית האנדרואיד. מספר הבנייה מוזרק בזמן הבנייה. */
(function(){
  var BUILD = '__BUILD__';
  if (!window.Capacitor || !/^\d+$/.test(BUILD)) return;
  var shown = false, last = 0;
  function check(){
    if (shown || Date.now() - last < 60000) return;
    last = Date.now();
    fetch('https://api.github.com/repos/RikiGrossman/Sport-/releases/tags/latest', { cache: 'no-store' })
    .then(function(r){ return r.json(); })
    .then(function(rel){
      var m = /build:(\d+)/.exec(rel.body || ''), a = (rel.assets || [])[0];
      if (shown || !m || !a || +m[1] <= +BUILD) return;
      shown = true;
      var d = document.createElement('div');
      d.setAttribute('dir','rtl');
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:24px';
      d.innerHTML = '<div style="background:var(--surface,#fff);color:var(--ink,#12302e);border-radius:20px;padding:24px;max-width:360px;width:100%;text-align:center;font-family:var(--font-body,sans-serif)">'
        + '<div style="font-size:22px;font-weight:700;margin-bottom:8px">יש גרסה חדשה</div>'
        + '<div style="color:var(--muted,#5b7270);margin-bottom:20px">להורדה והתקנה של העדכון לחצו על הכפתור.</div>'
        + '<button id="upd-go" style="display:block;width:100%;border:0;background:var(--primary,#0f766e);color:var(--primary-ink,#fff);border-radius:14px;padding:14px;font-size:18px;font-weight:700">עדכון עכשיו</button>'
        + '<div id="upd-msg" style="margin-top:10px;color:var(--muted,#5b7270);font-size:15px;min-height:20px"></div>'
        + '<button id="upd-no" style="margin-top:10px;background:none;border:0;color:var(--muted,#5b7270);font-size:16px;padding:10px">אחר כך</button></div>';
      document.body.appendChild(d);
      d.querySelector('#upd-no').onclick = function(){ d.remove(); };
      var msg = d.querySelector('#upd-msg'), go = d.querySelector('#upd-go');
      var url = a.browser_download_url;
      function manual(t){ msg.innerHTML = (t ? t + ' ' : '') + '<a href="' + url + '" target="_blank" style="color:var(--link,#5aa9ff);font-weight:700">הורדה ידנית של העדכון</a>'; }
      function reset(){ go.disabled = false; go.style.opacity = 1; }
      go.onclick = function(){
        go.disabled = true; go.style.opacity = .6; msg.textContent = 'מתחיל...';
        var slow = setTimeout(function(){ reset(); manual('לוקח יותר מדי זמן.'); }, 12000);
        try {
          var C = window.Capacitor;
          var P = (C && C.registerPlugin) ? C.registerPlugin('ApkInstaller') : (C && C.Plugins && C.Plugins.ApkInstaller);
          if(!P) throw new Error('Capacitor runtime missing');
          try { P.addListener('progress', function(e){ clearTimeout(slow); msg.textContent = 'מוריד... ' + e.percent + '%'; }); } catch(e1){}
          P.install({ url: url }).then(function(){
            clearTimeout(slow); reset(); msg.textContent = 'אשרו את ההתקנה במסך שנפתח.';
          }).catch(function(err){
            clearTimeout(slow); reset();
            var t = String((err && (err.message || err)) || '');
            if (/need_permission/.test(t)) msg.textContent = 'אפשרו "התקנת אפליקציות" לאפליקציה, חזרו ולחצו שוב.';
            else manual('העדכון האוטומטי נכשל (' + t.slice(0, 60) + ').');
          });
        } catch(e2){ clearTimeout(slow); reset(); manual('העדכון האוטומטי נכשל (' + String(e2 && e2.message || e2).slice(0, 60) + ').'); }
      };
    }).catch(function(){});
  }
  check();
  /* גם כשחוזרים לאפליקציה שהייתה פתוחה ברקע, לא רק בפתיחה מחדש */
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) check(); });
})();
