/* עדכון דרך Google Play: פועל רק בגרסת גוגל פליי (שם קיים התוסף PlayUpdate), ובכל מקום אחר לא עושה כלום.
   בפתיחה שואלים את Play אם יש גרסה חדשה, ואם כן פותחים את מסך העדכון של Play.
   אם ביטלו, לא שואלים שוב עד הפתיחה הבאה של האפליקציה. */
(function(){
  var C = window.Capacitor;
  if (!C || !C.isPluginAvailable || !C.isPluginAvailable('PlayUpdate')) return;
  var P = C.registerPlugin ? C.registerPlugin('PlayUpdate') : C.Plugins.PlayUpdate;
  var asked = false, last = 0;
  function check(){
    if (Date.now() - last < 60000) return;
    last = Date.now();
    P.check().then(function(r){
      /* עדכון שכבר התחיל וחזרו לאפליקציה באמצע: ממשיכים אותו */
      if (r.inProgress || (r.available && r.immediateAllowed && !asked)) { asked = true; return P.update(); }
    }).catch(function(){});
  }
  check();
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) check(); });
})();
