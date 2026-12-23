function $(id){ return document.getElementById(id); }
var store = {
  get: function(){ try { return JSON.parse(localStorage.getItem('shortWorkout') || '{}'); } catch(e){ return {}; } },
  set: function(v){ try { localStorage.setItem('shortWorkout', JSON.stringify(v)); } catch(e){} }
};

var data = store.get();
if(!data.log) data.log = [];
if(!data.pref) data.pref = {};
if(!data.have) data.have = {};
if(!data.prep) data.prep = [];
function save(){ data.mt = Date.now(); store.set(data); cloudPush(); }
function dayStart(d){ var x = new Date(d); x.setHours(0,0,0,0); return x.getTime(); }

var fType = 'all', showAll = false;
var sel = { time: 10, circuit: null };
var cur = null;
var run = null, timer = null, audio = null, wake = null;

function weekStart(d){
  var x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - x.getDay()); return x.getTime();
}
function weekCount(){
  var ws = weekStart(new Date()), days = {};
  data.log.forEach(function(l){ if(l.t >= ws) days[dayStart(l.t)] = 1; });
  return Object.keys(days).length; /* ימים ייחודיים, לא מספר אימונים */
}
