/* PRODUCTION DASHBOARD STARTS FROM ORTHOFI (11/12/2026).

   Heather: "This starts number is an estimation from when we first started. Now that we have OrthoFi API, could we make
   it the real number? I had the OM in Hobbs asking why Home Brace said 7 starts but they had 9." The dashboard's starts
   were worked out from production (her book's "Current # of Starts Ahead or Behind" = production ahead/behind ÷ average
   case fee). Now a month's starts = OrthoFi's Starts report count - every contract signed that month, every treatment
   type - the Monthly Report's New starts rule (orthofi.js ways().starts, way stt.all), from the month that rule began
   (orthofi.js AUTO.starts.since, November 2026). Earlier months keep the estimate.

   NO MEDICAID STARTS (Heather 11/12: "let's do only starts from Orthofi. We do count the medicaid dollars toward the
   overall goal but not toward their bonus"). OrthoFi has no Medicaid starts, and the card's goal is already the
   private-pay one (the Non-Medicaid per-day row on Medicaid tabs), so goals don't change.

   Asked by the dashboard itself (production only): up to date through the day, nothing written to SharePoint. Answers
   are totals per office, kept on the device: ph_ofstarts_<YYYY-MM> {at, by:{office:n}} - this month fresh 30 minutes, a
   finished month 12 hours. OrthoFi slow or down = the older kept answer, else the estimate stays (labelled). The offices
   are the OrthoFi location map's (orthofi.html), so a new office or a new year needs no change here. */
(function(global){
  'use strict';
  var KEY = 'ph_ofstarts_', NOW_FRESH = 30 * 60 * 1000, OLD_FRESH = 12 * 60 * 60 * 1000, AT_ONCE = 3;
  var MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function OF(){ return global.PH_ORTHOFI; }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function since(){
    var a = OF() && OF().AUTO && OF().AUTO.starts && OF().AUTO.starts.since;
    return (a && a.length === 2) ? a[0] + '-' + pad(a[1]) : '2026-11';
  }
  function todayYM(){
    try{ if(global.PH && global.PH.centralNow) return global.PH.centralNow().date.slice(0, 7); }catch(_){}
    var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }

  /* The months of `year` to ask OrthoFi for: from the rule's first month, up to this month. */
  function monthsFor(year, today){
    var out = [], from = since(), y = +year;
    for(var m = 1; m <= 12; m++){ var ym = y + '-' + pad(m); if(ym >= from && ym <= today) out.push(ym); }
    return out;
  }
  function fresh(entry, ym, today, now){
    if(!entry || !entry.at || !entry.by) return false;
    var age = (now || Date.now()) - entry.at;
    return age >= 0 && age < (ym === today ? NOW_FRESH : OLD_FRESH);
  }
  /* The Monthly Report's own count (way stt.all) - one rule for both pages. */
  function countFor(answer, ids){
    if(!answer || !answer.by || !OF() || !OF().ways) return null;
    var w = ((OF().ways({stt:answer}, ids) || {}).starts || []).filter(function(x){ return x.way === 'stt.all'; })[0];
    return (w && typeof w.v === 'number' && isFinite(w.v)) ? w.v : null;
  }
  /* OrthoFi's count over the estimate, month by month; marked so the card can say where it came from. */
  function apply(offices, year, counts){
    var n = 0;
    Object.keys(counts || {}).forEach(function(ym){
      if(ym.slice(0, 4) !== String(year)) return;
      var i = +ym.slice(5, 7) - 1, by = counts[ym] || {};
      (offices || []).forEach(function(o){
        var v = by[o.n]; if(typeof v !== 'number' || !isFinite(v)) return;
        if(!Array.isArray(o.sAct)) o.sAct = Array(12).fill(0);
        if(!Array.isArray(o.sOfi)) o.sOfi = Array(12).fill(false);
        o.sAct[i] = v; o.sOfi[i] = true; n++;
      });
    });
    return n;
  }
  /* Sandbox: made-up numbers, never OrthoFi - only marked, so the card's words can be seen. */
  function markDemo(offices, year, today){
    monthsFor(year, today || todayYM()).forEach(function(ym){
      var i = +ym.slice(5, 7) - 1;
      (offices || []).forEach(function(o){ if(!Array.isArray(o.sOfi)) o.sOfi = Array(12).fill(false); o.sOfi[i] = true; });
    });
  }
  function span(list){
    if(!list.length) return '';
    var run = list.every(function(v, k){ return k === 0 || v === list[k - 1] + 1; });
    if(list.length === 1) return MO[list[0]];
    return run ? MO[list[0]] + '–' + MO[list[list.length - 1]] : list.map(function(i){ return MO[i]; }).join(', ');
  }
  /* What the starts card says under its number. */
  function label(flags, L){
    var on = [], off = [];
    (L || []).forEach(function(i){ ((flags && flags[i]) ? on : off).push(i); });
    if(on.length && !off.length) return 'Counted in OrthoFi';
    if(!on.length) return 'Estimated from production';
    return span(on) + ' counted in OrthoFi · ' + span(off) + ' estimated';
  }

  function kept(ym){ try{ var v = JSON.parse(global.localStorage.getItem(KEY + ym)); return (v && typeof v === 'object') ? v : null; }catch(_){ return null; } }
  function keep(ym, by, now){ try{ global.localStorage.setItem(KEY + ym, JSON.stringify({at:now, by:by})); }catch(_){} }

  /* Production: {counts:{ym:{office:n}}, errors:[...]}. Never rejects - the dashboard keeps its estimate. */
  function load(year, opts){
    opts = opts || {};
    var today = opts.todayYM || todayYM(), now = opts.now || Date.now(), months = monthsFor(year, today);
    var out = {counts:{}, errors:[]};
    if(!months.length || !OF() || !OF().plan || !OF().ask || !global.PH_STORE) return Promise.resolve(out);
    return Promise.resolve(global.PH_STORE.get('ph_orthofi')).catch(function(){ return null; }).then(function(rec){
      var map = OF().cleanMap(rec), offices = {};
      Object.keys(map.map).forEach(function(id){ var o = map.map[id]; if(o) offices[o] = OF().locsOf(map, o); });
      var names = Object.keys(offices);
      if(!names.length) return out;
      var locs = names.reduce(function(a, o){ return a.concat(offices[o]); }, []);
      var queue = months.slice();
      function one(ym){
        var had = kept(ym);
        if(fresh(had, ym, today, now)){ out.counts[ym] = had.by; return Promise.resolve(); }
        var q = OF().plan(+ym.slice(0, 4), +ym.slice(5, 7)).filter(function(x){ return x.id === 'stt'; })[0];
        if(!q){ out.errors.push(ym + ': no starts list'); return Promise.resolve(); }
        return Promise.resolve().then(function(){ return OF().ask(Object.assign({ask:'sum', locs:locs}, q)); }).then(function(ans){
          var by = {};
          names.forEach(function(o){ var v = countFor(ans, offices[o]); if(v !== null) by[o] = v; });
          if(!Object.keys(by).length) throw new Error('OrthoFi sent no starts');
          keep(ym, by, now); out.counts[ym] = by;
        }).catch(function(e){
          out.errors.push(ym + ': ' + ((e && e.message) || e));
          if(had && had.by) out.counts[ym] = had.by;                 // older, but OrthoFi's own count
        });
      }
      function worker(){ var ym = queue.shift(); return ym ? one(ym).then(worker) : Promise.resolve(); }
      var ws = []; for(var k = 0; k < Math.min(AT_ONCE, months.length); k++) ws.push(worker());
      return Promise.all(ws).then(function(){ return out; });
    }).catch(function(e){ out.errors.push(String((e && e.message) || e)); return out; });
  }

  global.PH_STARTSOFI = {KEY:KEY, since:since, monthsFor:monthsFor, fresh:fresh, countFor:countFor, apply:apply, markDemo:markDemo, label:label, load:load};
  if(typeof module !== 'undefined' && module.exports) module.exports = global.PH_STARTSOFI;
})(typeof window !== 'undefined' ? window : globalThis);
