/* ---------- הגדרות: התמקדות ולשון פנייה ---------- */
var wType = 'all';
function focusList(){
  var f = data.focus;
  return Array.isArray(f) ? f.filter(function(x){ return WTYPES.some(function(t){ return t.id === x; }); }) : [];
}
/* בלי התמקדות מוצגים כל האימונים. עם התמקדות, רק מעגלים מהסוגים שנבחרו. */
/* ציוד: התרגילים מסומנים אוטומטית לפי הטקסט שלהם. "אפשר" (ציוד רשות) לא נחשב כציוד נדרש. */
var EQUIP = [
  { id: 'weights', n: 'בקבוקי מים או משקולות', re: /בקבוק|משקולות/ },
  { id: 'chair',   n: 'כיסא, שולחן או מדרגה',  re: /כיסא|מדרגה|שולחן|ספה/ },
  { id: 'wall',    n: 'קיר',                    re: /קיר/ },
  { id: 'towel',   n: 'מגבת',                   re: /מגבת/ }
];
function eqOf(e){
  if(e._eq) return e._eq;
  var txt = e.n + ' ' + e.c.split(/[.]/).filter(function(x){ return !/אפשר/.test(x); }).join('.');
  return (e._eq = EQUIP.filter(function(q){ return q.re.test(txt); }).map(function(q){ return q.id; }));
}
function noEqList(){ return Array.isArray(data.noEq) ? data.noEq : []; }
function exOk(e){ var no = noEqList(); return !eqOf(e).some(function(q){ return no.indexOf(q) > -1; }); }
function availEx(k){ return CIRCUITS[k].ex.filter(exOk); }
function visKeys(){
  var f = focusList(), byFocus = KEYS.filter(function(k){ return !f.length || f.indexOf(CIRCUITS[k].t) > -1; });
  var ok = byFocus.filter(function(k){ return availEx(k).length >= PER; });
  return ok.length ? ok : byFocus;
}
function shownKeys(){
  var v = visKeys();
  return wType === 'all' ? v : v.filter(function(k){ return CIRCUITS[k].t === wType; });
}
function typeName(id){ var t = WTYPES.filter(function(x){ return x.id === id; })[0]; return t ? t.n : ''; }
/* לשון פנייה: ברירת מחדל נקבה. בזכר מומרות רק המילים שברשימה, ורק בטקסט שפונה למשתמש/ת. */
var MALE = {
  'שוכבת':'שוכב','יורדת':'יורד','יושבת':'יושב','כורעת':'כורע','עומדת':'עומד','נשענת':'נשען','נאחזת':'נאחז','הולכת':'הולך','חוזרת':'חוזר',
  'נוגעת':'נוגע','נושמת':'נושם','עוצרת':'עוצר','שואפת':'שואף','שולחת':'שולח','מכופפת':'מכופף','מסובבת':'מסובב','מקמרת':'מקמר','מקפלת':'מקפל',
  'מקרבת':'מקרב','משחררת':'משחרר','מכווצת':'מכווץ','מהדקת':'מהדק','דוחפת':'דוחף','מושכת':'מושך','מיישרת':'מיישר','מקדמת':'מקדם','פותחת':'פותח',
  'משלבת':'משלב','נשארת':'נשאר','מרימה':'מרים','מורידה':'מוריד','מושיטה':'מושיט','מחזיקה':'מחזיק','מחליפה':'מחליף','מחזירה':'מחזיר','מניחה':'מניח',
  'מעבירה':'מעביר','מקטינה':'מקטין','משחילה':'משחיל','ממשיכה':'ממשיך','מצמידה':'מצמיד','קמה':'קם','צועדת':'צועד','מהלכת':'מהלך','מתקדמת':'מתקדם',
  'מחזקת':'מחזק','חותרת':'חותר','מתמקמת':'מתמקם','מתנדנדת':'מתנדנד','מתחילה':'מתחיל','בינונית':'בינוני','מתאמנת':'מתאמן','מושכות':'מושכים',
  'מתחילות':'מתחילים','מתכוננות':'מתכוננים','ממשיכות':'ממשיכים','מתמקמות':'מתמקמים','נושמות':'נושמים','דלגי':'דלג','מסתכלת':'מסתכל','נוטה':'נוטה',
  'עובדת':'עובד','שומרת':'שומר','יוצאת':'יוצא','מצמידה':'מצמיד','מוציאה':'מוציא','משלימה':'משלים','מבצעת':'מבצע','מפנה':'מפנה','מסיימת':'מסיים','מתרוממת':'מתרומם'
};
/* מילים שמתייחסות לגוף או לאיבר ולכן נשארות בנקבה גם בזכר */
['מתרוממת','מתנדנדת'].forEach(function(w){ delete MALE[w]; });
var MALE_RE = new RegExp('(^|[^\\u05d0-\\u05ea])(ו?)(' + Object.keys(MALE).sort(function(a, b){ return b.length - a.length; }).join('|') + ')(?![\\u05d0-\\u05ea])', 'g');
function G(str){
  if(data.gender !== 'm' || !str) return str;
  return String(str).replace(MALE_RE, function(m, a, b, w){ return a + b + MALE[w]; });
}
function applyGender(){
  $('skip').textContent = G('דלגי לבא');
}

/* מעגל מוצע: זה שלא נעשה הכי הרבה זמן, מתוך הרשימה שמוצגת. מעגל שמעולם לא נעשה קודם. */
function suggested(list){
  list = list || visKeys();
  var best = null, bi = 1e9;
  list.forEach(function(k){
    var li = -1;
    for(var i = data.log.length - 1; i >= 0; i--){ if(data.log[i].c === k){ li = i; break; } }
    if(li < bi){ bi = li; best = k; }
  });
  return best || list[0] || 'A';
}
function rounds(){ return TIMES.filter(function(t){ return t.min === sel.time; })[0].rounds; }
function totalSecs(r){ return READY + r * 4 * WORK + (r * 4 - 1) * REST; }
