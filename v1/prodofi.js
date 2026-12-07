/* PRODUCTION FROM ORTHOFI (07/12/2026).

   Heather (via Cory, 07/12): "Jessica and I were talking and wondering if you could make it where entering production
   happens at the close of each business day. We still give people the access to put in their own production because
   sometimes they like to see it in real time but it would be great if it did it automatically as well." Asked which
   number counts when the two differ: "Orthofi is what will count at the end of the day".

   WRITE-OFFS TOO (07/12/2026, Heather, her Clovis July + September screenshots): "Write-offs & other adjustments" = the
   Monthly Balance Sheet's Adjustments Total (AUTO.padj, way bs.adj), "the Orthofi number is the law". Same rules below.

   THE RULE: Enter Production's "TC Net Production" of an office switched on for it on the OrthoFi page ("Enter
   Production - TC Net Production", orthofi.js AUTO.tc - switched on once its numbers match) = OrthoFi's business health
   production for the month. Proven to the dollar against what the offices typed: 6 offices x Sept + Oct; live check
   07/12: 13 of 16 office-months in Nov + Dec, the other 3 typed before the day was over.
   OrthoFi has a day from about 4 AM Eastern the next morning; Home-Brace waits till 6 AM Eastern (a late night at
   OrthoFi mustn't put an old number back - 6 AM Eastern is 5 AM in Texas, before anyone works). A number typed in
   Enter Production after that is newer than OrthoFi's and stays; OrthoFi's replaces it the next morning.

   WHICH MONTHS: this month, and last month until the 5th (its last day reaches OrthoFi on the 1st). Never a month before
   AUTO.tc.since (December 2026) - the months before keep what was typed.

   WRITING: into the year's production numbers (PH_PROD.setOrthofi, one History entry per fill: "Production from
   OrthoFi"), so the Dashboard and Enter Production follow. A box someone saved while OrthoFi was being read is never
   written over. NOTHING is written when the production numbers or the OrthoFi settings didn't read, an OrthoFi list
   failed, her Excel is still the master, or the year isn't kept in Home-Brace. Her old Excel is not written (it is
   only compared since the switch - like the Schedule's days). Totals only, never a patient. */
(function(global){
  'use strict';
  var BOX = 'tc', GATE = 'ph_prodofi_at', GAP = 60 * 60 * 1000, MAX = 40, DUE = 5, HOUR = 6;
  function OF(){ return global.PH_ORTHOFI; }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  /* The OrthoFi switches that fill Enter Production (orthofi.js AUTO, page 'production'): [{k, field, since}] -
     TC Net Production (tc) and, from 07/12/2026, Write-offs & other adjustments (padj -> adj). A new one there is followed. */
  function boxes(){
    var A = (OF() && OF().AUTO) || {};
    return Object.keys(A).filter(function(k){ return A[k].page === 'production' && A[k].field; }).map(function(k){ return {k:k, field:A[k].field, since:A[k].since}; });
  }
  function boxOf(field){ var b = boxes().filter(function(x){ return x.field === (field || BOX); }); return b[0] || null; }
  function from(since){ return since ? since[0] * 12 + since[1] - 1 : -Infinity; }

  /* When OrthoFi last had a new day: 6 AM New York time today, or yesterday's before it is 6 there. */
  function refreshAt(now){
    now = now || new Date();
    var p = {};
    new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'})
      .formatToParts(now).forEach(function(x){ p[x.type] = x.value; });
    var here = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    var off = here - Math.floor(now.getTime() / 60000) * 60000;                 // New York's clock minus UTC
    var t = Date.UTC(+p.year, +p.month - 1, +p.day, HOUR, 0) - off;
    if(t > now.getTime()) t -= 86400000;
    return new Date(t);
  }

  /* The months a fill looks at: [{y, m}] (m = 0..11) - this month, and last month until the 5th; none before since [y, month]. */
  function months(today, since){
    var y = +today.slice(0, 4), m = +today.slice(5, 7) - 1, d = +today.slice(8, 10), out = [{y:y, m:m}];
    if(d <= DUE) out.unshift(m === 0 ? {y:y - 1, m:11} : {y:y, m:m - 1});
    return out.filter(function(x){ return x.y * 12 + x.m >= from(since); });
  }
  /* Does OrthoFi fill this box (field) in this month at all (on or after its since)? For Enter Production's note. */
  function fillsMonth(y, m, field){ var b = boxOf(field); return !!b && y * 12 + m >= from(b.since); }

  /* The offices switched on for a box (AUTO key, default TC Net Production) with an OrthoFi location. */
  function officesOn(map, k){
    var O = OF(); if(!O) return [];
    var m = O.cleanMap(map);
    return (m.auto[k || BOX] || []).filter(function(o){ return O.locsOf(m, o).length; });
  }

  /* A change's month from its cell: January = column B (prodstore cellFor). */
  function monthOfCell(cell){
    var r = /^([A-Z]+)\d+$/.exec(cell || ''), n = 0; if(!r) return -1;
    for(var i = 0; i < r[1].length; i++) n = n * 26 + r[1].charCodeAt(i) - 64;
    return n - 2;
  }
  /* The last change to an office's box (field, default TC Net Production) for a month, from the year's History (newest
     first): {how, at, by}. */
  function lastChange(log, tab, m, field){
    var f = field || BOX;
    for(var i = 0; i < (log || []).length; i++){
      var e = log[i] || {}, cs = e.changes || [];
      for(var j = 0; j < cs.length; j++){
        var c = cs[j]; if(c && c.field === f && c.tab === tab && monthOfCell(c.cell) === m) return {how:(e.from || {}).how || '', at:e.at || '', by:(e.from || {}).by || ''};
      }
    }
    return null;
  }

  /* The changes one year needs for one box: [{office, month, field, from, to, only}].
     want = {office:{m: OrthoFi's amount}}; book = dashboardData(y).offices; log = the year's History; tabs = {office: tab};
     cut = OrthoFi's last new day (ISO) - a number typed after it stays until the next one; field default 'tc'. */
  function changesFor(want, book, log, tabs, cut, field){
    var f = field || BOX, out = [], num = function(v){ return (v === '' || v == null || !isFinite(+v)) ? null : +v; };
    Object.keys(want || {}).forEach(function(o){
      var b = (book || {})[o]; if(!b || !tabs[o]) return;
      Object.keys(want[o]).forEach(function(k){
        var m = +k, to = want[o][k]; if(to == null || !isFinite(to)) return;
        to = Math.round(to * 100) / 100;
        var had = num((b[f] || [])[m]);
        if(had !== null && Math.abs(had - to) < 0.005) return;                 // already OrthoFi's
        if(had === null && to === 0) return;                                    // nothing either side
        var last = lastChange(log, tabs[o], m, f);
        if(last && last.how === 'enter' && last.at >= cut) return;              // typed since OrthoFi's last new day: stays till tomorrow
        out.push({office:o, month:m, field:f, from:had, to:to, only:had});
      });
    });
    return out;
  }

  /* OrthoFi's amounts for one month: on = {AUTO key: [offices]} -> {office: {field: amount}}. Only the lists those
     boxes need, for those offices' locations. A failed list rejects (nothing written). */
  function ask(map, on, y, m){
    var O = OF(), M = O.cleanMap(map), keys = Object.keys(on).filter(function(k){ return on[k].length; }), locs = [], lists = {}, ans = {};
    keys.forEach(function(k){ O.AUTO[k].lists.forEach(function(l){ lists[l] = 1; }); on[k].forEach(function(o){ locs = locs.concat(O.locsOf(M, o)); }); });
    locs = locs.filter(function(x, i){ return locs.indexOf(x) === i; });
    var P = O.plan(y, m + 1).filter(function(p){ return lists[p.id]; });
    return P.reduce(function(chain, p){
      return chain.then(function(){ return O.ask(Object.assign({ask:'sum', locs:locs}, p)).then(function(a){ ans[p.id] = a; }); });
    }, Promise.resolve()).then(function(){
      var out = {};
      keys.forEach(function(k){ on[k].forEach(function(o){
        var v = O.autoParts(ans, O.locsOf(M, o), [k])[k]; if(v != null && isFinite(v)) (out[o] = out[o] || {})[O.AUTO[k].field] = v; }); });
      return out;
    });
  }

  function todayHere(){
    try{ if(global.PH && global.PH.centralNow) return global.PH.centralNow().date; }catch(_){}
    var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  /* Whose visit fills it in: anyone who can change production numbers, or an admin (live only). */
  function mayWrite(){
    var P = global.PH; if(!P || !P.isLive || !P.isLive()) return false;
    try{ return !!((P.isAdmin && P.isAdmin()) || (P.atLeast && P.atLeast('production', 'edit'))); }catch(_){ return false; }
  }

  /* Look, and (unless dry) write. Resolves {skipped} or {months:[{y, m, changes|skipped}], wrote:n}.
     Once per OrthoFi day for the whole practice: DONE = {done: that day's refreshAt, at, by, wrote} - the first visit
     after OrthoFi has a new day fills, the others only read that it's done (a typed number stays till the next day). */
  var running = null, DONE = 'ph_prodofi';
  function sync(opts){
    opts = opts || {};
    if(running) return running;
    var S = global.PH_STORE, PROD = global.PH_PROD, O = OF(), WB = global.PH_WB;
    if(!S || !PROD || !O || !WB || !PROD.setOrthofi) return Promise.resolve({skipped:'not loaded'});
    if(!opts.dry && !mayWrite()) return Promise.resolve({skipped:'not allowed'});
    if(!opts.dry && !opts.force){
      var was = 0; try{ was = +global.localStorage.getItem(GATE) || 0; }catch(_){}
      if(Date.now() - was < GAP) return Promise.resolve({skipped:'recently'});
    }
    var today = opts.today || todayHere(), cut = refreshAt(opts.now).toISOString();
    var gate = function(){ if(!opts.dry){ try{ global.localStorage.setItem(GATE, String(Date.now())); }catch(_){} } };
    running = Promise.all([PROD.mode(), PROD.index(), S.get(O.KEY), S.get(DONE)]).then(function(r){
      var mode = r[0], idx = r[1], map = r[2], done = r[3];
      if(!mode || mode.source !== 'homebrace'){ gate(); return {skipped:'excel is the master'}; }
      if(S.readFailed && (S.readFailed(PROD.INDEX) || S.readFailed('ph_prod_mode') || S.readFailed(O.KEY) || S.readFailed(DONE))) return {skipped:'not read'};
      if(!opts.dry && !opts.force && done && done.done === cut){ gate(); return {skipped:'done today'}; }
      var B = boxes(), on = {};
      B.forEach(function(b){ on[b.k] = officesOn(map, b.k); });
      if(!B.some(function(b){ return on[b.k].length; })){ gate(); return {skipped:'no office switched on'}; }
      var first = Math.min.apply(null, B.map(function(b){ return from(b.since); }));
      var years = (idx && idx.years) || {}, out = {months:[], wrote:0};
      return months(today, null).filter(function(q){ return q.y * 12 + q.m >= first; }).reduce(function(chain, q){
        return chain.then(function(){
          if(!years[q.y]){ out.months.push({y:q.y, m:q.m, skipped:'year not kept'}); return; }
          var now = {}; B.forEach(function(b){ now[b.k] = q.y * 12 + q.m >= from(b.since) ? on[b.k] : []; });   // a box that starts later: not yet
          return ask(map, now, q.y, q.m).then(function(amounts){
            return Promise.all([PROD.dashboardData(q.y), PROD.log(q.y)]).then(function(r2){
              var list = [];
              B.forEach(function(b){
                var want = {}, tabs = {};
                now[b.k].forEach(function(o){ var v = (amounts[o] || {})[b.field]; if(v == null) return; want[o] = {}; want[o][q.m] = v; tabs[o] = WB.TABS[o]; });
                list = list.concat(changesFor(want, r2[0].offices || {}, r2[1], tabs, cut, b.field));
              });
              out.months.push({y:q.y, m:q.m, changes:list});
              if(opts.dry || !list.length) return;
              if(list.length > MAX) throw new Error(list.length + ' production amounts would change at once - nothing written.');
              return PROD.setOrthofi(q.y, list).then(function(res){ out.wrote += ((res && res.changes) || []).length; });
            });
          });
        });
      }, Promise.resolve()).then(function(){
        if(opts.dry) return out;
        gate();
        var P = global.PH, by = ''; try{ by = (P && P.name && P.me) ? (P.name(P.realMe ? P.realMe() : P.me()) || '') : ''; }catch(_){}
        return S.update(DONE, function(){ return {done:cut, at:new Date().toISOString(), by:String(by).slice(0, 120), wrote:out.wrote}; })
          .then(function(){ return out; }, function(){ return out; });
      });
    }).then(function(x){ running = null; return x; }, function(e){ running = null; throw e; });
    return running;
  }

  /* For Enter Production: the offices switched on and the year's History -> note(). Resolves null if it can't tell. */
  function state(y){
    var S = global.PH_STORE, PROD = global.PH_PROD, O = OF();
    if(!S || !PROD || !O) return Promise.resolve(null);
    return Promise.all([S.get(O.KEY), PROD.log ? PROD.log(y) : []]).then(function(r){
      var on = {}; boxes().forEach(function(b){ on[b.field] = officesOn(r[0], b.k); });
      return {on:on, log:r[1] || [], cut:refreshAt().toISOString()};
    }).catch(function(){ return null; });
  }
  /* What Enter Production says under a box (field, default TC Net Production): null (typed as before), or
     {kind:'orthofi'|'typed'|'every', at, by}. st.on = {field: [offices switched on]}. */
  function note(st, office, tab, y, m, field){
    var f = field || BOX;
    if(!st || !st.on || (st.on[f] || []).indexOf(office) < 0 || !fillsMonth(y, m, f)) return null;
    var last = lastChange(st.log, tab, m, f);
    if(last && last.how === 'orthofi') return {kind:'orthofi', at:last.at};
    if(last && last.how === 'enter' && last.at >= st.cut) return {kind:'typed', at:last.at, by:last.by};
    return {kind:'every'};
  }

  global.PH_PRODOFI = {BOX:BOX, DUE:DUE, boxes:boxes, refreshAt:refreshAt, months:months, fillsMonth:fillsMonth, officesOn:officesOn, monthOfCell:monthOfCell,
    DONE:DONE, lastChange:lastChange, changesFor:changesFor, sync:sync, state:state, note:note, mayWrite:mayWrite,
    soon:function(){ try{ global.localStorage.removeItem(GATE); }catch(_){} }};
  if(typeof module !== 'undefined' && module.exports) module.exports = global.PH_PRODOFI;
})(typeof window !== 'undefined' ? window : globalThis);
