/* SELENE'S NEW-PATIENT FUNNEL (21/12/2026) - the rules behind TC Tracker -> Numbers -> "New patient funnel".

   Selene asked for, per office and per month: new patient leads, consults scheduled, consults completed, treatment
   starts, lead -> consult % and lead -> start % - filled in by themselves. Cory agreed where each comes from:
     leads      Practice Beacon (calls and web forms from people who aren't patients yet). NOT CONNECTED YET: the slot is
                there and empty ("Coming from Practice Beacon") - never a typed box (Cory doesn't want extra boxes).
     scheduled  OrthoFi business health scheduledNewPatientExam  (orthofi.js ways npe 'bh.scheduled')
     completed  OrthoFi business health keptNewPatientExam       (orthofi.js ways npe 'bh.kept')
     starts     the Monthly Report's New starts - the number that page shows for the office and month (OrthoFi-filled or
                corrected there). A month the Monthly Report hasn't filled yet: OrthoFi's count by the very same rule
                (orthofi.js PROVEN starts 'stt.all'), which is what the Monthly Report puts in at its next fill.
     TWO FUNNELS (Cory 27/12/2026: "go with your version"): most new patients come from a dentist, a friend or family and never
     were a lead, so OrthoFi's consults over Practice Beacon's leads went past 100%. So the LEADS are followed on their own, all
     the way, in Practice Beacon: leads -> booked a consult (or got further) -> started; and ALL new patients stand beside them
     from OrthoFi: scheduled -> completed -> starts.
     rates      booked / leads and won (the leads who started) / leads - blank (never 0%) while leads are blank.
   MEDICAID (corrected 21/12/2026, Selene): Medicaid patients DO show up in OrthoFi - their new patient paperwork is there
   (nobody types into OrthoFi - Cory). OrthoFi's business health scheduled/kept count its "New" exam type only (checked 21/12: equal to the exam
   list's New exams in 15 of 16 office-months, Nov + Dec; the other one off by one), so a Medicaid exam that shows as "Observation" is not counted and one
   that shows as "New" is (in scheduled; in completed only if marked kept). OrthoFi's exam rows carry no Medicaid, insurance
   or payer field, so Home-Brace can't take them out. The TC Tracker's own Medicaid consults are not added. Starts: OrthoFi
   has no Medicaid starts (Heather).

   From the month the Monthly Report's OrthoFi starts begin (orthofi.js AUTO.starts.since - November 2026), so a new
   year or office needs no change here: offices come from the OrthoFi location map (orthofi.html). Totals only - OrthoFi
   never sends a patient (api-push/orthofi). Nothing is written anywhere. */
(function(global){
  'use strict';
  function OF(){ return global.PH_ORTHOFI; }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function since(){
    var a = OF() && OF().AUTO && OF().AUTO.starts && OF().AUTO.starts.since;
    return (a && a.length === 2) ? a[0] + '-' + pad(a[1]) : '2026-11';
  }
  /* a month the funnel shows: from `since` up to this month */
  function covered(ym, today){ return typeof ym === 'string' && ym >= since() && ym <= today; }
  function num(v){ return (typeof v === 'number' && isFinite(v)) ? v : null; }
  function way(list, w){ var x = (list || []).filter(function(z){ return z.way === w; })[0]; return x ? num(x.v) : null; }

  /* OrthoFi's answers for the month ({bh, stt}) -> one office's numbers, through orthofi.js's own ways */
  function fromAnswers(answers, ids){
    var W = (OF() && OF().ways) ? OF().ways(answers || {}, ids || []) : {};
    return {sched:way(W.npe, 'bh.scheduled'), kept:way(W.npe, 'bh.kept'), ofiStarts:way(W.starts, 'stt.all')};
  }
  /* the Monthly Report's New starts for an office and month, as that page shows it (null = empty box) */
  function monthlyStarts(rec, office, ym){
    var r = rec && rec.o && rec.o[office] && rec.o[office][String(ym).slice(5, 7)];
    var v = r && r.v ? r.v.starts : null;
    if(typeof v === 'string' && v.trim() !== '') v = +v;
    return (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.round(v) : null;
  }
  function rate(a, leads){ return (num(a) === null || !num(leads)) ? null : a / leads; }
  /* one office's row. parts = {sched, kept, ofiStarts, leads?, booked?, won?}; mStarts = the Monthly Report's number (or null).
     leads / booked / won = Practice Beacon's own leads; an office that isn't in Practice Beacon has none (null, never 0) */
  function row(office, parts, mStarts){
    var p = parts || {}, m = num(mStarts), o = num(p.ofiStarts), leads = num(p.leads);
    var starts = m !== null ? m : o;
    return {office:office, leads:leads, sched:num(p.sched), kept:num(p.kept), starts:starts,
      startsFrom:m !== null ? 'monthly' : (o !== null ? 'orthofi' : null),
      booked:num(p.booked), won:num(p.won), lc:rate(num(p.booked), leads), ls:rate(num(p.won), leads)};
  }
  /* the practice: each number added up over the offices that have it; rates from the totals */
  function total(rows){
    var T = {office:'', leads:null, booked:null, won:null, sched:null, kept:null, starts:null};
    (rows || []).forEach(function(r){ ['leads', 'booked', 'won', 'sched', 'kept', 'starts'].forEach(function(k){ if(num(r[k]) !== null) T[k] = (T[k] || 0) + r[k]; }); });
    T.lc = rate(T.booked, T.leads); T.ls = rate(T.won, T.leads);
    return T;
  }
  /* THE REAL FUNNEL (Cory 21/12: "Go with the real funnel"): each band as wide as its share (% of its own funnel's first band) -
     one for the leads, one for all new patients. A band is never wider than the one above it, and never NaN. */
  function shape(T){
    var t = T || {};
    var bands = function(a, b, c){ var top = num(a);
      var share = function(v, prev, fallback){ var w = (num(v) !== null && top) ? v / top * 100 : prev * fallback; return Math.min(prev, w); };
      var w2 = share(b, 100, 0.8), w3 = share(c, w2, 0.6); return [100, Math.round(w2), Math.round(w3)]; };
    var L = bands(t.leads, t.booked, t.won), A = bands(t.sched, t.kept, t.starts);
    return {leads:L[0], booked:L[1], won:L[2], sched:A[0], kept:A[1], starts:A[2]};
  }
  /* an office's history: the last n months (6) up to the month picked, oldest first - from the funnel's first month, never ahead */
  function history(ym, today, n){
    var out = [], y = +String(ym).slice(0, 4), m = +String(ym).slice(5, 7);
    for(var k = (n || 6) - 1; k >= 0; k--){ var mm = m - k, yy = y; while(mm < 1){ mm += 12; yy--; } var x = yy + '-' + pad(mm); if(covered(x, today)) out.push(x); }
    return out;
  }
  /* SANDBOX: made-up numbers, the same every time for an office and month (never OrthoFi) */
  function demo(office, ym){
    var seed = 0; (String(ym) + '|' + office).split('').forEach(function(c){ seed = (seed * 31 + c.charCodeAt(0)) >>> 0; });
    var R = function(){ seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; };
    var sched = 24 + Math.floor(R() * 40), kept = Math.round(sched * (0.6 + R() * 0.3)), st = Math.round(kept * (0.32 + R() * 0.3));
    var out = {sched:sched, kept:kept, ofiStarts:st};
    if(/LCO/.test(office)) return out;                                       // sandbox only: one office that isn't in Practice Beacon, so that state shows
    out.leads = 10 + Math.floor(R() * 36); out.booked = Math.round(out.leads * (0.25 + R() * 0.25)); out.won = Math.round(out.booked * (0.2 + R() * 0.3));
    return out;
  }

  /* PRODUCTION: {rows:{office:row}, unmapped:[offices], errors:[...], gone} for a month. Never rejects. */
  function load(ym, offices){
    var out = {rows:{}, unmapped:[], errors:[], gone:false};
    var O = OF(), S = global.PH_STORE, y = +String(ym).slice(0, 4), m = +String(ym).slice(5, 7);
    if(!O || !O.plan || !O.ask || !S) { out.errors.push('OrthoFi isn’t loaded on this page.'); return Promise.resolve(out); }
    var mkey = 'ph_monthly_' + y;
    return Promise.all([
      Promise.resolve(S.get(O.KEY)).catch(function(){ return null; }),
      Promise.resolve(S.get(mkey)).catch(function(){ return null; })
    ]).then(function(got){
      var map = O.cleanMap(got[0]), mrec = got[1];
      if(S.readFailed && S.readFailed(mkey)){ out.errors.push('The Monthly Report didn’t read - OrthoFi’s starts shown.'); mrec = null; }
      var ids = {}, locs = [];
      (offices || []).forEach(function(o){ var L = O.locsOf(map, o); if(L.length){ ids[o] = L; locs = locs.concat(L); } else out.unmapped.push(o); });
      var names = Object.keys(ids);
      if(!names.length) return out;
      var P = O.plan(y, m), ans = {};
      var qs = P.filter(function(q){ return q.id === 'bh' || q.id === 'stt'; });
      return Promise.all(qs.map(function(q){
        return Promise.resolve().then(function(){ return O.ask(Object.assign({ask:'sum', locs:locs}, q)); })
          .then(function(a){ ans[q.id] = a; }, function(e){
            if(e && (e.status === 403 || e.code === 'forbidden')) out.gone = true;
            out.errors.push(q.id + ': ' + ((e && e.message) || 'OrthoFi didn’t answer'));
          });
      })).then(function(){
        if(out.gone) return out;
        names.forEach(function(o){ out.rows[o] = row(o, fromAnswers(ans, ids[o]), monthlyStarts(mrec, o, ym)); });
        return out;
      });
    }).catch(function(e){ out.errors.push(String((e && e.message) || e)); return out; });
  }

  var api = {since:since, covered:covered, shape:shape, history:history, fromAnswers:fromAnswers, monthlyStarts:monthlyStarts, rate:rate, row:row, total:total, demo:demo, load:load};
  global.PH_FUNNEL = api;
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
