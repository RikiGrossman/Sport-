/* ---------- sound ---------- */
function beep(freq, dur){
  if(!audio) return;
  try {
    var o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = 'sine';
    g.gain.value = 0.15;
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch(e){}
}
function buzz(ms){ try { if(navigator.vibrate) navigator.vibrate(ms); } catch(e){} }

/* ---------- run ---------- */
function buildPhases(){
  var c = { ex: cur }, r = rounds(), ph = [];
  ph.push({ type: 'ready', dur: READY });
  for(var i=0;i<r;i++){
    for(var j=0;j<c.ex.length;j++){
      ph.push({ type: 'work', ex: j, round: i+1, dur: WORK });
      var last = (i === r-1 && j === c.ex.length-1);
      if(!last){
        var nj = (j+1) % c.ex.length, nr = (j+1 === c.ex.length) ? i+2 : i+1;
        ph.push({ type: 'rest', ex: nj, round: nr, dur: REST });
      }
    }
  }
  return ph;
}

var backTo = 'home';
var VIEWS = ['home','plan','weeks','food','terms','settings','run','done'];
var curView = 'home';
function show(id){
  curView = id;
  VIEWS.forEach(function(k){ $(k).hidden = (k !== id); });
  $('bnav').hidden = !(id === 'home' || id === 'plan' || id === 'weeks' || id === 'food' || id === 'settings');
  Array.prototype.forEach.call($('bnav').querySelectorAll('button'), function(b){
    b.setAttribute('aria-current', b.getAttribute('data-v') === (id === 'weeks' ? backTo : id) ? 'page' : 'false');
  });
  window.scrollTo(0,0);
}
function go(id){
  if(id === 'home') renderHome();
  else if(id === 'plan'){ renderPlan(); renderCloud(); }
  else if(id === 'food') renderFood();
  else if(id === 'weeks') renderWeeks();
  else if(id === 'settings') renderSettings();
  show(id);
}

function holdScreen(){
  try { if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ if(run) wake = w; else w.release(); }).catch(function(){}); } catch(e){}
}
function startRun(){
  try { var AC = window.AudioContext || window.webkitAudioContext; if(AC && !audio) audio = new AC(); if(audio && audio.state === 'suspended') audio.resume(); } catch(e){}
  holdScreen();
  ntFailed = false;
  cur = exFor(sel.circuit);
  var ph = buildPhases();
  run = { phases: ph, i: 0, paused: false, remain: ph[0].dur, endAt: Date.now() + ph[0].dur*1000, lastSec: -1, workDone: 0, startedAt: Date.now(), total: ph.reduce(function(a,p){return a+p.dur;},0) };
  show('run');
  renderRun(true);
  clearInterval(timer);
  timer = setInterval(tick, 200);
  ntSync();
  ntAskNotifications();
}

var CIRC = 2 * Math.PI * 44;
$('prog').style.strokeDasharray = CIRC;

function setDemo(e){ var b = $('figBox'); if(b.getAttribute('data-n') !== e.n){ b.setAttribute('data-n', e.n); b.innerHTML = figSvg(e.n); } }
function renderRun(newPhase){
  var p = run.phases[run.i], c = { ex: cur };
  var stage = $('stage');
  stage.className = 'stage' + (p.type === 'rest' ? ' rest' : '');
  var r = rounds();
  $('mRound').textContent = p.type === 'ready' ? G('מתכוננות') : 'סיבוב ' + p.round + ' מתוך ' + r;
  if(newPhase){
    if(p.type === 'ready'){
      $('phase').textContent = G('מתחילות בעוד רגע');
      $('exName').textContent = c.ex[0].n;
      $('exReps').textContent = G(c.ex[0].r);
      $('exCue').textContent = G(c.ex[0].c);
      setDemo(c.ex[0]);
      $('next').textContent = G('מתמקמות ונושמות.');
    } else if(p.type === 'work'){
      var e = c.ex[p.ex];
      $('phase').textContent = 'תרגיל ' + (p.ex+1) + ' מתוך ' + c.ex.length;
      $('exName').textContent = e.n;
      $('exReps').textContent = G(e.r);
      $('exCue').textContent = G(e.c);
      setDemo(e);
      var nxt = run.phases[run.i+1];
      $('next').textContent = nxt ? 'אחרי זה: מנוחה' : 'זה התרגיל האחרון.';
    } else {
      var ne = c.ex[p.ex];
      $('phase').textContent = 'מנוחה';
      $('exName').textContent = G('נושמות');
      $('exReps').textContent = '';
      $('exCue').textContent = '';
      setDemo(ne);
      $('next').textContent = 'הבא: ' + ne.n + ' (' + G(ne.r) + ')';
    }
  }
  updateClock();
}

function elapsedSecs(){
  var s = 0, p = run.phases;
  for(var i=0;i<run.i;i++) s += p[i].dur;
  s += p[run.i].dur - run.remain;
  return s;
}
function updateClock(){
  var p = run.phases[run.i];
  var rem = run.paused ? run.remain : Math.max(0, (run.endAt - Date.now())/1000);
  run.remain = rem;
  $('num').textContent = Math.ceil(rem);
  $('prog').style.strokeDashoffset = CIRC * (1 - rem / p.dur);
  var el = elapsedSecs(), left = Math.max(0, run.total - el);
  var pct = Math.min(100, el / run.total * 100);
  $('bar').style.width = pct + '%';
  $('barWrap').setAttribute('aria-valuenow', Math.round(pct));
  var m = Math.floor(left/60), s = Math.ceil(left%60);
  if(s === 60){ m += 1; s = 0; }
  $('mLeft').textContent = 'נשארו ' + m + ':' + (s < 10 ? '0' : '') + s;
}

function tick(){
  if(!run || run.paused) return;
  /* אם המסך היה כבוי והדפדפן עצר את השעון, מדלגים קדימה לפי לוח הזמנים המקורי */
  while(run && Date.now() >= run.endAt) nextPhase(run.endAt);
  if(!run) return;
  var sec = Math.ceil((run.endAt - Date.now())/1000);
  if(sec <= 3 && sec >= 1 && sec !== run.lastSec){ run.lastSec = sec; if(!ntActive()) beep(660, 0.08); }
  updateClock();
}

/* at: הזמן שבו השלב הקודם הסתיים לפי הלוח (מעבר אוטומטי). בלי at: דילוג ידני, מעכשיו. */
function nextPhase(at){
  var p = run.phases[run.i], auto = typeof at === 'number', from = auto ? at : Date.now();
  if(p.type === 'work') run.workDone++;
  if(run.i >= run.phases.length - 1){ finish(true, auto ? at : undefined); return; }
  run.i++;
  var np = run.phases[run.i];
  run.remain = np.dur; run.endAt = from + np.dur*1000; run.lastSec = -1;
  if(!ntActive() && Date.now() - from < 1500){ beep(np.type === 'work' ? 880 : 520, 0.25); buzz(np.type === 'work' ? [120,60,120] : 80); }
  renderRun(true);
}

$('pause').onclick = function(){
  if(!run) return;
  if(!run.paused){
    run.remain = Math.max(0, (run.endAt - Date.now())/1000); run.paused = true;
    ntStop();
    this.textContent = G('ממשיכות'); $('phase').innerHTML = '<span class="paused">בהפסקה</span>';
  } else {
    run.paused = false; run.endAt = Date.now() + run.remain*1000; this.textContent = 'הפסקה';
    var p = run.phases[run.i];
    $('phase').textContent = p.type === 'rest' ? 'מנוחה' : (p.type === 'ready' ? G('מתחילות בעוד רגע') : 'תרגיל ' + (p.ex+1) + ' מתוך ' + PER);
    ntSync();
  }
};
$('skip').onclick = function(){ if(!run) return; if(run.paused){ run.paused = false; $('pause').textContent = 'הפסקה'; } nextPhase(); ntSync(); };
$('stop').onclick = function(){ finish(false); };
document.addEventListener('visibilitychange', function(){ if(!document.hidden && run){ holdScreen(); tick(); } });

/* ---------- confetti when a workout is completed ---------- */
var confettiRaf = null;
function confetti(silent){
  try { if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch(e){}
  var cv = $('confetti');
  if(!cv){ cv = document.createElement('canvas'); cv.id = 'confetti'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv); }
  var ctx = cv.getContext('2d'); if(!ctx) return;
  var dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight;
  cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  var colors = ['#2f8cff','#ff7a9c','#ffd23f','#4ade80','#b98cff','#ffffff'], ps = [];
  function burst(x, dir, n){
    for(var i=0;i<n;i++){
      var a = (-Math.PI/2) + dir*(0.25 + Math.random()*0.55), v = 9 + Math.random()*9;
      ps.push({ x:x, y:H*0.9, vx:Math.cos(a)*v, vy:Math.sin(a)*v, w:6+Math.random()*6, h:8+Math.random()*8,
        r:Math.random()*6.28, vr:(Math.random()-0.5)*0.35, c:colors[(Math.random()*colors.length)|0], round:Math.random()<0.3 });
    }
  }
  burst(W*0.08, 1, 90); burst(W*0.92, -1, 90);
  setTimeout(function(){ for(var i=0;i<70;i++) ps.push({ x:Math.random()*W, y:-20-Math.random()*H*0.3, vx:(Math.random()-0.5)*2, vy:2+Math.random()*2,
    w:6+Math.random()*6, h:8+Math.random()*8, r:Math.random()*6.28, vr:(Math.random()-0.5)*0.3, c:colors[(Math.random()*colors.length)|0], round:Math.random()<0.3 }); }, 350);
  var start = Date.now();
  if(confettiRaf) cancelAnimationFrame(confettiRaf);
  (function frame(){
    ctx.clearRect(0,0,W,H);
    var t = Date.now() - start, alive = false;
    ps.forEach(function(p){
      p.vy += 0.28; p.vx *= 0.985; p.vy = Math.min(p.vy, 6 + (p.w % 3));
      p.x += p.vx + Math.sin((t/300) + p.r)*0.6; p.y += p.vy; p.r += p.vr;
      if(p.y < H + 30) alive = true;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.globalAlpha = t > 3500 ? Math.max(0, 1 - (t-3500)/1000) : 1;
      if(p.round){ ctx.beginPath(); ctx.arc(0,0,p.w/2,0,6.28); ctx.fill(); }
      else ctx.fillRect(-p.w/2, -p.h/4, p.w, p.h/2*Math.abs(Math.cos(p.r*2)) + 1);
      ctx.restore();
    });
    if(alive && t < 4500 && curView === 'done') confettiRaf = requestAnimationFrame(frame);
    else { confettiRaf = null; ctx.clearRect(0,0,W,H); }
  })();
  if(!silent) try { beep(660,0.12); setTimeout(function(){ beep(880,0.12); }, 130); setTimeout(function(){ beep(1175,0.25); }, 260); } catch(e){}
}

/* endedAt: כשהאימון הסתיים מעצמו, לפי לוח הזמנים (אולי כשהמסך היה כבוי) */
function finish(completed, endedAt){
  var natural = typeof endedAt === 'number', end = natural ? endedAt : Date.now();
  /* בסיום טבעי לא עוצרים את השירות, כדי שצליל הסיום יושמע; הוא נעצר לבד */
  var nativeDone = natural && ntActive();
  if(!nativeDone) ntStop();
  clearInterval(timer); timer = null;
  try { if(wake){ wake.release(); wake = null; } } catch(e){}
  var done = run ? run.workDone : 0;
  var mins = run ? Math.max(1, Math.round(Math.min(run.total, (end - run.startedAt)/1000) / 60)) : 0;
  if(done > 0){
    data.log.push({ t: end, c: sel.circuit, ex: done, min: mins });
    data.log = data.log.slice(-200);
    save();
    giAdd(end, sel.circuit, mins, done, completed);
  }
  run = null;
  if(done > 0){
    $('doneTitle').textContent = completed ? 'סיימת. כל הכבוד' : 'גם זה נחשב';
    $('doneSub').textContent = completed ? 'עוד אימון נכנס לשבוע.' : 'עדיף כמה תרגילים מאשר כלום. בפעם הבאה ממשיכים משם.';
    $('sMin').textContent = mins; $('sEx').textContent = done; $('sWeek').textContent = weekCount();
    document.querySelector('#done .stat').hidden = false;
  } else {
    $('doneTitle').textContent = 'אין בעיה';
    $('doneSub').textContent = G('האימון לא נשמר. מתחילות כשיש רגע.');
    document.querySelector('#done .stat').hidden = true;
  }
  sel.circuit = null;
  show('done');
  if(completed && done > 0) confetti(nativeDone);
}
