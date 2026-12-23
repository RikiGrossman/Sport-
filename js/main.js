/* הפעלה: נטען אחרון, אחרי שכל שאר הקבצים הגדירו את הפונקציות והנתונים. */
if(!data.start){ data.start = (data.log.length ? data.log[0].t : Date.now()); }
data.start = dayStart(data.start) - new Date(data.start).getDay()*86400000; save();
/* חד-פעמי: אימוני שבוע שעבר (29.11 עד 5.12), שלושה מעגלים של 15 דקות. הכניסות קבועות, ולכן מיזוג מהענן לא יכפיל אותן. */
if(!data.seed1){
  data.seed1 = 1;
  [[2026,10,29,'A'],[2026,11,1,'B'],[2026,11,3,'C']].forEach(function(x){
    var t = new Date(x[0], x[1], x[2], 18, 0).getTime();
    if(!data.log.some(function(l){ return l.t === t && l.c === x[3]; })) data.log.push({ t: t, c: x[3], ex: 12, min: 15 });
  });
  data.log.sort(function(a,b){ return a.t - b.t; });
  data.start = Math.min(data.start, new Date(2026, 10, 29).getTime());
  save();
}
applyGender();
ntStop(); /* אם הדף נטען מחדש באמצע אימון, לא משאירים טיימר ישן פועל */
if(remApi()) remApply(remGet()).catch(function(){});

$('start').onclick = startRun;
$('again').onclick = function(){ go('home'); };
['wkTitle','wkTitle2'].forEach(function(id){ $(id).onclick = function(){ backTo = curView; go('weeks'); }; });
$('weeksBack').onclick = function(){ go(backTo); };
// Terms of use and privacy policy: from the plans tab, and once on the first launch
var TERMS_KEY = 'shortWorkoutTerms';
$('termsOpen').onclick = function(){ go('terms'); };
$('cTermsLink').onclick = function(){ go('terms'); };
$('termsBack').onclick = function(){ go('plan'); };
(function(){
  var seen = false; try { seen = localStorage.getItem(TERMS_KEY) === '1'; } catch(e){}
  if(seen) return;
  $('tosBody').innerHTML = $('termsBody').innerHTML; $('tosGate').hidden = false;
  $('tosOk').onclick = function(){ try { localStorage.setItem(TERMS_KEY, '1'); } catch(e){} $('tosGate').hidden = true; };
})();
Array.prototype.forEach.call($('bnav').querySelectorAll('button'), function(b){
  b.onclick = function(){ go(b.getAttribute('data-v')); };
});

go('home');
