/* צליל ורטט של הטיימר באפליקציה: שירות אנדרואיד (WorkoutTimer) מקבל את כל לוח הזמנים מראש,
   ולכן ממשיך גם כשהמסך כבוי. בדפדפן אין תוסף, וצליל ורטט נעשים ב-run.js. */
var ntPlugin = null, ntFailed = false;
function ntApi(){
  var C = window.Capacitor;
  if(ntPlugin) return ntPlugin;
  if(!C || !C.isPluginAvailable || !C.isPluginAvailable('WorkoutTimer')) return null;
  return (ntPlugin = { p: C.registerPlugin('WorkoutTimer') });
}
function ntActive(){ return !!ntApi() && !ntFailed; }
/* האותות מעכשיו ועד סוף האימון: שלוש שניות אחרונות בכל שלב, ובמעבר לשלב הבא או לסיום */
function ntCues(r, now){
  var cues = [], end = r.paused ? now + r.remain*1000 : r.endAt;
  for(var i = r.i; i < r.phases.length; i++){
    if(i > r.i) end += r.phases[i].dur*1000;
    for(var s = 3; s >= 1; s--){ var t = end - s*1000 - now; if(t > 0) cues.push({ at: Math.round(t), type: 'tick' }); }
    var next = r.phases[i+1];
    cues.push({ at: Math.max(0, Math.round(end - now)), type: next ? (next.type === 'work' ? 'work' : 'rest') : 'done' });
  }
  return cues;
}
function ntSync(){
  if(!ntActive() || !run || run.paused) return;
  ntApi().p.start({ cues: ntCues(run, Date.now()) }).catch(function(){ ntFailed = true; });
}
function ntStop(){ var a = ntApi(); if(a) a.p.stop().catch(function(){}); }
/* פעם אחת, באימון הראשון: בלי הרשאת התראות הטיימר עובד, אבל ההתראה שלו לא מוצגת */
function ntAskNotifications(){
  if(!ntActive() || !remApi()) return;
  try { if(localStorage.getItem('timerNotifAsked')) return; localStorage.setItem('timerNotifAsked','1'); } catch(e){ return; }
  var P = remApi().p;
  P.checkPermissions().then(function(s){ if(s.display !== 'granted') return P.requestPermissions(); }).catch(function(){});
}
