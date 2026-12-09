/* IMPORT GOALS FROM A SPREADSHEET - Admin -> Production data -> Plan the year.

   09/12/2026. Leadership built "2027 Production Goals" outside Home-Brace, and "Upload a changed layout" only
   takes the production workbook's own layout. Cory: "make the excel upload on Home-Brace be a bit intelligent
   even if layout changes a bit" ... "if things don't match walk them through to match it". Mock-up approved
   ("build it", 09/12/2026); this is it.

   It reads a spreadsheet by its WORDS, not its layout:
     - a table is a row with the 12 months across it; the offices are the column whose names look like
       Home-Brace's offices (the year's own list, so a 9th office works too); the words beside them name the rows;
     - one-number-per-office tables (the case fee) are a heading row over a column of office names;
     - totals ("All locations", "... Combined") are skipped; a name it can't place is ASKED, with a best guess.
       Once answered, the same office spelled another way in another tab ("Legacy FOLC", "Legacy FLCO",
       "FOLC" - all in their 2027 file) is found too;
     - goal, stretch goal and case fee: a guess from the row's words and the year, shown with the file's own
       numbers, and said yes to (or another row picked) by the person;
     - production days are NEVER taken from a file: the Schedule decides them (Cory, 09/12/2026). Where the
       file's days differ, it says so - nothing more.
   Saving is Plan the year's own save (prodstore planSave), office by office: one History entry each, with
   Undo. A month's goal from the file is a dollar goal typed over her formula, which stays underneath; a month
   already equal to the file is left exactly as it is (importing the same file twice changes nothing).
   MEDICAID offices: the file has one goal (TC + Medicaid). The total is kept exactly, the Medicaid goal keeps
   its share of the goal as it is now, and the TC goal is the rest - split(), one place to change if Heather
   wants it another way (asked 09/12/2026).
   Answers are remembered for next year's file (PH_STORE 'ph_prod_import'), the year in row names as {Y}.

   The reading and matching work in node too (test/goalsimport.test.js). */
(function(global){
  'use strict';
  var MON3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var MONTH = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var MWORDS = [['jan','january'],['feb','february'],['mar','march'],['apr','april'],['may'],['jun','june'],['jul','july'],['aug','august'],['sep','sept','september'],['oct','october'],['nov','november'],['dec','december']];
  var MEMKEY = 'ph_prod_import';
  var B = function(){ return global.PH_BOOK; };
  var P = function(){ return global.PH_PROD; };
  var esc = function(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var has = function(o, k){ return Object.prototype.hasOwnProperty.call(o, k); };

  /* ------------------------------------------------------------------ words */
  function norm(s){ return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function toks(s){ var n = norm(s); return n ? n.split(' ') : []; }
  function monthOf(v){ if(typeof v !== 'string') return -1; var n = norm(v); for(var i = 0; i < 12; i++) if(MWORDS[i].indexOf(n) >= 0) return i; return -1; }
  var TOTAL = /\b(total|totals|combined|all locations|all offices|all practices|grand total|overall)\b/;
  function isTotal(s){ return TOTAL.test(norm(s)); }
  var GENERIC = /^(location|locations|office|offices|metric|metrics|series|name|names|clinic|clinics|site|sites|row|rows)$/;
  function isNum(v){ return typeof v === 'number' && isFinite(v); }
  function isErr(v){ return typeof v === 'string' && /^#(REF!|DIV\/0!|VALUE!|NAME\?|N\/A|NUM!|NULL!)$/.test(v); }
  function r2(v){ return Math.round(v * 100) / 100; }
  function yearsIn(s){ return (String(s).match(/\b20\d\d\b/g) || []).map(Number); }
  function word(label, w){ return (' ' + norm(label) + ' ').indexOf(' ' + w + ' ') >= 0; }
  function yearless(label, year){ return norm(String(label).split(String(year)).join(' yyyy ')); }
  /* Two words the same, or the same letters typed in another order ("FOLC" / "FLCO"), or one letter off. */
  function sameWord(a, b){
    if(a === b) return true;
    if(a.length < 3 || b.length < 3) return false;
    if(a.length === b.length && a.split('').sort().join('') === b.split('').sort().join('')) return true;
    if(Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, d = 0;
    while(i < a.length && j < b.length){ if(a[i] === b[j]){ i++; j++; continue; } if(++d > 1) return false;
      if(a.length > b.length) i++; else if(b.length > a.length) j++; else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function inWords(w, list){ return list.some(function(x){ return sameWord(w, x); }); }
  function covers(small, big){ return small.length > 0 && small.every(function(w){ return inWords(w, big); }); }

  /* ------------------------------------------------------------------ offices */
  function namesOf(o, tabs){ var out = [norm(o)]; if(tabs && tabs[o] && out.indexOf(norm(tabs[o])) < 0) out.push(norm(tabs[o])); return out; }
  function sameOffice(label, offices, tabs){ var n = norm(label); for(var i = 0; i < offices.length; i++) if(namesOf(offices[i], tabs).indexOf(n) >= 0) return offices[i]; return null; }
  function closeOffices(label, offices, tabs){
    var t = toks(label);
    return offices.filter(function(o){ return namesOf(o, tabs).some(function(nm){ var ot = nm.split(' '); return covers(ot, t) || covers(t, ot); }); });
  }
  function shared(label, o){ var t = toks(label); return toks(o).filter(function(x){ return inWords(x, t); }).length; }
  function officeLike(v, offices){ return typeof v === 'string' && !isErr(v) && (isTotal(v) || offices.some(function(o){ return shared(v, o) > 0; })); }

  /* The file's names against Home-Brace's offices. mem: {normalised name: office | '' (skip)} from last time. */
  function matchOffices(labels, offices, tabs, mem){
    mem = mem || {};
    var out = labels.map(function(l){
      var k = norm(l);
      if(has(mem, k) && (mem[k] === '' || offices.indexOf(mem[k]) >= 0)) return {label:l, to:mem[k], how:'remembered'};
      var s = sameOffice(l, offices, tabs); if(s) return {label:l, to:s, how:'same'};
      if(isTotal(l)) return {label:l, to:'', how:'total'};
      var c = closeOffices(l, offices, tabs); if(c.length === 1) return {label:l, to:c[0], how:'close'};
      return {label:l, to:null, how:'ask'};
    });
    // one office, one name: a close match to an office another name already has is asked instead
    var taken = {};
    out.forEach(function(m){ if((m.how === 'same' || m.how === 'remembered') && m.to) taken[m.to] = 1; });
    out.forEach(function(m){ if(m.how !== 'close') return; if(taken[m.to]){ m.to = null; m.how = 'ask'; } else taken[m.to] = 1; });
    out.forEach(function(m){ if(m.how !== 'ask') return;
      var best = null, bs = 0; offices.forEach(function(o){ if(taken[o]) return; var s = shared(m.label, o); if(s > bs){ bs = s; best = o; } });
      m.guess = best; });
    return out;
  }
  /* Any name in the file -> the office (or '' = skip, undefined = can't tell). A: answers by normalised name. */
  function resolve(label, A, offices, tabs){
    var n = norm(label); if(!n) return undefined;
    if(has(A, n)) return A[n];
    var t = toks(label), best = [], bl = 0;
    Object.keys(A).forEach(function(k){ var kt = k.split(' ');
      if(!(covers(kt, t) || covers(t, kt))) return;
      var l = Math.min(kt.length, t.length); if(l > bl){ bl = l; best = [k]; } else if(l === bl) best.push(k); });
    if(best.length === 1) return A[best[0]];
    if(best.length > 1){ var to = best.map(function(k){ return A[k]; }); if(to.every(function(x){ return x === to[0]; })) return to[0]; }
    var s = sameOffice(label, offices, tabs); if(s) return s;
    if(isTotal(label)) return '';
    var c = closeOffices(label, offices, tabs); return c.length === 1 ? c[0] : undefined;
  }

  /* ------------------------------------------------------------------ reading the file */
  /* -> {tabs, series:[{tab,row,office,label,values[12]}], singles:[{tab,row,col,office,label,value}]}.
     Values are what Excel saved; a formula without a saved value is worked out. Errors (#DIV/0!) are kept as text. */
  function scan(book, offices){
    var out = {tabs:book.names.slice(), series:[], singles:[]}, ev = null;
    book.names.forEach(function(tab){
      var cs = book.sheets[tab].cells, G = {};
      Object.keys(cs).forEach(function(a){
        var m = /^([A-Z]+)(\d+)$/.exec(a); if(!m) return;
        var c = cs[a], v = c.v;
        if(c.f != null && (v === '' || v == null)){ if(!ev) ev = B().evaluate(book); v = ev.value(tab, a); }
        if(typeof v === 'string') v = v.replace(/\s+/g, ' ').trim();
        if(v === '' || v == null || typeof v === 'boolean') return;
        (G[+m[2]] = G[+m[2]] || {})[B().colNum(m[1])] = v;
      });
      var rows = Object.keys(G).map(Number).sort(function(a, b){ return a - b; });
      var colsOf = function(r){ return Object.keys(G[r] || {}).map(Number).sort(function(a, b){ return a - b; }); };
      var isText = function(v){ return typeof v === 'string' && !isErr(v); };
      var textCols = function(r){ return colsOf(r).filter(function(c){ return isText(G[r][c]); }); };
      var numCount = function(r){ return colsOf(r).filter(function(c){ return isNum(G[r][c]); }).length; };
      var like = function(r, c){ return officeLike((G[r] || {})[c], offices); };
      // 1. tables with the 12 months across
      var heads = [];
      rows.forEach(function(r){
        var cols = [], n = 0;
        colsOf(r).forEach(function(c){ var i = monthOf(G[r][c]); if(i >= 0 && cols[i] == null){ cols[i] = c; n++; } });
        if(n === 12 && cols.every(function(c, i){ return !i || c > cols[i - 1]; })) heads.push({row:r, cols:cols});
      });
      var headAt = {}; heads.forEach(function(h){ headAt[h.row] = 1; });
      heads.forEach(function(h, hi){
        var end = hi + 1 < heads.length ? heads[hi + 1].row : Infinity, body = rows.filter(function(r){ return r > h.row && r < end; });
        var left = {}; body.forEach(function(r){ textCols(r).forEach(function(c){ if(c < h.cols[0]) (left[c] = left[c] || []).push(r); }); });
        var lc = Object.keys(left).map(Number).sort(function(a, b){ return a - b; });
        var score = function(c){ return left[c].filter(function(r){ return like(r, c); }).length; };
        var oc = null; lc.forEach(function(c){ if(score(c) > 0 && (oc == null || score(c) > score(oc))) oc = c; });
        if(oc == null) return;
        var mc = null; lc.forEach(function(c){ if(c !== oc && (mc == null || left[c].length > left[mc].length)) mc = c; });
        var title = mc == null ? tableTitle(G, rows, h, isText) : '';
        var cur = null;
        body.forEach(function(r){
          if(isText(G[r][oc])) cur = G[r][oc];
          var vals = h.cols.map(function(c){ var v = G[r][c]; return isNum(v) || isErr(v) ? v : null; });
          if(!cur || !vals.some(function(v){ return v != null; })) return;
          var label = mc != null ? G[r][mc] : title; if(!isText(label)) return;
          out.series.push({tab:tab, row:r, office:cur, label:label, values:vals});
        });
      });
      // 2. one number per office: a row of headings over a column of office names
      rows.forEach(function(r, ri){
        if(headAt[r]) return;
        var tc = textCols(r); if(tc.length < 2 || numCount(r)) return;
        var oc = null; tc.forEach(function(c){ if(oc == null && rows.slice(ri + 1, ri + 14).filter(function(q){ return like(q, c); }).length >= 2) oc = c; });
        if(oc == null) return;
        var hc = tc.filter(function(c){ return c !== oc; }), last = r;
        for(var i = ri + 1; i < rows.length; i++){
          var q = rows[i]; if(headAt[q] || q - last > 4) break;
          if(!isText(G[q][oc])) continue;
          if(!like(q, oc) && textCols(q).length >= 2 && !numCount(q)) break;      // the next table's headings
          last = q;
          hc.forEach(function(c){ var v = G[q][c]; if(isNum(v) || isErr(v)) out.singles.push({tab:tab, row:q, col:c, office:G[q][oc], label:G[r][c], value:v}); });
        }
      });
    });
    return out;
  }
  function tableTitle(G, rows, h, isText){
    var own = Object.keys(G[h.row]).map(Number).sort(function(a, b){ return a - b; }).filter(function(c){ return c < h.cols[0] && isText(G[h.row][c]) && !GENERIC.test(norm(G[h.row][c])); });
    if(own.length) return G[h.row][own[0]];
    var above = rows.filter(function(r){ return r < h.row && r >= h.row - 4; }).reverse();
    for(var i = 0; i < above.length; i++){
      var cs = Object.keys(G[above[i]]).map(Number).sort(function(a, b){ return a - b; });
      if(cs.length && cs.every(function(c){ return isText(G[above[i]][c]); })) return G[above[i]][cs[0]];
    }
    return '';
  }
  /* The file's rows to choose from: monthly ones (goal, stretch) and one-number ones (case fee). */
  function choices(S){
    var by = {}, months = [], ones = [];
    S.series.forEach(function(s){ var k = 'm|' + s.tab + '|' + norm(s.label); if(!by[k]){ by[k] = {id:k, kind:'months', tab:s.tab, label:s.label, items:[]}; months.push(by[k]); } by[k].items.push(s); });
    S.singles.forEach(function(s){ var k = 'o|' + s.tab + '|' + norm(s.label); if(!by[k]){ by[k] = {id:k, kind:'one', tab:s.tab, label:s.label, items:[]}; ones.push(by[k]); } by[k].items.push(s); });
    return {months:months, ones:ones, byId:by};
  }
  /* The year the goals are for: the latest year in a row about goals. */
  function fileYear(S){
    var ys = [];
    S.series.forEach(function(s){ if(word(s.label, 'goal') || word(s.label, 'goals') || word(s.label, 'stretch')) ys = ys.concat(yearsIn(s.label)); });
    if(!ys.length) S.series.forEach(function(s){ ys = ys.concat(yearsIn(s.label)); });
    return ys.length ? Math.max.apply(null, ys) : null;
  }
  var KIND = {goal:'months', stretch:'months', fee:'one', days:'months'};
  function rowScore(label, year, what){
    var ys = yearsIn(label), s = 0, w = function(x){ return word(label, x); };
    if(ys.indexOf(+year) >= 0) s += 3; else if(ys.length) s -= 6;
    var perDay = /\//.test(label) || w('per') || w('day') || w('start') || w('starts');
    if(what === 'goal'){ if(!(w('goal') || w('goals')) || w('stretch')) return -99; s += 4; if(w('committed')) s += 2; if(perDay || w('baseline') || w('adjustment') || w('actual') || w('minimum')) s -= 8; }
    if(what === 'stretch'){ if(!w('stretch')) return -99; s += 6; if(w('goal')) s += 1; if(perDay || w('uplift')) s -= 8; }
    if(what === 'fee'){ if(!(w('fee') || w('fees'))) return -99; s += 5; if(w('case')) s += 2; if(w('medicaid')) s -= 8; }
    if(what === 'days'){ if(!(w('days') && w('production'))) return -99; s += 4; if(w('completed') || w('actual') || w('minimum') || w('per') || /\//.test(label)) s -= 8; }
    return s;
  }
  /* The best row for goal / stretch / fee / days: last year's answer if it's in the file, else the words. */
  function guess(C, year, what, mem){
    var list = KIND[what] === 'months' ? C.months : C.ones, rem = mem && mem.rows && mem.rows[what];
    if(rem && rem.label){ var hit = list.filter(function(c){ return c.tab === rem.tab && yearless(c.label, year) === rem.label; })[0]; if(hit) return {c:hit, remembered:true}; }
    var best = null, bs = 0;
    list.forEach(function(c){ var s = rowScore(c.label, year, what); if(s > bs){ bs = s; best = c; } });
    return best ? {c:best} : null;
  }
  function valueFor(choice, office, A, offices, tabs){
    if(!choice) return null;
    var hit = choice.items.filter(function(s){ return resolve(s.office, A, offices, tabs) === office; })[0];
    return hit ? (choice.kind === 'months' ? hit.values : hit.value) : null;
  }

  /* ------------------------------------------------------------------ into Plan the year */
  /* A Medicaid office's one goal: the total kept exactly, the Medicaid goal at its share as it is now. */
  function split(total, tcNow, mdNow, share){
    var sh = isNum(tcNow) && isNum(mdNow) && tcNow + mdNow > 0 ? mdNow / (tcNow + mdNow) : share;
    if(!isNum(sh) || sh < 0 || sh > 1) sh = 0;
    var md = r2(total * sh); return {tc:r2(total - md), md:md};
  }
  function usualShare(model){
    var t = 0, m = 0, R = model.rows;
    for(var i = 0; i < 12; i++){ var a = R.tc && R.tc.months[i].value, b = R.md && R.md.months[i].value; if(isNum(a) && isNum(b)){ t += a; m += b; } }
    if(t + m > 0) return m / (t + m);
    var lt = 0, lm = 0; (model.ly || []).forEach(function(v, j){ var x = model.lyMed && model.lyMed[j]; if(isNum(v) && isNum(x)){ lt += v; lm += x; } });
    return lt + lm > 0 ? lm / (lt + lm) : null;
  }
  /* file: {goal:[12]|null, stretch:[12]|null, fee:number|null} -> the plan for planSave. A month the file has no
     number for, or already equal to the file, is left exactly as it is. Production days are never in it. */
  function planFor(model, file){
    var R = model.rows, med = !!(model.med && R.md && R.tc), share = med ? usualShare(model) : null;
    var nul = function(){ return [null,null,null,null,null,null,null,null,null,null,null,null]; };
    var same = function(a, b){ return isNum(a) && isNum(b) && Math.abs(a - b) < 0.005; };
    var plan = {tc:nul(), md:med ? nul() : null, stretch:nul(), stretchBase:'goal'}, goalRow = med && R.total ? R.total : R.tc;
    if(file.goal && R.tc) file.goal.forEach(function(v, i){ if(!isNum(v) || same(goalRow && goalRow.months[i].value, v)) return;
      if(med){ var s = split(v, R.tc.months[i].value, R.md.months[i].value, share); plan.tc[i] = {amount:s.tc}; plan.md[i] = {amount:s.md}; }
      else plan.tc[i] = {amount:r2(v)}; });
    if(file.stretch && R.stretch) file.stretch.forEach(function(v, i){ if(isNum(v) && !same(R.stretch.months[i].value, v)) plan.stretch[i] = {amount:r2(v)}; });
    if(isNum(file.fee) && !(model.fee && same(model.fee.value, file.fee))) plan.fee = r2(file.fee);
    return plan;
  }

  /* ================================================================== the walk-through */
  var CSS = '.gi .gisteps{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 14px;padding:0;list-style:none}'+
    '.gi .gisteps li{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 13px 5px 5px;font-size:13px;font-weight:600;color:var(--soft)}'+
    '.gi .gisteps .n{width:22px;height:22px;border-radius:50%;background:#E9EEF4;color:var(--soft);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800}'+
    '.gi .gisteps li.on{border-color:var(--teal);color:var(--navy)}.gi .gisteps li.on .n{background:var(--teal);color:#fff}'+
    '.gi .gisteps li.done{cursor:pointer;color:var(--navy)}.gi .gisteps li.done .n{background:#E7F4EE;color:#1d6b45}.gi .gisteps li.done:hover{border-color:var(--teal)}'+
    '.gi h3{font-size:15.5px;margin:0 0 3px;color:var(--navy)}.gi .hint{font-size:13.5px;color:var(--soft);margin:0 0 12px;max-width:70ch}'+
    '.gi .foot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}'+
    '.gi .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}'+
    '.gi .drop{border:2px dashed #CBD5E1;border-radius:14px;padding:24px 16px;text-align:center;background:#FAFBFC}.gi .drop.over{border-color:var(--teal);background:var(--teal-soft,#E5F4F3)}'+
    '.gi .drop b{display:block;font-size:15.5px;margin-bottom:4px;color:var(--navy)}.gi .drop p{margin:0 0 12px;color:var(--soft);font-size:13.5px}'+
    '.gi .file{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:11px 13px;background:#fff}'+
    '.gi .file .ic{width:38px;height:38px;border-radius:10px;background:#E8F5EC;color:#1D7A3E;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;flex:none}'+
    '.gi .file small{display:block;color:var(--soft);font-size:12.5px}'+
    '.gi .found{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0 0}'+
    '.gi .tile{background:#F7FAFC;border:1px solid var(--line);border-radius:12px;padding:11px 13px}.gi .tile b{display:block;font-size:19px;color:var(--navy);font-variant-numeric:tabular-nums}.gi .tile span{font-size:12.5px;color:var(--soft)}'+
    '.gi .yr{display:inline-flex;gap:6px;flex-wrap:wrap}.gi .yr button{border:1px solid #D5DCE5;background:#fff;border-radius:999px;padding:5px 14px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--navy)}'+
    '.gi .yr button.on{background:var(--navy);border-color:var(--navy);color:#fff}'+
    '.gi table.map{width:100%;border-collapse:collapse;font-size:14px}.gi table.map td{padding:10px 8px;border-top:1px solid var(--line);border-bottom:0;vertical-align:middle}'+
    '.gi table.map tr:first-child td{border-top:0}.gi table.map .from{font-weight:700;width:230px;color:var(--navy)}.gi table.map .arrow{color:var(--soft);width:1%;padding:10px 12px;text-align:center}'+
    '.gi .ok{color:#15803D;font-weight:700;font-size:13.5px;white-space:nowrap}.gi .skip{color:var(--soft);font-size:13px}'+
    '.gi tr.ask td{background:#FFF5E0}.gi tr.ask td:first-child{border-radius:12px 0 0 12px}.gi tr.ask td:last-child{border-radius:0 12px 12px 0}'+
    '.gi .q{font-weight:700;color:#9A5B00;font-size:13.5px;display:block;margin-bottom:6px}'+
    '.gi .chk{display:flex;gap:8px;align-items:center;font-size:13.5px;margin-top:12px;color:var(--soft);cursor:pointer}.gi .chk input{accent-color:var(--teal)}'+
    '.gi .what{border:1px solid var(--line);border-radius:14px;padding:13px 15px;margin-bottom:10px;background:#fff}.gi .what.need{border-color:#F3D9A4;background:#FFF5E0}.gi .what.yes{border-color:#BFE3CB}.gi .what.lock{background:#F7F9FB}'+
    '.gi .what h4{font-size:14.5px;margin:0 0 2px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:var(--navy)}'+
    '.gi .what .lbl{font-size:13.5px;margin:2px 0 8px}.gi .what .lbl code{font:inherit;font-weight:700;background:#EEF2F6;border-radius:6px;padding:1px 7px}.gi .tab{color:var(--soft);font-size:12.5px;font-weight:500}'+
    '.gi .sample{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.gi .sample span{font-size:12.5px;background:#F1F5F9;border-radius:7px;padding:2px 8px;font-variant-numeric:tabular-nums}'+
    '.gi .pick{border-top:1px solid var(--line);margin-top:10px;padding-top:10px;display:grid;gap:6px}'+
    '.gi .pick label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:#fff;cursor:pointer;font-size:13.5px}.gi .pick label:hover{border-color:var(--teal)}'+
    '.gi .pick label small{display:block;color:var(--soft);font-size:12px;font-variant-numeric:tabular-nums}.gi .pick input{accent-color:var(--teal);margin-top:3px}'+
    '.gi .offs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}'+
    '.gi .off{border:1px solid #D5DCE5;background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer;color:var(--navy)}.gi .off.on{background:var(--navy);border-color:var(--navy);color:#fff}'+
    '.gi .off.saved{border-color:#BFE3CB}.gi .off .ck{color:#15803D;font-weight:800}.gi .off.on .ck{color:#8FE0AE}'+
    '.gi .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:0 0 12px}.gi .up{color:#15803D;font-weight:700}.gi .down{color:#C2410C;font-weight:700}'+
    '.gi .look{background:#FFF5E0;border:1px solid #F3D9A4;border-radius:12px;padding:11px 14px;margin:0 0 12px;color:var(--navy)}'+
    '.gi .look .lh{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#9A5B00;margin-bottom:5px}.gi .look ul{margin:0;padding-left:18px;font-size:13.5px}.gi .look li{margin:3px 0}'+
    '.gi table.g{border-collapse:collapse;width:100%;min-width:900px;font-size:12.5px;font-variant-numeric:tabular-nums}'+
    '.gi table.g th,.gi table.g td{padding:6px 7px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:top}'+
    '.gi table.g th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--soft);background:#F7F9FB;font-weight:700}'+
    '.gi table.g td:first-child,.gi table.g th:first-child{text-align:left;position:sticky;left:0;background:#fff;font-weight:600;min-width:160px;z-index:1}.gi table.g th:first-child{background:#F7F9FB}'+
    '.gi table.g tr.now td{color:var(--soft)}.gi table.g tr.new td{font-weight:700;color:var(--navy)}.gi table.g td.chg{background:#EAF6F5}'+
    '.gi table.g tr.part td{font-size:12px;color:var(--soft)}.gi table.g tr.part td:first-child{padding-left:20px;font-weight:500}.gi table.g tr.gap td{border-bottom:2px solid #D5DCE5}'+
    '.gi table.g .fd{font-size:11px;color:#9A5B00;font-weight:600}'+
    '.gi .lg2{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--soft);margin:8px 0 0}.gi .lg2 i{display:inline-block;width:12px;height:12px;border-radius:3px;background:#EAF6F5;border:1px solid #B9E1DE;vertical-align:-2px;margin-right:5px}'+
    '.gi .savedl{background:#E7F4EE;border:1px solid #BFE3CB;color:#14532D;border-radius:12px;padding:10px 14px;font-size:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;margin-top:12px}'+
    '.gi .donec{text-align:center;padding:18px 8px}.gi .donec .big{font-size:38px;line-height:1;color:#15803D}.gi .donec ul{text-align:left;display:inline-block;margin:8px 0 0;font-size:13.5px;color:var(--soft)}'+
    '@media (max-width:640px){.gi table.map .from{width:auto}.gi table.map td{display:block;border-top:0;padding:3px 8px}.gi table.map tr{display:block;border-top:1px solid var(--line);padding:8px 0}'+
    '.gi table.map tr.ask{border-radius:12px}.gi table.map .arrow{display:none}.gi .gisteps li{font-size:12.5px}}';

  var S = null, root = null, OPT = null, css = false;
  var money = function(v){ return isNum(v) ? (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US') : '—'; };
  var andList = function(a){ return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(''); };
  var sum = function(a){ return (a || []).reduce(function(s, v){ return s + (isNum(v) ? v : 0); }, 0); };
  var NEED = [{k:'goal', name:'Goal', what:'the goal for each month'}, {k:'stretch', name:'Stretch goal', what:'the stretch goal for each month'}, {k:'fee', name:'Average case fee', what:'one number per office'}];

  /* o: {years:[set-up years], year, onClose(), onSaved()} */
  function open(o){
    OPT = o || {};
    S = {step:1, year:+OPT.year || null, remember:true, ans:{}, how:{}, rows:{}, cur:null, saved:{}, skipped:{}, M:{}, PV:{}, err:'', busy:''};
  }
  function isOpen(){ return !!S; }
  function close(){ S = null; if(OPT && OPT.onClose) OPT.onClose(); }
  function paint(el){
    if(!el || !S) return;
    if(!css && global.document){ css = true; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    root = el; root.classList.add('gi');
    if(!root.__gi){ root.__gi = 1;
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('keydown', onKey);
      root.addEventListener('dragover', function(e){ var d = e.target.closest && e.target.closest('.drop'); if(!d) return; e.preventDefault(); d.classList.add('over'); });
      root.addEventListener('dragleave', function(e){ var d = e.target.closest && e.target.closest('.drop'); if(d) d.classList.remove('over'); });
      root.addEventListener('drop', function(e){ var d = e.target.closest && e.target.closest('.drop'); if(!d) return; e.preventDefault(); d.classList.remove('over');
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if(f) readFile(f); });
    }
    render();
  }
  var shownStep = 0;
  function render(){
    if(!root || !S) return;
    var h = '<div class="acts" style="justify-content:space-between;align-items:center;margin-bottom:4px"><h3 style="margin:0">Import goals from a spreadsheet</h3>'+
      '<button type="button" class="btn ghost tiny" data-gi="close"'+(S.busy ? ' disabled' : '')+'>'+(S.step === 5 ? 'Close' : 'Cancel')+'</button></div>'+
      '<p class="hint">A goals sheet made outside Home-Brace. Home-Brace reads it by its words, not its layout, and asks about anything it isn’t sure of. Nothing is saved until you press Save.</p>';
    if(S.step < 5) h += '<ol class="gisteps">'+['File', 'Offices', 'Rows', 'Check & save'].map(function(n, i){ var k = i + 1, cls = k === S.step ? 'on' : k < S.step ? 'done' : '';
      return '<li class="'+cls+'"'+(k < S.step && !S.busy ? ' data-gi="go" data-k="'+k+'" role="button" tabindex="0"' : '')+'><span class="n">'+(k < S.step ? '✓' : k)+'</span>'+n+'</li>'; }).join('')+'</ol>';
    if(S.err) h += '<div class="stat warn" style="margin-bottom:12px"><span>⚠️</span><span class="grow">'+S.err+'</span></div>';
    h += [null, step1, step2, step3, step4, doneHTML][S.step]();
    root.innerHTML = h;
    if(shownStep !== S.step){ shownStep = S.step; if(root.scrollIntoView && S.step > 1) root.scrollIntoView({block:'start', behavior:'smooth'}); }
  }

  /* ---------- 1. the file ---------- */
  function readFile(f){
    if(S.busy) return;
    S.busy = 'read'; S.err = ''; render();
    f.arrayBuffer().then(function(ab){ return B().open(new Uint8Array(ab)); }).then(function(book){
      return Promise.all([officesFor(S.year || OPT.year), loadMem()]).then(function(r){
        var offices = r[0], sc = scan(book, offices);
        if(!sc.series.length) throw new Error('Home-Brace couldn’t find the months (January to December) across a row next to office names in “'+esc(f.name)+'”. Is it the goals spreadsheet?');
        S.busy = ''; S.name = f.name; S.scan = sc; S.C = choices(sc); S.fy = fileYear(sc); S.mem = r[1] || {};
        if(S.fy && (OPT.years || []).indexOf(S.fy) >= 0) S.year = S.fy;
        S.ans = {}; S.how = {}; S.rows = {}; S.saved = {}; S.skipped = {}; S.M = {}; S.PV = {}; S.cur = null;
        return prepare();
      });
    }).then(function(){ render(); }, function(e){ S.busy = ''; S.err = esc((e && e.message) || e); render(); });
  }
  function loadMem(){ var st = global.PH_STORE; return st && st.get ? st.get(MEMKEY).catch(function(){ return null; }) : Promise.resolve(null); }
  function officesFor(year){
    return P().planModel(+year, Object.keys(global.PH_WB.TABS)[0]).then(function(m){ return m.offices; });
  }
  /* For the year chosen: the offices, the rows guessed, the names matched. Answers already given are kept. */
  function prepare(){
    return officesFor(S.year).then(function(offices){
      S.offices = offices;
      ['goal', 'stretch', 'fee', 'days'].forEach(function(k){
        var cur = S.rows[k];
        if(cur && cur.yes) return;
        var g = guess(S.C, S.year, k, S.mem);
        S.rows[k] = {id:g ? g.c.id : '', yes:false, open:false, remembered:!!(g && g.remembered)};
      });
      matchLabels();
    });
  }
  function goalChoice(){ return S.rows.goal && S.rows.goal.id ? S.C.byId[S.rows.goal.id] : null; }
  /* The names to ask about: those in the goal rows (or every monthly table when there's no goal row). */
  function labelsNow(){
    var g = goalChoice(), items = g ? g.items : S.scan.series, seen = {}, out = [];
    items.forEach(function(s){ var k = norm(s.office); if(!seen[k]){ seen[k] = 1; out.push(s.office); } });
    return out;
  }
  function matchLabels(){
    var labels = labelsNow(), fresh = labels.filter(function(l){ return !has(S.ans, norm(l)); });
    var M = matchOffices(fresh, S.offices, global.PH_WB.TABS, (S.mem && S.mem.offices) || {});
    M.forEach(function(m){ var k = norm(m.label); S.how[k] = {how:m.how, guess:m.guess || null}; if(m.to != null) S.ans[k] = m.to; });
    S.labels = labels;
  }
  function step1(){
    var h = '<div class="what" style="border:0;padding:0;margin:0"><h4>1. Choose the goals spreadsheet</h4><p class="hint">Any Excel file with the offices and the 12 months in it. It can be laid out its own way.</p>';
    if(!S.scan){
      h += '<div class="drop"><b>Drop the spreadsheet here</b><p>or</p><label class="btn" style="cursor:pointer">'+(S.busy === 'read' ? 'Reading…' : 'Choose a file…')+
        '<input type="file" accept=".xlsx,.xlsm" data-gi="file" hidden></label></div>';
    } else {
      var known = S.labels.filter(function(l){ var hw = S.how[norm(l)]; return hw && (hw.how === 'same' || hw.how === 'close' || hw.how === 'remembered'); }).length;
      var kinds = S.C.months.length + S.C.ones.length;
      h += '<div class="file"><span class="ic">XLSX</span><div style="flex:1;min-width:0"><b>'+esc(S.name)+'</b><small>'+S.scan.tabs.length+' tab'+(S.scan.tabs.length > 1 ? 's' : '')+' · '+S.scan.tabs.map(esc).join(', ')+'</small></div>'+
        '<label class="pllink" style="cursor:pointer;margin:0">Choose another<input type="file" accept=".xlsx,.xlsm" data-gi="file" hidden></label></div>'+
        '<div class="found"><div class="tile"><b>'+S.labels.length+'</b><span>names that look like offices ('+known+' match Home-Brace already)</span></div>'+
        '<div class="tile"><b>12</b><span>months, January to December</span></div>'+
        '<div class="tile"><b>'+kinds+'</b><span>kinds of rows, like goal and stretch goal</span></div></div>';
      var ys = (OPT.years || []).slice().sort();
      h += '<p style="margin:14px 0 6px;font-weight:700;font-size:14px">These goals are for</p><div class="yr">'+ys.map(function(y){ return '<button type="button" data-gi="year" data-y="'+y+'" class="'+(y === S.year ? 'on' : '')+'">'+y+'</button>'; }).join('')+'</div>';
      if(S.fy && ys.indexOf(S.fy) < 0) h += '<div class="stat warn" style="margin-top:10px"><span>⚠️</span><span class="grow">The file looks like it’s for <b>'+S.fy+'</b>, and '+S.fy+' isn’t set up in Home-Brace yet. Cancel, set up '+S.fy+' (Step 1 of Plan the year), and import it then'+(S.yearPicked ? '.' : ' - or pick the year above if the file is for one of those.')+'</span></div>';
      else if(S.fy) h += '<p class="hint" style="margin:6px 0 0">Home-Brace found “'+S.fy+'” in the file'+(S.fy !== S.year ? ' - check the year' : '')+'.</p>';
    }
    var ready = !!S.scan && !S.busy && !!S.year && !(S.fy && (OPT.years || []).indexOf(S.fy) < 0 && !S.yearPicked);
    return h + '<div class="foot"><span></span><button type="button" class="btn" data-gi="next"'+(ready ? '' : ' disabled')+'>Next: the offices →</button></div></div>';
  }

  /* ---------- 2. offices ---------- */
  function step2(){
    var opts = function(sel){ return '<option value="">Pick an office…</option>'+S.offices.map(function(o){ return '<option value="'+esc(o)+'"'+(o === sel ? ' selected' : '')+'>'+esc(o)+'</option>'; }).join('')+
      '<option value="-"'+(sel === '' ? ' selected' : '')+'>Skip - not an office</option>'; };
    var h = '<h4 style="margin:0 0 2px;font-size:14.5px;color:var(--navy)">2. Which office is which?</h4><p class="hint">The names in the file next to Home-Brace’s offices. Check any in yellow.</p><div class="tw" style="border:0"><table class="map">';
    S.labels.forEach(function(l, i){
      var k = norm(l), hw = S.how[k] || {}, to = has(S.ans, k) ? S.ans[k] : null, right;
      var chg = ' <button type="button" class="pllink" style="margin:0" data-gi="chg" data-i="'+i+'">Change</button>';
      if(hw.how === 'edit' || (to == null && hw.how !== 'ask')) right = '<select data-gi="sel" data-i="'+i+'" aria-label="The office for '+esc(l)+'">'+opts(to)+'</select>';
      else if(to == null) right = '<span class="q">Which office is this?</span><div class="row">'+(hw.guess ? '<button type="button" class="btn tiny" data-gi="guess" data-i="'+i+'">'+esc(hw.guess)+' <span style="font-weight:600;opacity:.8">(best guess)</span></button>' : '')+
        '<select data-gi="sel" data-i="'+i+'" aria-label="The office for '+esc(l)+'">'+opts(null)+'</select></div>';
      else if(to === '') right = '<span class="skip">Skipped'+(hw.how === 'total' ? ' - '+(/\ball\b/.test(norm(l)) ? 'a total of all offices' : 'looks like offices added together') : hw.how === 'remembered' ? ' (as last time)' : '')+'</span>'+chg;
      else right = '<span class="ok">✓ '+esc(to)+'</span>'+(hw.how === 'close' ? ' <span class="skip">· close match</span>' : hw.how === 'remembered' ? ' <span class="skip">· as last time</span>' : '')+(hw.how === 'same' ? '' : chg);
      h += '<tr class="'+(to == null && hw.how !== 'edit' ? 'ask' : '')+'"><td class="from">'+esc(l)+'</td><td class="arrow">→</td><td>'+right+'</td></tr>';
    });
    h += '</table></div>';
    var used = {}; S.labels.forEach(function(l){ var t = S.ans[norm(l)]; if(t) used[t] = (used[t] || 0) + 1; });
    var missing = S.offices.filter(function(o){ return !used[o]; }), twice = S.offices.filter(function(o){ return used[o] > 1; });
    if(twice.length) h += '<div class="stat warn" style="margin-top:10px"><span>⚠️</span><span class="grow">Two names in the file are '+andList(twice.map(function(o){ return '<b>'+esc(o)+'</b>'; }))+'. Home-Brace would take the first one - check which is right.</span></div>';
    if(missing.length) h += '<p class="hint" style="margin:10px 0 0">Not in the file: <b>'+missing.map(esc).join(', ')+'</b>. Nothing changes for '+(missing.length > 1 ? 'them' : 'it')+'.</p>';
    h += '<label class="chk"><input type="checkbox" data-gi="remember"'+(S.remember ? ' checked' : '')+'> Remember these answers for next year’s file</label>';
    var open = S.labels.some(function(l){ return !has(S.ans, norm(l)); });
    return h + '<div class="foot"><button type="button" class="btn ghost" data-gi="back">← Back</button><button type="button" class="btn" data-gi="next"'+(open ? ' disabled' : '')+'>'+(open ? 'Answer the yellow one first' : 'Next: the rows →')+'</button></div>';
  }

  /* ---------- 3. rows ---------- */
  var A = function(){ return S.ans; };
  function sampleOffice(){ for(var i = 0; i < S.offices.length; i++){ var o = S.offices[i]; if(S.labels.some(function(l){ return S.ans[norm(l)] === o; })) return o; } return S.offices[0]; }
  function sample(c){
    if(!c) return [];
    var o = sampleOffice(), v = valueFor(c, o, A(), S.offices, global.PH_WB.TABS);
    if(v == null){ var it = c.items[0]; o = it.office; v = c.kind === 'months' ? it.values : it.value; }
    if(c.kind === 'one') return [esc(o)+' '+cellText(v)];
    return (v || []).slice(0, 4).map(function(x, i){ return MON3[i]+' '+cellText(x); });
  }
  function cellText(v){ return isNum(v) ? (Math.abs(v) >= 100 ? money(v) : String(Math.round(v * 100) / 100)) : v == null ? '—' : esc(v); }
  function step3(){
    var h = '<h4 style="margin:0 0 2px;font-size:14.5px;color:var(--navy)">3. What is each row?</h4><p class="hint">Home-Brace’s guess for each thing it needs, with the file’s own numbers for '+esc(sampleOffice())+' so you can recognise them.</p>';
    NEED.forEach(function(n){
      var r = S.rows[n.k], c = r.id ? S.C.byId[r.id] : null, list = n.k === 'fee' ? S.C.ones : S.C.months;
      h += '<div class="what '+(r.yes ? 'yes' : 'need')+'"><h4><span>'+n.name+' <span class="tab">· '+n.what+'</span></span>'+(r.yes ? '<span class="ok">✓ Yes</span>' : '')+'</h4>'+
        '<div class="lbl">'+(c ? 'Row: <code>'+esc(c.label)+'</code> <span class="tab">on the '+esc(c.tab)+' tab'+(r.remembered ? ' · as last time' : '')+'</span>' : '<b>Not in this file</b> <span class="tab">- Home-Brace keeps what it has</span>')+'</div>'+
        (c ? '<div class="sample">'+sample(c).map(function(x){ return '<span>'+x+'</span>'; }).join('')+'</div>' : '');
      if(!r.yes) h += '<div class="row"><button type="button" class="btn tiny" data-gi="yes" data-k="'+n.k+'">'+(c ? 'Yes, that’s it' : 'Yes, keep what Home-Brace has')+'</button><button type="button" class="btn ghost tiny" data-gi="open" data-k="'+n.k+'">'+(r.open ? 'Hide the rows' : 'Pick another row')+'</button></div>';
      else h += '<button type="button" class="pllink" style="margin:0" data-gi="open" data-k="'+n.k+'">Change</button>';
      if(r.open) h += '<div class="pick">'+list.map(function(x){
          return '<label><input type="radio" name="gi-'+n.k+'" data-gi="pick" data-k="'+n.k+'" value="'+esc(x.id)+'"'+(x.id === r.id ? ' checked' : '')+'><span>'+esc(x.label)+' <span class="tab">· '+esc(x.tab)+'</span><small>'+sample(x).join(' · ')+'</small></span></label>'; }).join('')+
        '<label><input type="radio" name="gi-'+n.k+'" data-gi="pick" data-k="'+n.k+'" value=""'+(!r.id ? ' checked' : '')+'><span>Not in this file<small>Home-Brace keeps what it has</small></span></label></div>';
      h += '</div>';
    });
    h += '<div class="what lock"><h4><span>Production days 📅</span></h4><div class="lbl" style="margin:0">Not taken from the file. Home-Brace counts them from the Schedule, as it does now. Step 4 says where the file’s days are different.</div></div>';
    var newNames = S.labels.filter(function(l){ return !has(S.ans, norm(l)); });
    if(newNames.length) h += '<div class="stat warn" style="margin-top:6px"><span>⚠️</span><span class="grow">That row has office names Home-Brace hasn’t matched yet: <b>'+newNames.map(esc).join(', ')+'</b>.</span><button type="button" class="btn tiny" data-gi="go" data-k="2">Answer them</button></div>';
    var waiting = NEED.some(function(n){ return !S.rows[n.k].yes; }), none = NEED.every(function(n){ return !S.rows[n.k].id; });
    return h + '<div class="foot"><button type="button" class="btn ghost" data-gi="back">← Back</button><button type="button" class="btn" data-gi="next"'+(waiting || none || newNames.length ? ' disabled' : '')+'>'+
      (waiting ? 'Say yes to each one first' : none ? 'Nothing to import' : 'Next: check and save →')+'</button></div>';
  }

  /* ---------- 4. check & save, one office at a time ---------- */
  function officeList(){
    var g = goalChoice(), st = S.rows.stretch.id ? S.C.byId[S.rows.stretch.id] : null, fee = S.rows.fee.id ? S.C.byId[S.rows.fee.id] : null;
    return S.offices.filter(function(o){ return [g, st, fee].some(function(c){ return valueFor(c, o, A(), S.offices, global.PH_WB.TABS) != null; }); });
  }
  function fileOf(o){
    var T = global.PH_WB.TABS, at = function(k){ var id = S.rows[k] && S.rows[k].id; return id ? valueFor(S.C.byId[id], o, A(), S.offices, T) : null; };
    var fee = at('fee');
    return {goal:at('goal'), stretch:at('stretch'), fee:isNum(fee) ? fee : null, feeRaw:fee, days:at('days')};
  }
  function load(o){
    if(S.M[o] || S.busy) return;
    S.busy = 'load'; S.err = '';
    var y = S.year;
    Promise.all([P().planModel(y, o), S.cov !== undefined ? S.cov : (global.PH_PRODDAYS ? global.PH_PRODDAYS.covered(y).catch(function(){ return null; }) : Promise.resolve(null))]).then(function(r){
      var m = r[0]; S.cov = r[1];
      var f = fileOf(o), plan = planFor(m, f);
      return P().planSave(y, o, plan, {preview:true}).then(function(pv){ if(!S || S.year !== y) return; S.busy = ''; S.M[o] = {model:m, file:f, plan:plan, pv:pv}; render(); });
    }).catch(function(e){ if(!S) return; S.busy = ''; S.err = 'Could not read '+esc(o)+' '+y+': '+esc((e && e.message) || e); render(); });
  }
  function step4(){
    var L = officeList();
    if(!L.length) return '<div class="stat warn"><span>⚠️</span><span class="grow">None of Home-Brace’s offices has a number in the rows chosen.</span></div><div class="foot"><button type="button" class="btn ghost" data-gi="back">← Back</button><span></span></div>';
    if(!S.cur || L.indexOf(S.cur) < 0) S.cur = L.filter(function(o){ return !S.saved[o] && !S.skipped[o]; })[0] || L[0];
    var o = S.cur, X = S.M[o];
    var h = '<h4 style="margin:0 0 2px;font-size:14.5px;color:var(--navy)">4. Check and save</h4><p class="hint">One office at a time. Blue boxes are the ones that change.</p><div class="offs">'+
      L.map(function(x){ return '<button type="button" class="off'+(x === o ? ' on' : '')+(S.saved[x] ? ' saved' : '')+'" data-gi="off" data-o="'+esc(x)+'"'+(S.busy ? ' disabled' : '')+'>'+(S.saved[x] ? '<span class="ck">✓</span> ' : '')+esc(x)+(S.skipped[x] ? ' <span style="opacity:.7">(skipped)</span>' : '')+'</button>'; }).join('')+'</div>';
    if(!X){ if(!S.busy) setTimeout(function(){ load(o); }, 0); return h + '<div class="muted" style="padding:10px 0">Reading '+esc(o)+'…</div>'; }
    var m = X.model, f = X.file, pv = X.pv, R = m.rows, med = !!(m.med && R.md), goalRow = med && R.total ? R.total : R.tc;
    var now = function(r){ return r ? r.months.map(function(x){ return x.value; }) : null; };
    var gNow = now(goalRow), sNow = now(R.stretch), gNew = pv.months.map(function(x){ return x.goal; }), sNew = pv.months.map(function(x){ return x.stretch; });
    var feeNew = isNum(f.fee) ? f.fee : m.fee && m.fee.value, pct = sum(gNow) ? (sum(gNew) / sum(gNow) - 1) * 100 : null;
    h += '<div class="sum"><div class="tile"><span>'+S.year+' goal, from the file</span><b>'+money(sum(gNew))+'</b><span>now '+money(sum(gNow))+(pct != null ? ' · <span class="'+(pct >= 0 ? 'up' : 'down')+'">'+(pct >= 0 ? '+' : '')+pct.toFixed(1)+'%</span>' : '')+'</span></div>'+
      '<div class="tile"><span>Stretch goal</span><b>'+money(sum(sNew))+'</b><span>now '+money(sum(sNow))+'</span></div>'+
      '<div class="tile"><span>Average case fee</span><b>'+money(feeNew)+'</b><span>now '+money(m.fee && m.fee.value)+'</span></div></div>';
    var looks = looksFor(o, X);
    if(looks.length) h += '<div class="look"><span class="lh">Worth a look</span><ul>'+looks.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul></div>';
    if(pv.blocked) h += '<div class="stat warn" style="margin-bottom:10px"><span>⚠️</span><span class="grow">That gives '+esc(pv.blocked[0].err)+' in '+esc(pv.blocked.map(function(b){ return b.head; }).join(', '))+' - it can’t be saved like this.</span></div>';
    var cells = function(a, was){ return a.map(function(v, i){ return '<td'+(was && !(isNum(v) && isNum(was[i]) && Math.abs(v - was[i]) < 0.005) && v !== was[i] ? ' class="chg"' : '')+'>'+money(v)+'</td>'; }).join(''); };
    var days = X.model.rows.days ? X.model.rows.days.months.map(function(x){ return x.rule && x.rule.value != null ? x.rule.value : x.value; }) : null;
    var cov = S.cov && S.cov[o];
    h += '<div class="tw"><table class="g"><thead><tr><th>'+esc(o)+'</th>'+MON3.map(function(x){ return '<th>'+x+'</th>'; }).join('')+'<th>Year</th></tr></thead><tbody>'+
      '<tr class="now"><td>Goal now</td>'+cells(gNow)+'<td>'+money(sum(gNow))+'</td></tr>'+
      '<tr class="new'+(med ? '' : ' gap')+'"><td>Goal from the file</td>'+cells(gNew, gNow)+'<td>'+money(sum(gNew))+'</td></tr>';
    if(med) h += '<tr class="part"><td>TC goal</td>'+pv.months.map(function(x){ return '<td>'+money(x.tc)+'</td>'; }).join('')+'<td>'+money(sum(pv.months.map(function(x){ return x.tc; })))+'</td></tr>'+
      '<tr class="part gap"><td>Medicaid goal</td>'+pv.months.map(function(x){ return '<td>'+money(x.md)+'</td>'; }).join('')+'<td>'+money(sum(pv.months.map(function(x){ return x.md; })))+'</td></tr>';
    if(R.stretch) h += '<tr class="now"><td>Stretch now</td>'+cells(sNow)+'<td>'+money(sum(sNow))+'</td></tr>'+
      '<tr class="new gap"><td>Stretch from the file</td>'+cells(sNew, sNow)+'<td>'+money(sum(sNew))+'</td></tr>';
    if(days) h += '<tr><td>Production days'+(cov && cov.some(Boolean) ? ' 📅' : '')+'</td>'+days.map(function(d, i){
        var fd = f.days && f.days[i]; return '<td>'+(d == null ? '—' : d)+(isNum(fd) && fd !== d ? '<div class="fd">file: '+fd+'</div>' : '')+'</td>'; }).join('')+'<td>'+sum(days)+'</td></tr>';
    h += '</tbody></table></div><div class="lg2"><span><i></i>changes when you save</span>'+(cov && cov.some(Boolean) ? '<span>📅 from the Schedule - not changed</span>' : '<span>Production days are not changed</span>')+'</div>';
    var n = pv.changes.length;
    if(S.saved[o]) h += '<div class="savedl"><span>✓ <b>'+esc(o)+'</b> saved · '+S.saved[o].n+' box'+(S.saved[o].n === 1 ? '' : 'es')+' changed · in History</span><span class="row">'+
      '<button type="button" class="btn ghost tiny" data-gi="undo" data-o="'+esc(o)+'"'+(S.busy ? ' disabled' : '')+'>'+(S.busy === 'undo' ? 'Undoing…' : 'Undo')+'</button>'+nextBtn(L)+'</span></div>';
    else h += '<div class="foot"><button type="button" class="btn ghost" data-gi="back"'+(S.busy ? ' disabled' : '')+'>← Back</button><span class="row">'+
      '<button type="button" class="btn ghost" data-gi="skipoff" data-o="'+esc(o)+'"'+(S.busy ? ' disabled' : '')+'>Skip '+esc(o)+'</button>'+
      (n ? '<button type="button" class="btn" data-gi="save" data-o="'+esc(o)+'"'+(S.busy || pv.blocked ? ' disabled' : '')+'>'+(S.busy === 'save' ? 'Saving…' : 'Save '+esc(o)+'’s goals ('+n+' box'+(n === 1 ? '' : 'es')+')')+'</button>'
         : '<span class="ok" style="align-self:center">Already the same as the file</span>'+nextBtn(L, o))+'</span></div>';
    return h;
  }
  function looksFor(o, X){
    var m = X.model, f = X.file, out = [], R = m.rows, med = !!(m.med && R.md);
    if(med && f.goal){ var sh = usualShare(m); out.push('<b>'+esc(o)+' takes Medicaid.</b> The file has one goal for each month, so the total is kept exactly: the Medicaid goal keeps its share of the goal as it is now'+(isNum(sh) ? ' (about '+Math.round(sh * 100)+'%)' : '')+', and the TC goal is the rest.'); }
    var miss = function(a){ return a ? a.map(function(v, i){ return isNum(v) ? null : MONTH[i] + (isErr(v) ? ' (' + v + ')' : ''); }).filter(Boolean) : []; };
    var gm = miss(f.goal), sm = miss(f.stretch);
    if(f.goal && gm.length) out.push('No goal in the file for '+andList(gm.map(esc))+'. Home-Brace keeps the goal it has for '+(gm.length > 1 ? 'those months' : 'that month')+'.');
    if(f.stretch && sm.length) out.push('No stretch goal in the file for '+andList(sm.map(esc))+'. Home-Brace keeps the one it has.');
    if(!f.goal && S.rows.goal.id) out.push('The goal rows have no '+esc(o)+' - its goals stay as they are.');
    if(S.rows.fee.id && f.fee == null) out.push('No case fee for '+esc(o)+' in the file'+(isErr(f.feeRaw) ? ' ('+esc(f.feeRaw)+')' : '')+' - the one Home-Brace has stays.');
    var days = R.days ? R.days.months.map(function(x){ return x.rule && x.rule.value != null ? x.rule.value : x.value; }) : null;
    var cov = S.cov && S.cov[o], src = function(list){ return list.every(function(i){ return cov && cov[i]; }) ? 'the Schedule has' : 'Home-Brace has'; };
    if(days && f.goal){ var z = f.goal.map(function(v, i){ return v === 0 && days[i] ? i : -1; }).filter(function(i){ return i >= 0; });
      if(z.length) out.push('The file’s goal is <b>$0 in '+andList(z.map(function(i){ return MONTH[i]; }))+'</b>, but '+src(z)+' '+andList(z.map(function(i){ return days[i]+' production days in '+MONTH[i]; }))+'. Check that’s right before saving.'); }
    if(days && f.days){
      var zd = f.days.map(function(v, i){ return v === 0 && days[i] ? i : -1; }).filter(function(i){ return i >= 0; });
      var df = f.days.map(function(v, i){ return isNum(v) && v !== days[i] && zd.indexOf(i) < 0 ? i : -1; }).filter(function(i){ return i >= 0; });
      if(zd.length) out.push('The file has <b>0 production days in '+andList(zd.map(function(i){ return MONTH[i]; }))+'</b>, but '+src(zd)+' '+andList(zd.map(function(i){ return days[i]+' in '+MONTH[i]; }))+'. Home-Brace’s days stay'+(src(zd) === 'the Schedule has' ? ' (from the Schedule)' : '')+'.');
      if(df.length) out.push('The file’s production days are different from Home-Brace’s in '+andList(df.map(function(i){ return MONTH[i]; }))+'. Home-Brace’s days are kept.');
    }
    return out;
  }
  function nextBtn(L, except){
    var nx = L.filter(function(x){ return x !== except && !S.saved[x] && !S.skipped[x]; })[0];
    return nx ? '<button type="button" class="btn tiny" data-gi="off" data-o="'+esc(nx)+'"'+(S.busy ? ' disabled' : '')+'>Next: '+esc(nx)+' →</button>' : '<button type="button" class="btn tiny" data-gi="finish">Finish</button>';
  }
  function memNow(){
    var offices = {}, rows = {};
    S.labels.forEach(function(l){ var k = norm(l), hw = S.how[k] || {}; if(has(S.ans, k) && (hw.how === 'picked' || hw.how === 'remembered')) offices[k] = S.ans[k]; });
    NEED.concat([{k:'days'}]).forEach(function(n){ var r = S.rows[n.k]; if(!r) return; var c = r.id ? S.C.byId[r.id] : null;
      if(c && (r.yes || n.k === 'days')) rows[n.k] = {tab:c.tab, label:yearless(c.label, S.year)}; });
    return {offices:offices, rows:rows};
  }
  function saveMem(){
    var st = global.PH_STORE; if(!S.remember || !st || !st.update) return Promise.resolve();
    var now = memNow();
    return st.update(MEMKEY, function(cur){ cur = cur && typeof cur === 'object' ? cur : {};
      return {offices:Object.assign({}, cur.offices || {}, now.offices), rows:Object.assign({}, cur.rows || {}, now.rows), at:new Date().toISOString()}; }).catch(function(){ return null; });
  }
  function save(o){
    var X = S.M[o]; if(!X || S.busy) return;
    S.busy = 'save'; S.err = ''; render();
    var y = S.year;
    P().planSave(y, o, X.plan, {file:S.name}).then(function(r){
      if(!S) return;
      S.saved[o] = {at:r.at, n:r.changes.length}; delete S.skipped[o]; S.busy = '';
      if(OPT.onSaved) OPT.onSaved(o);
      // the office keeps showing before -> after (what was saved); Undo or another visit reads it again
      return saveMem().then(function(){ render(); });
    }).catch(function(e){ if(!S) return; S.busy = ''; S.err = 'Not saved: '+esc((e && e.message) || e); render(); });
  }
  function undo(o){
    var sv = S.saved[o]; if(!sv || S.busy) return;
    S.busy = 'undo'; S.err = ''; render();
    P().formulaUndo(S.year, sv.at).then(function(){ if(!S) return; delete S.saved[o]; delete S.M[o]; S.busy = ''; if(OPT.onSaved) OPT.onSaved(o); render(); },
      function(e){ if(!S) return; S.busy = ''; S.err = 'Not undone: '+esc((e && e.message) || e); render(); });
  }
  function doneHTML(){
    var L = officeList(), saved = L.filter(function(x){ return S.saved[x]; }), sk = L.filter(function(x){ return !S.saved[x]; });
    var mem = memNow(), asked = Object.keys(mem.offices), lab = {}; S.labels.forEach(function(l){ lab[norm(l)] = l; });
    return '<div class="donec"><div class="big">✓</div><h3 style="margin-top:8px;font-size:17px">'+S.year+' goals imported for '+saved.length+' office'+(saved.length === 1 ? '' : 's')+'</h3>'+
      '<p class="hint" style="margin:6px auto 0">They’re in Plan the year now. Each office is one entry in History, with Undo.'+(sk.length ? ' Not imported: '+sk.map(esc).join(', ')+'.' : '')+'</p>'+
      (S.remember && saved.length ? '<p style="margin:14px 0 0;font-weight:700;font-size:14px">Remembered for next year’s file</p><ul>'+
        asked.map(function(k){ return '<li>“'+esc(lab[k] || k)+'” = '+(mem.offices[k] ? esc(mem.offices[k]) : 'skip')+'</li>'; }).join('')+
        NEED.map(function(n){ var c = S.rows[n.k].id ? S.C.byId[S.rows[n.k].id] : null; return '<li>'+n.name+' = '+(c ? '“'+esc(c.label)+'”' : 'not in the file')+'</li>'; }).join('')+'</ul>' : '')+
      '<div class="row" style="justify-content:center;margin-top:16px"><button type="button" class="btn" data-gi="close">Back to Plan the year</button></div></div>';
  }

  /* ---------- events ---------- */
  function onClick(e){
    var b = e.target.closest('[data-gi]'); if(!b || !root.contains(b) || b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
    var a = b.dataset.gi, i = +b.dataset.i;
    if(a === 'close'){ if(!S.busy) close(); return; }
    if(S.busy) return;
    if(a === 'go'){ S.step = +b.dataset.k; S.err = ''; render(); return; }
    if(a === 'year'){ if(Object.keys(S.saved).length){ S.err = 'Goals are already saved into '+S.year+'. Close this and start again to import into another year.'; render(); return; }
      S.year = +b.dataset.y; S.yearPicked = true; S.rows = {}; S.M = {}; S.PV = {}; S.cov = undefined; S.saved = {}; S.skipped = {}; S.busy = 'read'; render();
      prepare().then(function(){ S.busy = ''; render(); }, function(err){ S.busy = ''; S.err = esc((err && err.message) || err); render(); }); return; }
    if(a === 'next'){ S.step++; S.err = ''; render(); return; }
    if(a === 'back'){ S.step--; S.err = ''; render(); return; }
    if(a === 'chg'){ S.how[norm(S.labels[i])] = Object.assign({}, S.how[norm(S.labels[i])], {how:'edit'}); render(); return; }
    if(a === 'guess'){ var k = norm(S.labels[i]); S.ans[k] = S.how[k].guess; S.how[k] = {how:'picked'}; S.M = {}; render(); return; }
    if(a === 'yes'){ S.rows[b.dataset.k].yes = true; S.rows[b.dataset.k].open = false; render(); return; }
    if(a === 'open'){ var r = S.rows[b.dataset.k]; r.open = !r.open; r.yes = false; render(); return; }
    if(a === 'off'){ S.cur = b.dataset.o; S.err = ''; render(); return; }
    if(a === 'save'){ save(b.dataset.o); return; }
    if(a === 'undo'){ undo(b.dataset.o); return; }
    if(a === 'skipoff'){ S.skipped[b.dataset.o] = true; var L = officeList(), nx = L.filter(function(x){ return !S.saved[x] && !S.skipped[x]; })[0]; if(nx) S.cur = nx; else S.step = 5; render(); return; }
    if(a === 'finish'){ S.step = 5; render(); return; }
  }
  function onChange(e){
    var t = e.target; if(!t.dataset || !t.dataset.gi || !S) return;
    var a = t.dataset.gi;
    if(a === 'file'){ var f = t.files && t.files[0]; t.value = ''; if(f) readFile(f); return; }
    if(a === 'sel'){ var k = norm(S.labels[+t.dataset.i]); if(t.value === ''){ delete S.ans[k]; } else { S.ans[k] = t.value === '-' ? '' : t.value; S.how[k] = {how:'picked'}; } S.M = {}; render(); return; }
    if(a === 'pick'){ var r = S.rows[t.dataset.k]; r.id = t.value; r.remembered = false; S.M = {}; if(t.dataset.k === 'goal') matchLabels(); render(); return; }
    if(a === 'remember'){ S.remember = t.checked; return; }
  }
  function onKey(e){ var li = e.target.closest && e.target.closest('li[data-gi="go"]'); if(li && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); if(!S.busy){ S.step = +li.dataset.k; render(); } } }

  global.PH_GIMPORT = {open:open, paint:paint, isOpen:isOpen, close:close,
    // the reading and matching, for the tests
    scan:scan, choices:choices, fileYear:fileYear, matchOffices:matchOffices, resolve:resolve, guess:guess, rowScore:rowScore,
    valueFor:valueFor, split:split, usualShare:usualShare, planFor:planFor, sameWord:sameWord, norm:norm, yearless:yearless, MEMKEY:MEMKEY};
  if(typeof module !== 'undefined' && module.exports) module.exports = global.PH_GIMPORT;
})(typeof window !== 'undefined' ? window : globalThis);
