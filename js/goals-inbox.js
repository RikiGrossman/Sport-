/* ---------- goals app ("היום שלי") inbox: adds a task after each workout ---------- */
var GI = { code: 'goalsInboxCode', q: 'goalsInboxQueue', busy: false };
function giGet(k){ try { return localStorage.getItem(k) || ''; } catch(e){ return ''; } }
function giPut(k, v){ try { if(v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch(e){} }
function giQueue(){ try { return JSON.parse(giGet(GI.q) || '[]'); } catch(e){ return []; } }
function giSaveQ(q){ giPut(GI.q, q.length ? JSON.stringify(q.slice(-30)) : ''); }
function giOk(c){ return /^[A-Za-z0-9_-]{24,100}$/.test(c); }
function two(n){ return (n < 10 ? '0' : '') + n; }
function giDay(t){ var d = new Date(t); return d.getFullYear() + '-' + two(d.getMonth()+1) + '-' + two(d.getDate()); }
function giMsg(t){ $('giMsg').textContent = t || ''; }
function giRender(){
  var c = giGet(GI.code);
  $('giCode').value = c;
  $('giOff').hidden = !c;
  var n = giQueue().length;
  if(!c && cloud.user) giMsg('מחובר דרך החשבון. האימון הבא יירשם אוטומטית.');
  else if(!c) giMsg('לא מחובר. מתחברים לחשבון (סנכרון לענן) והאימונים יירשמו אוטומטית.');
  else if(!$('giMsg').textContent) giMsg(n ? 'ממתינים לשליחה: ' + n + '.' : 'מחובר. האימון הבא יירשם אוטומטית.');
}
function giAdd(t, circuit, mins, ex, completed){
  if(!cloud.user && !giOk(giGet(GI.code))) return;
  var cn = CIRCUITS[circuit] ? CIRCUITS[circuit].name : '';
  var q = giQueue();
  q.push({
    id: 'w' + t,
    text: 'עשיתי אימון' + (cn ? ' ' + cn : '') + ' · ' + mins + ' דקות ✓',
    date: giDay(t),
    note: 'נרשם מאפליקציית האימונים: ' + ex + ' תרגילים' + (completed ? '' : ', הופסק לפני הסוף') + '.',
    created: t
  });
  giSaveQ(q);
  giFlush();
}
function giFlush(){
  var code = giGet(GI.code), cfg = window.FIREBASE_CONFIG;
  if(GI.busy || cloud.deleting || !cfg || !giQueue().length) return;
  if(cloud.user){
    // Signed in (same Firebase account as the goals app): write straight into the account, no code or rules needed
    GI.busy = true;
    cloudInit().then(function(a){
      var q = giQueue(), box = {};
      q.forEach(function(it){ box[it.id] = { text: it.text, date: it.date, note: it.note, created: it.created }; });
      return a.F.setDoc(a.F.doc(a.db, 'users', cloud.user.uid), { inbox: box }, { merge: true }).then(function(){
        giSaveQ(giQueue().filter(function(x){ return !box[x.id]; }));
        giMsg('האימון נשלח לאפליקציית היעדים ✓');
      });
    }).catch(function(){ giMsg('אין חיבור כרגע. האימון יישלח כשיהיה אינטרנט.'); }).then(function(){ GI.busy = false; });
    return;
  }
  if(!giOk(code)) return;
  GI.busy = true;
  var base = 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents/inbox/' + code + '/items';
  (function next(){
    var q = giQueue();
    if(!q.length){ GI.busy = false; giMsg('האימון נשלח לאפליקציית היעדים ✓'); return; }
    var it = q[0];
    var body = { fields: { text: { stringValue: it.text }, date: { stringValue: it.date }, note: { stringValue: it.note }, created: { integerValue: String(it.created) } } };
    fetch(base + '?documentId=' + encodeURIComponent(it.id) + '&key=' + cfg.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function(r){
        if(r.ok || r.status === 409){ giSaveQ(giQueue().filter(function(x){ return x.id !== it.id; })); next(); return; }
        GI.busy = false;
        giMsg(r.status === 403 ? 'אין הרשאה. צריך להדביק את החוקים ב־Firestore (מאפליקציית היעדים, שלב 1). האימון ממתין ויישלח אחר כך.' : 'השליחה לא הצליחה (' + r.status + '). ננסה שוב אחר כך.');
      })
      .catch(function(){ GI.busy = false; giMsg('אין חיבור כרגע. האימון יישלח כשיהיה אינטרנט.'); });
  })();
}
$('giSave').onclick = function(){
  var c = $('giCode').value.replace(/\s+/g, '');
  if(!giOk(c)){ giMsg('הקוד לא נראה תקין. מעתיקים אותו מאפליקציית היעדים בלחיצה על "העתקת הקוד".'); return; }
  giPut(GI.code, c); giMsg(''); giRender(); giFlush();
};
$('giOff').onclick = function(){ giPut(GI.code, ''); giSaveQ([]); giMsg(''); giRender(); };
window.addEventListener('online', giFlush);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) giFlush(); });
giRender();
setTimeout(giFlush, 3000);
