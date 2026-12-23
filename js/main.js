/* הפעלה: נטען אחרון, אחרי שכל שאר הקבצים הגדירו את הפונקציות והנתונים. */
if(!data.start){ data.start = (data.log.length ? data.log[0].t : Date.now()); }
data.start = dayStart(data.start) - new Date(data.start).getDay()*86400000; save();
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
