function renderSettings(){
  var f = focusList(), box = $('focusChips'); box.innerHTML = '';
  WTYPES.forEach(function(t){
    var n = KEYS.filter(function(k){ return CIRCUITS[k].t === t.id; }).length, on = f.indexOf(t.id) > -1;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.setAttribute('aria-pressed', String(on));
    b.innerHTML = t.n + '<small>' + n + (n === 1 ? ' אימון' : ' אימונים') + '</small>';
    b.onclick = function(){
      var cur = focusList(), i = cur.indexOf(t.id);
      if(i > -1) cur.splice(i, 1); else cur.push(t.id);
      data.focus = cur; wType = 'all'; sel.circuit = null; save(); renderSettings();
    };
    box.appendChild(b);
  });
  $('focusHint').textContent = f.length
    ? 'כל האימונים יהיו מסוג: ' + f.map(typeName).join(', ') + '. אפשר לשנות בכל רגע.'
    : 'לא סומן כלום, לכן מוצגים כל סוגי האימונים.';
  $('focusClear').hidden = !f.length;
  var eb = $('equipChips'); eb.innerHTML = '';
  EQUIP.forEach(function(q){
    var has = noEqList().indexOf(q.id) < 0;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = q.n; b.setAttribute('aria-pressed', String(has));
    b.onclick = function(){
      var cur = noEqList().slice(), i = cur.indexOf(q.id);
      if(i > -1) cur.splice(i, 1); else cur.push(q.id);
      data.noEq = cur; sel.circuit = null; save(); renderSettings();
    };
    eb.appendChild(b);
  });
  var no = noEqList();
  $('equipHint').textContent = no.length
    ? 'תרגילים שדורשים ' + no.map(function(id){ return EQUIP.filter(function(q){ return q.id === id; })[0].n; }).join(', ') + ' לא יופיעו באימונים.'
    : 'יש לך הכול, לכן מוצגים כל התרגילים.';
  renderReminder();
  var gb = $('genderChips'); gb.innerHTML = '';
  [['f', 'לשון נקבה'], ['m', 'לשון זכר']].forEach(function(g){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = g[1]; b.setAttribute('aria-pressed', String((data.gender === 'm' ? 'm' : 'f') === g[0]));
    b.onclick = function(){ data.gender = g[0]; save(); applyGender(); renderSettings(); };
    gb.appendChild(b);
  });
}
$('focusClear').onclick = function(){ data.focus = []; wType = 'all'; sel.circuit = null; save(); renderSettings(); };
