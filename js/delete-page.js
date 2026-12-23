/* הדף delete-account.html: כניסה לחשבון ומחיקה, בלי האפליקציה */
(function(){
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var api = null;
  function $(id){ return document.getElementById(id); }
  function msg(t){ $('msg').textContent = t || ''; }
  function init(){
    if(api) return api;
    api = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')]).then(function(m){
      var app = m[0].initializeApp(window.FIREBASE_CONFIG);
      var a = { auth: m[1].getAuth(app), A: m[1], db: m[2].getFirestore(app), F: m[2] };
      a.auth.languageCode = 'he';
      a.A.onAuthStateChanged(a.auth, function(u){
        $('f').hidden = !!u; $('in').hidden = !u;
        if(u){ $('who').textContent = u.email; msg(''); }
      });
      return a;
    }).catch(function(e){ api = null; throw e; });
    return api;
  }
  function fail(e){
    var c = (e && e.code) || '';
    msg(/invalid-credential|wrong-password|user-not-found/.test(c) ? 'מייל או סיסמה לא נכונים.' :
      /popup-closed|cancelled-popup/.test(c) ? '' : /popup-blocked/.test(c) ? 'הדפדפן חסם את חלון Google.' : 'הפעולה לא הצליחה. בודקים את החיבור ומנסים שוב.');
  }
  $('f').onsubmit = function(e){
    e.preventDefault(); msg('רגע...');
    init().then(function(a){ return a.A.signInWithEmailAndPassword(a.auth, $('email').value.trim(), $('pass').value); })
      .then(function(){ $('pass').value = ''; }).catch(fail);
  };
  $('google').onclick = function(){
    msg('רגע...');
    init().then(function(a){ return a.A.signInWithPopup(a.auth, new a.A.GoogleAuthProvider()); }).catch(fail);
  };
  $('forgot').onclick = function(){
    var em = $('email').value.trim();
    if(!em){ msg('כותבים קודם את המייל.'); return; }
    init().then(function(a){ return a.A.sendPasswordResetEmail(a.auth, em); })
      .then(function(){ msg('אם המייל רשום, נשלח אליו קישור לבחירת סיסמה.'); }).catch(fail);
  };
  $('out').onclick = function(){ init().then(function(a){ return a.A.signOut(a.auth); }); };
  $('del').onclick = function(){
    init().then(function(a){
      AccountDelete.dialog({
        api: a,
        google: function(a){ return a.A.reauthenticateWithPopup(a.auth.currentUser, new a.A.GoogleAuthProvider()); },
        done: function(kind){
          if(kind === 'account'){ msg('החשבון נמחק. Your account was deleted.'); return; }
          a.A.signOut(a.auth).then(function(){ msg('נתוני האימונים נמחקו. Your workout data was deleted.'); });
        }
      });
    }).catch(fail);
  };
  init().catch(function(){ msg('אין חיבור לאינטרנט.'); });
})();
