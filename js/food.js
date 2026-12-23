/* ---------- food ---------- */
function recipeById(id){ return RECIPES.filter(function(r){ return r.id === id; })[0]; }
function li(html){ var e = document.createElement('li'); e.innerHTML = html; return e; }

function renderPrefs(){
  var box = $('prefs'); box.innerHTML = '';
  FOODS.forEach(function(g){
    var wrap = document.createElement('div'); wrap.className = 'pg';
    var h = document.createElement('h3'); h.textContent = g.g; wrap.appendChild(h);
    var row = document.createElement('div'); row.className = 'prefs';
    g.items.forEach(function(it){
      var s = data.pref[it[0]] || 0;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pf'; b.setAttribute('data-s', String(s));
      var label = s === 1 ? 'אוהבת' : (s === -1 ? 'לא אוהבת' : '');
      b.setAttribute('aria-label', it[1] + (label ? ', ' + label : ', לא סומן'));
      var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = it[1];
      var st = document.createElement('span'); st.className = 'st'; st.textContent = label;
      b.appendChild(nm); if(label) b.appendChild(st);
      b.onclick = function(){
        var cur = data.pref[it[0]] || 0, nxt = cur === 0 ? 1 : (cur === 1 ? -1 : 0);
        if(nxt === 0) delete data.pref[it[0]]; else data.pref[it[0]] = nxt;
        save(); renderPrefs(); renderRecipes();
      };
      row.appendChild(b);
    });
    wrap.appendChild(row); box.appendChild(wrap);
  });
}

function score(r){ return r.ing.reduce(function(a,i){ return a + (data.pref[i] === 1 ? 1 : 0); }, 0); }
function isBad(r){ return r.ing.some(function(i){ return data.pref[i] === -1; }); }

function renderRecipes(){
  var f = $('filters'); f.innerHTML = '';
  var chips = [['all','הכול'], ['b','בוקר'], ['m','ארוחה עיקרית'], ['s','חטיף'], ['d','מתוק'], ['powder','עם אבקה']];
  chips.forEach(function(t){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = t[1];
    b.setAttribute('aria-pressed', String(fType === t[0]));
    b.onclick = function(){ fType = t[0]; renderRecipes(); };
    f.appendChild(b);
  });

  var list = RECIPES.filter(function(r){
    if(fType === 'all') return true;
    if(fType === 'powder') return r.ing.indexOf('powder') > -1;
    return r.t === fType;
  });
  var hidden = 0;
  list = list.filter(function(r){ if(isBad(r) && !showAll){ hidden++; return false; } return true; });
  list = list.map(function(r, i){ return { r: r, i: i }; }).sort(function(a,b){ return (score(b.r) - score(a.r)) || (a.i - b.i); }).map(function(x){ return x.r; });

  var ul = $('recipes'); ul.innerHTML = '';
  list.forEach(function(r){
    var item = document.createElement('li'); item.className = 'rc';
    var inPrep = data.prep.indexOf(r.id) > -1;
    var bad = isBad(r);
    item.innerHTML = '<h3></h3><div class="meta2"><span class="tag k">' + r.k + ' קל׳</span><span class="tag">' + r.p + ' ג׳ חלבון</span><span class="tag">' + TYPES[r.t] + '</span>' +
      (r.m ? '<span class="tag">' + r.m + ' דק׳</span>' : '') +
      (score(r) > 0 && !bad ? '<span class="tag fit">מתאים לך</span>' : '') +
      (bad ? '<span class="tag">יש בו משהו שלא אוהבת</span>' : '') + '</div>' +
      '<p class="srv"></p>' +
      '<details><summary>מצרכים והכנה</summary><div class="body"><h4>מצרכים</h4><ul class="il"></ul><h4>הכנה</h4><ol class="st"></ol><p class="sto"></p></div></details>' +
      '<div class="acts"><button type="button" class="ghost prepbtn" aria-pressed="' + inPrep + '">' + (inPrep ? 'בהכנה ✓' : 'להכנה') + '</button><button type="button" class="ghost atebtn">אכלתי</button></div>';
    item.querySelector('h3').textContent = r.n;
    item.querySelector('.srv').textContent = 'מנה: ' + r.s;
    r.list.forEach(function(x){ var l = document.createElement('li'); l.textContent = x; item.querySelector('.il').appendChild(l); });
    r.steps.forEach(function(x){ var l = document.createElement('li'); l.textContent = x; item.querySelector('.st').appendChild(l); });
    if(r.store) item.querySelector('.sto').textContent = r.store; else item.querySelector('.sto').remove();
    var ab = item.querySelector('.atebtn');
    ab.onclick = function(){
      nfEnqueue({ text: r.n, serving: r.s, kcal: r.k, protein: r.p, type: r.t, recipe: r.id });
      ab.textContent = 'נרשם ✓'; ab.disabled = true;
      setTimeout(function(){ ab.textContent = 'אכלתי'; ab.disabled = false; }, 2500);
    };
    var pb = item.querySelector('.prepbtn');
    pb.onclick = function(){
      var ix = data.prep.indexOf(r.id);
      if(ix > -1) data.prep.splice(ix, 1); else data.prep.push(r.id);
      save();
      var on = data.prep.indexOf(r.id) > -1;
      pb.setAttribute('aria-pressed', String(on)); pb.textContent = on ? 'בהכנה ✓' : 'להכנה';
      renderPrep();
    };
    ul.appendChild(item);
  });
  if(!list.length){
    var e = document.createElement('li'); e.className = 'hint'; e.textContent = 'אין כאן מתכונים שמתאימים. אפשר להציג גם את המוסתרים.'; ul.appendChild(e);
  }
  if(hidden > 0 || showAll){
    var li2 = document.createElement('li');
    var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'ghost'; b2.style.width = '100%';
    b2.textContent = showAll ? 'להסתיר שוב מתכונים עם מה שלא אוהבת' : hidden + ' מתכונים מוסתרים בגלל מה שלא אוהבת. להציג?';
    b2.onclick = function(){ showAll = !showAll; renderRecipes(); };
    li2.appendChild(b2); ul.appendChild(li2);
  }
}

function renderPrep(){
  var wrap = $('shopWrap'); wrap.innerHTML = '';
  var chosen = data.prep.map(recipeById).filter(Boolean);
  $('prepEmpty').hidden = chosen.length > 0; $('copyShop').hidden = chosen.length === 0; $('copyMsg').textContent = '';
  chosen.forEach(function(r){
    var box = document.createElement('div'); box.className = 'shop';
    var h = document.createElement('h4');
    var sp = document.createElement('span'); sp.textContent = r.n;
    var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.setAttribute('aria-label', 'הסרת ' + r.n);
    x.onclick = function(){ data.prep.splice(data.prep.indexOf(r.id), 1); save(); renderPrep(); renderRecipes(); };
    h.appendChild(sp); h.appendChild(x); box.appendChild(h);
    r.list.forEach(function(line){
      var lb = document.createElement('label'); if(data.have[line]) lb.className = 'have';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!data.have[line];
      var t = document.createElement('span'); t.textContent = line;
      cb.onchange = function(){ if(cb.checked) data.have[line] = 1; else delete data.have[line]; save(); renderPrep(); };
      lb.appendChild(cb); lb.appendChild(t); box.appendChild(lb);
    });
    wrap.appendChild(box);
  });
  if(chosen.length){ var n = document.createElement('p'); n.className = 'note'; n.textContent = 'מסמנים מה שכבר יש בבית. הסימון נשמר.'; wrap.appendChild(n); }
}

/* ---------- nutrition log (UI only; sending is not wired yet) ---------- */
// The link settings live under their own key on purpose: `data` is pushed to the cloud, the access key must stay on this phone.
var NF_LINK = 'nutritionLink', NF_QUEUE = 'nutritionQueue', nfType = '';
function nfRead(k, def){ try { return JSON.parse(localStorage.getItem(k)) || def; } catch(e){ return def; } }
function nfWrite(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
// The one place to connect to the nutrition server later. Resolve when it was accepted, reject otherwise.
function nutritionSend(entry, link){ return Promise.reject(new Error('not-wired')); }
function renderNutrition(){
  var tw = $('nfTypes'); tw.innerHTML = '';
  Object.keys(TYPES).forEach(function(k){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = TYPES[k];
    b.setAttribute('aria-pressed', nfType === k ? 'true' : 'false');
    b.onclick = function(){ nfType = nfType === k ? '' : k; renderNutrition(); };
    tw.appendChild(b);
  });
  var q = nfRead(NF_QUEUE, []), ul = $('nfList'); ul.innerHTML = '';
  q.forEach(function(e){
    var li = document.createElement('li'), t = document.createElement('span'), sm = document.createElement('small'), x = document.createElement('button');
    t.className = 't'; t.appendChild(document.createTextNode(e.text));
    sm.textContent = (e.type ? TYPES[e.type] + ' · ' : '') + (e.kcal ? e.kcal + ' קל׳, ' + e.protein + ' ג׳ חלבון · ' : '') + 'ממתין לשליחה'; t.appendChild(sm);
    x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'מחיקת הרישום: ' + e.text);
    x.onclick = function(){ nfWrite(NF_QUEUE, nfRead(NF_QUEUE, []).filter(function(i){ return i.id !== e.id; })); renderNutrition(); };
    li.appendChild(t); li.appendChild(x); ul.appendChild(li);
  });
  var link = nfRead(NF_LINK, {});
  if(document.activeElement !== $('nfUrl')) $('nfUrl').value = link.url || '';
  if(document.activeElement !== $('nfKey')) $('nfKey').value = link.key || '';
  $('nfConn').textContent = link.url && link.key ? 'הפרטים נשמרו. השליחה בפועל עוד לא מחוברת.' : 'עוד לא הוגדר חיבור.';
}
$('nfSend').onclick = function(){
  var txt = $('nfText').value.trim(), msg = $('nfMsg');
  if(!txt){ msg.textContent = 'כותבים קודם מה אכלת.'; $('nfText').focus(); return; }
  nfEnqueue({ text: txt, type: nfType });
  $('nfText').value = ''; nfType = '';
};
// Every "I ate this" (free text or a recipe) goes through here. Recipes carry kcal/protein/serving.
function nfEnqueue(e){
  var q = nfRead(NF_QUEUE, []);
  e.id = Date.now() + '-' + Math.random().toString(36).slice(2, 6); e.at = Date.now();
  q.push(e); nfWrite(NF_QUEUE, q);
  $('nfMsg').textContent = 'נשמר בטלפון: ' + e.text + '. השליחה ליומן התזונה עוד לא מחוברת, והרישום מחכה ברשימה.';
  renderNutrition();
}
$('nfText').onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); $('nfSend').click(); } };
$('nfSave').onclick = function(){
  nfWrite(NF_LINK, { url: $('nfUrl').value.trim(), key: $('nfKey').value.trim() });
  renderNutrition();
};

function renderFood(){ renderNutrition(); renderPrefs(); renderRecipes(); renderPrep(); }

$('copyShop').onclick = function(){
  var out = [];
  data.prep.map(recipeById).filter(Boolean).forEach(function(r){
    var lines = r.list.filter(function(l){ return !data.have[l]; });
    if(lines.length){ out.push(r.n); lines.forEach(function(l){ out.push('- ' + l); }); out.push(''); }
  });
  var msg = $('copyMsg');
  try {
    navigator.clipboard.writeText(out.join('\n').trim()).then(function(){ msg.textContent = 'הרשימה הועתקה.'; }, function(){ msg.textContent = 'ההעתקה לא הצליחה. אפשר לסמן את הרשימה ולהעתיק ידנית.'; });
  } catch(e){ msg.textContent = 'ההעתקה לא הצליחה. אפשר לסמן את הרשימה ולהעתיק ידנית.'; }
};
