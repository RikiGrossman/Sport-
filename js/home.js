var ART = {
  A: '<path d="M8 8c0-3 2-5 4-5s4 2 4 5l-1 6 2 7M9 14l-2 7M7 11h10"/>',
  B: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  C: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v6M7 10l5-2 5 2M9 21l3-7 3 7"/>',
  D: '<path d="M5 20c2-6 4-9 7-9s5 3 7 9M9 11c0-3 1-6 3-6s3 3 3 6"/>',
  E: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M4 6l5 2M20 6l-5 2M9 21l3-6 3 6"/>',
  F: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'
};
var ART_NEW = {
  G: '<path d="M12 20c-4-2.8-8-6.2-8-10.2A4 4 0 0 1 12 8a4 4 0 0 1 8 1.8C20 13.8 16 17.2 12 20z"/><path d="M6 12.5h3l1.5-2.5 2 4.5 1.5-2h4"/>',
  H: '<circle cx="9" cy="5" r="2.5"/><path d="M9 8c1.4 2.5 1.4 4.5 0 7M9 15l-2.5 6M9 15l2.5 6M10 9.5c2.5-1 5-3 7-6.5M8.5 10.5L6.5 14"/>',
  I: '<rect x="7" y="3" width="10" height="18" rx="4"/><path d="M12 3v18M7 9h10M7 15h10"/>'
};
Object.keys(ART_NEW).forEach(function(k){ ART[k] = ART_NEW[k]; });
ART.J = ART.A; ART.K = ART.B; ART.L = ART.I; ART.M = ART.C; ART.N = ART.G; ART.O = ART.H;
function weekNo(){ return Math.max(1, Math.round((weekStart(new Date()) - data.start) / (7*86400000)) + 1); }
function doneThisWeek(k){
  var ws = weekStart(new Date());
  return data.log.some(function(l){ return l.t >= ws && l.c === k; });
}
var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

function renderHome(){
  var n = weekCount();
  $('wkTitle').innerHTML = 'שבוע ' + weekNo() + ' ' + CHEV;
  $('dots').innerHTML = '';
  for(var i=0;i<GOAL;i++){ var d = document.createElement('i'); d.className = 'dot' + (i < n ? ' on' : ''); $('dots').appendChild(d); }
  $('weekTxt').textContent = n + '/' + GOAL + ' השבוע';

  var lw = $('levels'); lw.innerHTML = '';
  LEVELS.forEach(function(l){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', String(curLv() === l.v));
    b.innerHTML = '<strong>' + G(l.n) + '</strong><span>רמה</span>';
    b.onclick = function(){ data.lvl = l.v; save(); renderHome(); };
    lw.appendChild(b);
  });
  $('lvHint').textContent = G(LEVELS[curLv() - 1].h);

  var tw = $('times'); tw.innerHTML = '';
  TIMES.forEach(function(t){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', String(sel.time === t.min));
    b.innerHTML = '<strong>' + t.min + '</strong><span>דקות</span>';
    b.onclick = function(){ sel.time = t.min; renderHome(); };
    tw.appendChild(b);
  });
  var r = rounds(), mins = Math.round(totalSecs(r)/60);
  $('timeHint').textContent = r + (r === 1 ? ' סיבוב אחד' : ' סיבובים') + ' של 4 תרגילים, בערך ' + mins + ' דקות.';

  /* סינון לפי סוג אימון (בתוך ההתמקדות שהוגדרה בהגדרות) */
  var vis = visKeys(), types = WTYPES.filter(function(t){ return vis.some(function(k){ return CIRCUITS[k].t === t.id; }); });
  if(wType !== 'all' && !types.some(function(t){ return t.id === wType; })) wType = 'all';
  var tf = $('typeFilter'); tf.innerHTML = ''; tf.hidden = types.length < 2;
  [{ id: 'all', n: 'הכול' }].concat(types).forEach(function(t){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = t.n; b.setAttribute('aria-pressed', String(wType === t.id));
    b.onclick = function(){ wType = t.id; sel.circuit = null; renderHome(); };
    tf.appendChild(b);
  });
  var fl = focusList(), fn = $('focusNote');
  fn.hidden = !fl.length;
  if(fl.length) fn.innerHTML = 'התמקדות: <b>' + fl.map(typeName).join(', ') + '</b> · <button class="linkbtn" id="focusEdit" type="button">שינוי בהגדרות</button>';
  if(fl.length) $('focusEdit').onclick = function(){ go('settings'); };
  var shown = shownKeys(), sug = suggested(shown);
  if(shown.indexOf(sel.circuit) < 0) sel.circuit = sug;
  var cw = $('cards'); cw.innerHTML = '';
  shown.forEach(function(k){
    var c = CIRCUITS[k], xs = exFor(k), ok = doneThisWeek(k);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'card'; b.setAttribute('data-k', k); b.setAttribute('aria-pressed', String(sel.circuit === k));
    var status = ok ? '<span class="st ok"><i></i>הושלם השבוע</span>' : (k === sug ? '<span class="st"><i></i>הבא בתור</span>' : '<span class="st"><i></i>מוכן</span>');
    b.innerHTML = '<span class="art"><svg viewBox="0 0 24 24" aria-hidden="true">' + ART[k] + '</svg></span><span class="in">' + status +
      '<span><h3>' + c.name + '</h3><span class="ex">' + xs.map(function(e){ return e.n; }).join(' · ') + '</span>' +
      '<span class="nums" style="display:block">' + typeName(c.t) + ' · ' + xs.length + ' תרגילים · ' + (r * xs.length) + ' סטים · ' + mins + ' דקות</span></span></span>';
    b.onclick = function(){ sel.circuit = k; renderHome(); };
    cw.appendChild(b);
  });
  $('start').innerHTML = G('מתחילות') + '<small>' + CIRCUITS[sel.circuit].name + ' · ' + lvName(curLv()) + ' · ' + sel.time + ' דקות</small>';
}

var DAYN = ['א','ב','ג','ד','ה','ו','ש'];
function renderPlan(){
  $('wkTitle2').innerHTML = 'שבוע ' + weekNo() + ' ' + CHEV;
  var ws = weekStart(new Date()), today = new Date().getDay(), dw = $('days'); dw.innerHTML = '';
  for(var i=0;i<7;i++){
    var from = ws + i*86400000, to = from + 86400000;
    var on = data.log.some(function(l){ return l.t >= from && l.t < to; });
    var el = document.createElement('div');
    el.className = 'day' + (on ? ' on' : '') + (i === today ? ' today' : '');
    el.innerHTML = '<i>' + (on ? '✓' : '') + '</i>' + DAYN[i];
    dw.appendChild(el);
  }
  var vis = visKeys(), sug = suggested(vis), pl = $('planList'); pl.innerHTML = '';
  vis.forEach(function(k){
    var c = CIRCUITS[k], nx = exFor(k), d = document.createElement('details'); d.className = 'pl'; var cex = availEx(k); if(cex.length < PER) cex = c.ex;
    if(k === sug) d.open = true;
    d.innerHTML = '<summary><span>' + 'אבגדהוזחטיכלמנס'[KEYS.indexOf(k)] + '. ' + c.name + '<span class="ty">' + typeName(c.t) + '</span>' + (k === sug ? '<span class="badge">הבא בתור</span>' : '') + '</span><span class="wk">' + CHEV + '</span></summary><ol>' +
      cex.map(function(e){ return '<li><b>' + e.n + (nx.indexOf(e) > -1 ? ' <span class="badge">באימון הבא</span>' : '') + '</b><em>' + G(e.r) + ' · רמה ' + lvName(lvOf(e)) + '</em><br><span>' + G(e.c) + '</span><div class="figw">' + figSvg(e.n) + '</div></li>'; }).join('') + '</ol>';
    pl.appendChild(d);
  });
  renderHist();
}

function fmtDM(t){ var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1); }
function renderWeeks(){
  var box = $('weeksList'); box.innerHTML = '';
  var now = new Date(), thisWs = weekStart(now), today = now.getDay();
  var first = weekStart(data.log.reduce(function(a, l){ return Math.min(a, l.t); }, data.start || thisWs));
  var weeks = [];
  for(var ws = first; ws <= thisWs; ){ weeks.push(ws); var nx = new Date(ws); nx.setDate(nx.getDate() + 7); ws = nx.getTime(); }
  weeks.forEach(function(ws, idx){
    var end = new Date(ws); end.setDate(end.getDate() + 7); var wsEnd = end.getTime();
    var wd = {}; data.log.forEach(function(l){ if(l.t >= ws && l.t < wsEnd) wd[dayStart(l.t)] = 1; });
    var cnt = Object.keys(wd).length;
    var wmin = data.log.filter(function(l){ return l.t >= ws && l.t < wsEnd; }).reduce(function(a, l){ return a + (l.min || 0); }, 0);
    var row = document.createElement('div'); row.className = 'wkrow' + (ws === thisWs ? ' cur' : '');
    var dayHtml = '';
    for(var i = 0; i < 7; i++){
      var from = new Date(ws); from.setDate(from.getDate() + i);
      var to = new Date(from); to.setDate(to.getDate() + 1);
      var on = data.log.some(function(l){ return l.t >= from.getTime() && l.t < to.getTime(); });
      dayHtml += '<div class="day' + (on ? ' on' : '') + (ws === thisWs && i === today ? ' today' : '') + '"><i>' + (on ? '✓' : '') + '</i>' + DAYN[i] + '<small>' + from.getDate() + '</small></div>';
    }
    var last = new Date(ws); last.setDate(last.getDate() + 6);
    row.innerHTML = '<div class="wkhead"><b>שבוע ' + (idx + 1) + (ws === thisWs ? ' · השבוע' : '') + '</b><span>' + fmtDM(ws) + ' עד ' + fmtDM(last.getTime()) + ' · ' + cnt + ' ' + (cnt === 1 ? 'אימון' : 'אימונים') + ' · ' + wmin + ' דק׳</span></div><div class="days">' + dayHtml + '</div>';
    box.insertBefore(row, box.firstChild);
  });
}

function renderHist(){
  var h = $('hist'); h.innerHTML = '';
  var log = data.log.slice().reverse();
  if(!log.length){ $('histSum').textContent = 'עדיין אין אימונים. אחרי האימון הראשון הם יופיעו כאן.'; return; }
  var tm = data.log.reduce(function(a,l){ return a + (l.min || 0); }, 0); $('histSum').textContent = 'סך הכול ' + data.log.length + ' אימונים, ' + tm + ' דקות.';
  log.slice(0, 15).forEach(function(l){
    var li = document.createElement('li');
    var d = new Date(l.t), ds = '';
    try { ds = d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric' }); } catch(e){ ds = d.toLocaleDateString(); }
    var cn = CIRCUITS[l.c] ? CIRCUITS[l.c].name : '';
    li.innerHTML = '<span class="d">' + ds + '</span><span class="m">' + cn + ' · ' + l.min + ' דק׳ · ' + l.ex + ' תרגילים</span>';
    h.appendChild(li);
  });
}
