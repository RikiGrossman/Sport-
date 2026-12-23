/* מחיקת חשבון ונתונים. משמש גם את האפליקציה וגם את הדף delete-account.html.
   אותו פרויקט Firebase (ואותו מסמך users/<uid>) משמש גם את אפליקציית היעדים "היום שלי":
     של אימון קצר: json, wUpdated, ורשומות inbox שמזהה שלהן w<מספר>.
     של "היום שלי": tasks, goals, updated.
   לכן לא מוחקים את המסמך או את החשבון בלי לבדוק מה יש בו ולשאול.
   a = { auth, A: firebase-auth, db, F: firebase-firestore } */
var AccountDelete = (function(){
  var WORKOUT_INBOX = /^w\d+$/;
  function ref(a){ return a.F.doc(a.db, 'users', a.auth.currentUser.uid); }
  /* תמיד מהשרת: החלטה על מחיקה לא נשענת על מטמון */
  function read(a){ return a.F.getDocFromServer(ref(a)).then(function(s){ return s.exists() ? s.data() : null; }); }
  function count(json, pick){
    try { var v = pick(JSON.parse(json)); return Array.isArray(v) ? v.length : 0; } catch(e){ return 0; }
  }
  function goalsInfo(d){
    var has = !!d && (d.tasks !== undefined || d.goals !== undefined);
    return {
      has: has,
      tasks: has ? count(d.tasks, function(x){ return x; }) : 0,
      goals: has ? count(d.goals, function(x){ return (x.goals || []).filter(function(g){ return !g.example; }); }) : 0
    };
  }
  /* רק הנתונים של אימון קצר. החשבון והנתונים של "היום שלי" נשארים. */
  function workoutOnly(a){
    return read(a).then(function(d){
      if(!d) return;
      var up = { json: a.F.deleteField(), wUpdated: a.F.deleteField() };
      Object.keys(d.inbox || {}).forEach(function(k){ if(WORKOUT_INBOX.test(k)) up['inbox.' + k] = a.F.deleteField(); });
      return a.F.updateDoc(ref(a), up);
    });
  }
  function everything(a){
    var u = a.auth.currentUser;
    return a.F.deleteDoc(ref(a)).then(function(){ return a.A.deleteUser(u); });
  }

  function errText(e){
    var c = String((e && (e.code || e.message)) || e || '');
    if(/invalid-credential|wrong-password/.test(c)) return 'הסיסמה לא נכונה.';
    if(/user-mismatch/.test(c)) return 'נבחר חשבון אחר. צריך לבחור את אותו חשבון Google.';
    if(/cancel|popup-closed/.test(c)) return 'האישור בוטל.';
    if(/popup-blocked/.test(c)) return 'הדפדפן חסם את חלון Google. מאשרים חלונות קופצים ומנסים שוב.';
    if(/too-many/.test(c)) return 'היו יותר מדי ניסיונות. מנסים שוב בעוד כמה דקות.';
    if(/network|unavailable|offline/.test(c)) return 'אין חיבור לאינטרנט. לא נמחק כלום.';
    return 'הפעולה נכשלה (' + c.slice(0, 60) + ').';
  }

  /* חלון המחיקה. o.api = a; o.google = פונקציה שמאמתת מחדש מול Google; o.done('data' | 'account'); o.close() */
  function dialog(o){
    var a = o.api, user = a.auth.currentUser;
    var el = document.createElement('div');
    el.className = 'modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'מחיקת חשבון');
    el.innerHTML = '<div class="modal-in"><h2>מחיקת חשבון ונתונים</h2><p class="hint" dir="ltr" data-el="email"></p><div data-el="body"></div>' +
      '<p class="note" data-el="msg" aria-live="polite"></p><button class="ghost" type="button" data-el="cancel">ביטול</button></div>';
    function q(n){ return el.querySelector('[data-el="' + n + '"]'); }
    function msg(t){ q('msg').textContent = t || ''; }
    var busy = false;
    function lock(on){ busy = on; Array.prototype.forEach.call(el.querySelectorAll('button,input'), function(b){ b.disabled = on; }); }
    function close(){ el.remove(); if(o.close) o.close(); }
    q('email').textContent = user.email || '';
    q('cancel').onclick = function(){ if(!busy) close(); };

    function verified(){
      msg('בודקים מה שמור בחשבון...');
      return read(a).then(function(d){ lock(false); msg(''); choose(goalsInfo(d)); });
    }
    function run(p, kind){
      lock(true); msg('מוחקים...');
      p().then(function(){ lock(false); close(); o.done(kind); })
        .catch(function(e){ lock(false); msg(errText(e) + ' אפשר לנסות שוב.'); });
    }
    function choose(g){
      var b = q('body');
      if(!g.has){
        b.innerHTML = '<p>יימחקו לצמיתות: החשבון (כתובת האימייל ופרטי הכניסה) ונתוני האימונים, התכניות וההגדרות ששמורים בענן.</p>' +
          '<p class="hint">לא נמצאו בחשבון נתונים של אפליקציית היעדים "היום שלי".</p>' +
          '<button class="go danger" type="button" data-el="all">למחוק את החשבון לצמיתות</button>';
        q('all').onclick = function(){ run(function(){ return everything(a); }, 'account'); };
        return;
      }
      b.innerHTML = '<p><b>שימו לב:</b> זה אותו חשבון של אפליקציית היעדים "היום שלי", ושמורים בו גם נתונים שלה (משימות: ' + g.tasks + ', יעדים: ' + g.goals + '). יש לבחור מה למחוק:</p>' +
        '<div class="choice"><b>רק את נתוני האימונים</b><p class="hint">נתוני אימון קצר בענן יימחקו. החשבון וכל מה ששייך ל"היום שלי" נשארים.</p>' +
        '<button class="go" type="button" data-el="data">למחוק רק את נתוני האימונים</button></div>' +
        '<div class="choice"><b>את החשבון כולו</b><p class="hint">יימחקו החשבון, נתוני האימונים, <b>וגם כל המשימות והיעדים של "היום שלי"</b>. לא יהיה אפשר להתחבר אליו באף אחת מהאפליקציות, ואי אפשר לשחזר.</p>' +
        '<label class="consent"><input type="checkbox" data-el="sure"><span>אני מבינה שגם הנתונים של "היום שלי" יימחקו</span></label>' +
        '<button class="go danger" type="button" data-el="all">למחוק את החשבון כולו לצמיתות</button></div>';
      q('data').onclick = function(){ run(function(){ return workoutOnly(a); }, 'data'); };
      q('all').onclick = function(){
        if(!q('sure').checked){ msg('כדי למחוק את החשבון כולו צריך לסמן את התיבה.'); return; }
        run(function(){ return everything(a); }, 'account');
      };
    }

    /* קודם אימות מחדש: Firebase דורש כניסה טרייה למחיקת חשבון, ואסור שהנתונים יימחקו והחשבון יישאר */
    var providers = (user.providerData || []).map(function(p){ return p.providerId; });
    var body = q('body');
    body.innerHTML = '<p>כדי להמשיך מאמתים שזה החשבון שלך.</p>' +
      (providers.indexOf('password') > -1 ? '<label class="field">סיסמה<input type="password" autocomplete="current-password" data-el="pw"></label><button class="go" type="button" data-el="okpw">המשך</button>' : '') +
      (providers.indexOf('google.com') > -1 ? '<button class="ghost" type="button" data-el="okg">אישור עם Google</button>' : '');
    function auth(p){
      lock(true); msg('מאמתים...');
      p().then(verified).catch(function(e){ lock(false); msg(errText(e)); });
    }
    if(q('okpw')) q('okpw').onclick = function(){
      var pw = q('pw').value;
      if(!pw){ msg('יש להקליד את הסיסמה.'); return; }
      auth(function(){ return a.A.reauthenticateWithCredential(user, a.A.EmailAuthProvider.credential(user.email, pw)); });
    };
    if(q('okg')) q('okg').onclick = function(){ auth(function(){ return o.google(a); }); };
    document.body.appendChild(el);
  }

  return { dialog: dialog, goalsInfo: goalsInfo, workoutOnly: workoutOnly, everything: everything };
})();
