/* תזכורת אימון: התראה שבועית בימים ובשעה שנבחרו. רק באפליקציה (בדפדפן אי אפשר לתזמן התראה כשהדף סגור).
   ההגדרה נשמרת במכשיר בלבד (לא בענן), כי ההתראות מתוזמנות בכל טלפון בנפרד. */
var REM_KEY = 'workoutReminder';
var REM_IDS = [101,102,103,104,105,106,107]; /* מזהה לכל יום בשבוע */
var remPlugin = null;
function remApi(){
  var C = window.Capacitor;
  if(remPlugin) return remPlugin;
  if(!C || !C.isPluginAvailable || !C.isPluginAvailable('LocalNotifications')) return null;
  return (remPlugin = { p: C.registerPlugin('LocalNotifications') }); /* עטוף, כדי ש-Promise לא יקרא ל-then של התוסף */
}
function remGet(){
  var r = null; try { r = JSON.parse(localStorage.getItem(REM_KEY)); } catch(e){}
  return { on: !!(r && r.on), days: r && Array.isArray(r.days) ? r.days : [0,2,4], time: r && /^\d\d:\d\d$/.test(r.time) ? r.time : '18:30' };
}
function remPut(r){ try { localStorage.setItem(REM_KEY, JSON.stringify(r)); } catch(e){} }
function remList(r){
  var h = +r.time.slice(0,2), m = +r.time.slice(3);
  return r.days.map(function(d){
    return { id: REM_IDS[d], title: 'זמן לאימון קצר', body: 'גם כמה דקות נחשבות.',
      isExactNotification: false, /* לא מבקשים הרשאת "התראות מדויקות" */
      schedule: { on: { weekday: d + 1, hour: h, minute: m }, allowWhileIdle: true } };
  });
}
function remMsg(t){ $('remMsg').textContent = t || ''; }
/* מבטל את הקודמות ומתזמן מחדש לפי ההגדרה */
function remApply(r){
  var api = remApi(); if(!api) return Promise.resolve();
  var P = api.p;
  return P.cancel({ notifications: REM_IDS.map(function(id){ return { id: id }; }) }).then(function(){
    if(!r.on || !r.days.length) return 'off';
    return P.checkPermissions().then(function(s){ return s.display === 'granted' ? s : P.requestPermissions(); }).then(function(s){
      if(s.display !== 'granted') return 'denied';
      return P.schedule({ notifications: remList(r) }).then(function(){ return 'on'; });
    });
  });
}
function remSave(r){
  remPut(r); renderReminder();
  remApply(r).then(function(res){
    if(res === 'denied'){ r.on = false; remPut(r); renderReminder(); remMsg('ההתראות של האפליקציה חסומות. מאשרים אותן בהגדרות הטלפון ← אפליקציות ← אימון קצר ← התראות.'); return; }
    remMsg(res === 'on' ? 'התזכורת נשמרה. ייתכן איחור של כמה דקות, לפי חיסכון הסוללה.' : (r.on ? 'יש לבחור לפחות יום אחד.' : 'התזכורת כבויה.'));
  }).catch(function(){ remMsg('לא הצלחנו לתזמן את התזכורת. נסו שוב.'); });
}
function renderReminder(){
  if(!remApi()) return;
  var r = remGet();
  $('remSection').hidden = false;
  $('remOn').textContent = r.on ? 'התזכורת פועלת ✓' : 'הפעלת תזכורת';
  $('remOn').setAttribute('aria-pressed', String(r.on));
  $('remOpts').hidden = !r.on;
  $('remTime').value = r.time;
  var box = $('remDays'); box.innerHTML = '';
  DAYN.forEach(function(n, d){
    var on = r.days.indexOf(d) > -1, b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = n; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', 'יום ' + n);
    b.onclick = function(){ var c = remGet(); if(on) c.days = c.days.filter(function(x){ return x !== d; }); else c.days.push(d); remSave(c); };
    box.appendChild(b);
  });
}
$('remOn').onclick = function(){ var r = remGet(); r.on = !r.on; remSave(r); };
$('remTime').onchange = function(){ var r = remGet(); if(/^\d\d:\d\d$/.test(this.value)){ r.time = this.value; remSave(r); } };
