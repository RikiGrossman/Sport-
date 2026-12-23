/* ---------- cloud sync (Firebase: email + password) ---------- */
var cloud = { api: null, user: null, timer: null, busy: false, deleting: false };
var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
function cMsg(t){ $('cloudMsg').textContent = t || ''; }
function renderCloud(){
  var cfg = window.FIREBASE_CONFIG;
  $('cloudNone').hidden = !!cfg;
  $('cloudIn').hidden = !cfg || !!cloud.user;
  $('cGoogle').hidden = !googleReady();
  $('cloudOut').hidden = !cfg || !cloud.user;
  if(cloud.user) $('cUser').textContent = cloud.user.email;
  if(typeof GI !== 'undefined' && GI && typeof giRender === 'function'){ giRender(); giFlush(); }
}
function cloudInit(){
  if(cloud.api) return cloud.api;
  if(!window.FIREBASE_CONFIG) return Promise.reject(new Error('noconfig'));
  cloud.api = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')]).then(function(m){
    var app = m[0].initializeApp(window.FIREBASE_CONFIG);
    var a = { auth: m[1].getAuth(app), A: m[1], db: m[2].getFirestore(app), F: m[2] };
    a.A.onAuthStateChanged(a.auth, function(u){ cloud.user = u; renderCloud(); if(u) cloudPull(); });
    return a;
  }).catch(function(e){ cloud.api = null; throw e; });
  return cloud.api;
}
function mergeRemote(r){
  if(!r) return;
  var seen = {};
  data.log = (data.log || []).concat(r.log || []).filter(function(l){ var k = l.t + '|' + l.c; if(seen[k]) return false; seen[k] = 1; return true; })
    .sort(function(a,b){ return a.t - b.t; }).slice(-200);
  if((r.mt || 0) > (data.mt || 0)){ data.pref = r.pref || {}; data.have = r.have || {}; data.prep = r.prep || []; if(r.lvl) data.lvl = r.lvl; if(Array.isArray(r.focus)) data.focus = r.focus; if(r.gender) data.gender = r.gender; if(Array.isArray(r.noEq)) data.noEq = r.noEq; data.mt = r.mt; }
  if(r.start && r.start < data.start) data.start = r.start;
  store.set(data);
}
function cloudPull(){
  if(cloud.deleting) return Promise.resolve();
  cMsg('מסנכרנת...');
  return cloudInit().then(function(a){
    return a.F.getDoc(a.F.doc(a.db, 'users', cloud.user.uid)).then(function(snap){
      if(snap.exists()){ try { mergeRemote(JSON.parse(snap.data().json)); } catch(e){} }
      return cloudSend();
    });
  }).then(function(){ cMsg('הנתונים מסונכרנים.'); go(curView); }).catch(function(e){ cMsg('אין חיבור כרגע. הנתונים נשמרים בטלפון ויסונכרנו בהמשך.'); });
}
function cloudSend(){
  return cloudInit().then(function(a){
    if(!cloud.user || cloud.deleting) return;
    return a.F.setDoc(a.F.doc(a.db, 'users', cloud.user.uid), { json: JSON.stringify(data), wUpdated: Date.now() }, { merge: true });
  });
}
function cloudPush(){
  if(typeof cloud === 'undefined' || !cloud) return;
  if(!cloud.user || cloud.deleting) return;
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(function(){ cloudSend().catch(function(){}); }, 1500);
}
function authErr(e){
  var c = (e && e.code) || '';
  if(/invalid-credential|wrong-password|user-not-found/.test(c)) return 'מייל או סיסמה לא נכונים. שכחת את הסיסמה? לוחצים "שכחתי סיסמה". אם זו הפעם הראשונה, לוחצים "הרשמה".';
  if(/email-already/.test(c)) return 'המייל כבר רשום. לוחצים "כניסה".';
  if(/weak-password/.test(c)) return 'הסיסמה קצרה מדי (לפחות 6 תווים).';
  if(/invalid-email/.test(c)) return 'כתובת המייל לא תקינה.';
  if(/network/.test(c) || !c) return 'אין חיבור לאינטרנט.';
  return 'הפעולה נכשלה (' + c + ').';
}
/* Sign in with Google. In the app: Android's account picker gives an ID token (GoogleSignInPlugin), which Firebase accepts.
   On the website: Firebase's Google popup (the site's domain must be in Authentication, Settings, Authorized domains). */
function isApp(){ return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
function googleReady(){ return !!window.FIREBASE_CONFIG && (!isApp() || !!window.GOOGLE_WEB_CLIENT_ID); }
function cNeedTerms(){ if($('cTerms').checked) return false; cMsg('כדי להמשיך צריך לאשר את תנאי השימוש ומדיניות הפרטיות.'); return true; }
function cGoogleIn(){
  if(cNeedTerms()) return;
  cMsg('רגע...');
  cloudInit().then(function(a){
    if(!isApp()) return a.A.signInWithPopup(a.auth, new a.A.GoogleAuthProvider());
    var C = window.Capacitor;
    var P = C.registerPlugin ? C.registerPlugin('GoogleSignIn') : C.Plugins && C.Plugins.GoogleSignIn;
    if(!P) throw { code: 'plugin-missing' };
    return P.signIn({ webClientId: window.GOOGLE_WEB_CLIENT_ID }).then(function(r){
      return a.A.signInWithCredential(a.auth, a.A.GoogleAuthProvider.credential(r.idToken));
    });
  }).then(function(){ cMsg(''); }).catch(function(e){
    var t = String((e && (e.code || e.message)) || e || '');
    if(/cancel|popup-closed|cancelled-popup/.test(t)) return cMsg('');
    if(/no_account/.test(t)) return cMsg('לא נמצא חשבון Google בטלפון. מוסיפים חשבון בהגדרות הטלפון, או נכנסים עם מייל וסיסמה.');
    if(/popup-blocked/.test(t)) return cMsg('הדפדפן חסם את חלון Google. מאשרים חלונות קופצים לאתר ומנסים שוב.');
    if(/unauthorized-domain/.test(t)) return cMsg('הכתובת של האתר עדיין לא אושרה ב-Firebase (Authorized domains).');
    if(/network/.test(t)) return cMsg('אין חיבור לאינטרנט.');
    cMsg('הכניסה עם Google לא הצליחה. אפשר להיכנס עם מייל וסיסמה.');
  });
}
$('cGoogle').onclick = cGoogleIn;
function cAuth(kind){
  var em = $('cEmail').value.trim(), pw = $('cPass').value;
  cMsg('רגע...');
  cloudInit().then(function(a){
    return (kind === 'up' ? a.A.createUserWithEmailAndPassword : a.A.signInWithEmailAndPassword)(a.auth, em, pw);
  }).then(function(){ $('cPass').value = ''; cMsg(''); }).catch(function(e){ cMsg(authErr(e)); });
}
$('cloudIn').onsubmit = function(e){ e.preventDefault(); cAuth('in'); };
$('cUp').onclick = function(){ if(cNeedTerms()) return; cAuth('up'); };
// Forgot password: Firebase sends a reset link to the email typed in the field (Hebrew email, Firebase's own reset page)
$('cForgot').onclick = function(){
  var em = $('cEmail').value.trim();
  if(!em || !$('cEmail').checkValidity()){ cMsg('כותבים למעלה את המייל של החשבון, ואז לוחצים "שכחתי סיסמה".'); $('cEmail').focus(); return; }
  cMsg('שולחת...');
  cloudInit().then(function(a){
    a.auth.languageCode = 'he';
    return a.A.sendPasswordResetEmail(a.auth, em);
  }).then(function(){
    cMsg('אם המייל רשום, נשלח אליו קישור לבחירת סיסמה חדשה. כדאי לבדוק גם בספאם. אחרי שבוחרים סיסמה חדשה חוזרים לכאן ונכנסים איתה.');
  }).catch(function(e){
    var c = (e && e.code) || '';
    cMsg(/invalid-email|missing-email/.test(c) ? 'כתובת המייל לא תקינה.' : /too-many/.test(c) ? 'היו יותר מדי ניסיונות. מנסים שוב בעוד כמה דקות.' : authErr(e));
  });
};
$('cSync').onclick = function(){ cloudPull(); };
$('cOut').onclick = function(){ cloudInit().then(function(a){ return a.A.signOut(a.auth); }).then(function(){ cMsg('התנתקת. הנתונים נשארים בטלפון.'); }); };
/* מחיקת חשבון (Google Play דורש אותה מתוך האפליקציה). הסנכרון מושהה כל עוד החלון פתוח, כדי שלא ייכתב מחדש מה שנמחק. */
function cGoogleAgain(a){
  if(!isApp()) return a.A.reauthenticateWithPopup(a.auth.currentUser, new a.A.GoogleAuthProvider());
  var P = window.Capacitor.registerPlugin('GoogleSignIn');
  return P.signIn({ webClientId: window.GOOGLE_WEB_CLIENT_ID }).then(function(r){
    return a.A.reauthenticateWithCredential(a.auth.currentUser, a.A.GoogleAuthProvider.credential(r.idToken));
  });
}
$('cDel').onclick = function(){
  if(!cloud.user) return;
  cMsg('');
  cloudInit().then(function(a){
    cloud.deleting = true; clearTimeout(cloud.timer);
    AccountDelete.dialog({
      api: a, google: cGoogleAgain,
      close: function(){ cloud.deleting = false; },
      done: function(kind){
        giSaveQ([]);
        if(kind === 'account'){ cMsg('החשבון נמחק. הנתונים שבטלפון הזה נשארו.'); return; }
        /* מתנתקים, אחרת הסנכרון הבא היה מעלה שוב את מה שנמחק */
        a.A.signOut(a.auth).then(function(){ cMsg('נתוני האימונים בענן נמחקו והתנתקת. הנתונים שבטלפון נשארו. אם החשבון מחובר במכשיר נוסף, יש להתנתק גם שם.'); });
      }
    });
  }).catch(function(){ cMsg('אין חיבור לאינטרנט.'); });
};
if(window.FIREBASE_CONFIG){ cloudInit().catch(function(){}); }
