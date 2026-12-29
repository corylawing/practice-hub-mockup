/* CONFIRM EXPENSES (29/12/2026) - the rules behind expenses.html. MOCK-UP: sandbox only.

   Jessica found what she needs in Xero's GENERAL LEDGER (Cory 29/12: "Basically each office to confirm transactions", "she
   wants them to be recoded because apparently they are not always right"). The CPA firm codes every bank and card transaction;
   the office that spent the money looks at each one and says "right", or picks the RIGHT category itself. Offices that share
   one company in Xero (one tax ID, one ledger - the CPA won't split the P&L) also say which office it was for.

   A LINE   {id, d:'2026-11-04', v:vendor, m:what the bank said, a:amount (minus = refund), c:the CPA's category, p:card or bank}
   AN ANSWER {cat (only when changed), unk (nobody recognizes it), place:office|'all', note, by, at}; no answer = still to check.
   The CPA's own category is never changed here: an answer sits beside it, so both can always be shown.

   A category is KEPT FROM OFFICES until somebody says offices may see it (payroll, doctor pay, loans sit in the same ledger;
   a category that's new in a file is hidden too, never shown by accident). Sums are in cents, so they always add up. */
(function(global){
  'use strict';
  const cents=n=>Math.round((+n||0)*100), back=c=>Math.round(c)/100;
  const shared=offices=>(offices||[]).length>1;
  const catOf=(set, k)=>((set && set.cats)||[]).find(c=>c.k===k)||null;
  const seen=(set, k)=>{ const c=catOf(set, k); return !!(c && c.see===true); };

  /* 'todo' | 'right' | 'changed' | 'unknown'. A shared ledger's line isn't done until it has its office. */
  function status(line, ans, offices){
    if(!ans) return 'todo';
    if(ans.unk) return 'unknown';
    if(shared(offices) && !ans.place) return 'todo';
    return ans.cat && ans.cat!==line.c ? 'changed' : 'right';
  }
  const finalCat=(line, ans)=>(ans && !ans.unk && ans.cat) || line.c;

  /* An answer that can be saved, or the reason it can't (in the words the page shows). */
  function check(line, a, offices){
    if(!a) return 'Pick one first.';
    if(a.unk) return String(a.note||'').trim() ? '' : 'Say what you know about it, even if it’s only “never seen it”.';
    if(shared(offices) && !(a.place==='all' || (offices||[]).indexOf(a.place)>=0)) return 'Pick which office it was for.';
    if(a.cat && a.cat!==line.c && !String(a.note||'').trim()) return 'Say in a few words what it was for.';
    return '';
  }

  const same=(a, b)=>String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();
  /* "The same as last month": same company, the CPA used the category the office ended up with last time, the amount within 10%,
     and nobody had doubts then. Those can be confirmed together. Returns the answer they'd get ({place}) or null. */
  function usual(line, prev, prevAns, offices){
    const hits=(prev||[]).filter(p=>same(p.v, line.v)); if(!hits.length || line.a<0) return null;
    const p=hits.filter(x=>{ const a=(prevAns||{})[x.id], s=status(x, a, offices);
      return (s==='right' || s==='changed') && finalCat(x, a)===line.c && x.a>0 && Math.abs(cents(line.a)-cents(x.a))<=cents(x.a)*0.1; })[0];
    if(!p) return null;
    return shared(offices) ? {place:prevAns[p.id].place} : {};
  }
  /* What this office picked for the same company before, newest month first: [{lines, ans}]. Only when it differs from the CPA's. */
  function suggest(line, history){
    for(const h of (history||[])) for(const x of (h.lines||[])){
      if(!same(x.v, line.v)) continue; const a=(h.ans||{})[x.id]; if(!a || a.unk) continue;
      const k=finalCat(x, a); return k!==line.c ? k : null;
    }
    return null;
  }

  function counts(lines, ans, offices, set){
    const o={all:0, todo:0, right:0, changed:0, unknown:0, kept:0, done:0, amt:0, last:null}; let sum=0;
    (lines||[]).forEach(l=>{ if(!seen(set, l.c)){ o.kept++; return; }
      const a=(ans||{})[l.id], s=status(l, a, offices); o.all++; o[s]++; sum+=cents(l.a);
      if(a && a.at && (!o.last || a.at>o.last.at)) o.last={at:a.at, by:a.by}; });
    o.done=o.all-o.todo; o.amt=back(sum); return o;
  }
  /* What the CPA should put right: changed categories, then what nobody recognizes. */
  function changes(lines, ans, offices, set){
    return (lines||[]).filter(l=>seen(set, l.c)).map(l=>({l, a:(ans||{})[l.id]})).filter(x=>{ const s=status(x.l, x.a, offices); return s==='changed' || s==='unknown'; })
      .map(x=>({line:x.l, unk:!!x.a.unk, from:x.l.c, to:x.a.unk?null:x.a.cat, place:x.a.place||null, note:x.a.note||'', by:x.a.by, at:x.a.at}));
  }
  /* An amount over the offices it was for: 'all' = split evenly, the odd cent to the first ones, so it always adds back up. */
  function parts(line, ans, offices){
    const c=cents(line.a), out={}; if(!shared(offices)){ out[offices[0]]=c; return out; }
    const p=ans && ans.place;
    if(p==='all'){ const n=offices.length, each=Math.trunc(c/n); let left=c-each*n; offices.forEach(o=>{ const x=left>0?1:left<0?-1:0; out[o]=each+x; left-=x; }); return out; }
    if(p && offices.indexOf(p)>=0){ out[p]=c; return out; }
    out['']=c; return out;                                                           // no office picked yet: shown, never guessed
  }
  /* Expenses by category and office, with the offices' corrections in. `was` = what the CPA had. Every line counts, kept ones too. */
  function byOffice(lines, ans, offices, set){
    const R={}, row=k=>R[k]||(R[k]={k, per:{}, none:0, total:0, was:0});
    (lines||[]).forEach(l=>{ const a=(ans||{})[l.id], r=row(finalCat(l, a)), p=parts(l, a, offices), c=cents(l.a);
      Object.keys(p).forEach(o=>{ if(o==='') r.none+=p[o]; else r.per[o]=(r.per[o]||0)+p[o]; }); r.total+=c; row(l.c).was+=c; });
    const order=((set && set.cats)||[]).map(c=>c.k), at=k=>{ const i=order.indexOf(k); return i<0?999:i; };
    const rows=Object.values(R).filter(r=>r.total || r.was).sort((a,b)=>at(a.k)-at(b.k));
    const T={k:'', per:{}, none:0, total:0, was:0};
    rows.forEach(r=>{ T.none+=r.none; T.total+=r.total; T.was+=r.was; offices.forEach(o=>{ T.per[o]=(T.per[o]||0)+(r.per[o]||0); }); });
    const out=r=>({k:r.k, per:Object.fromEntries(offices.map(o=>[o, back(r.per[o]||0)])), none:back(r.none), total:back(r.total), was:back(r.was)});
    return {rows:rows.map(out), total:out(T)};
  }

  /* A file Excel opens. Words that start like a formula are kept as words. */
  const cell=v=>{ if(typeof v==='number') return String(v); let s=String(v==null?'':v); if(/^[=+\-@\t\r]/.test(s)) s="'"+s; return /[",\n\r]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s; };
  const csv=rows=>'\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';

  /* Every office side by side. ALWAYS BY OFFICE, NEVER BY BRAND (Cory 29/12/2026): two offices of one city can be two brands, and
     one brand has many offices, so a brand's letters never stand in for an office. ledgers = [{lines, ans, offices}]. */
  function allOffices(ledgers, set){
    const R={}, T={k:'', per:{}, none:0, total:0}, offs=[], order=((set && set.cats)||[]).map(c=>c.k), at=k=>{ const i=order.indexOf(k); return i<0?999:i; };
    (ledgers||[]).forEach(g=>{ offs.push(...g.offices); byOffice(g.lines, g.ans, g.offices, set).rows.forEach(x=>{ const r=R[x.k]||(R[x.k]={k:x.k, per:{}, none:0, total:0});
      g.offices.forEach(o=>{ const c=cents(g.offices.length>1?x.per[o]:x.total); r.per[o]=c; T.per[o]=(T.per[o]||0)+c; }); r.none+=cents(x.none); r.total+=cents(x.total); T.none+=cents(x.none); T.total+=cents(x.total); }); });
    const out=r=>({k:r.k, per:Object.fromEntries(offs.map(o=>[o, back(r.per[o]||0)])), none:back(r.none), total:back(r.total)});
    return {offices:offs, rows:Object.values(R).filter(r=>r.total || r.none || Object.values(r.per).some(Boolean)).sort((a,b)=>at(a.k)-at(b.k)).map(out), total:out(T)};
  }
  global.PH_EXP={shared, catOf, seen, status, finalCat, check, usual, suggest, counts, changes, parts, byOffice, csv, allOffices};
  if(typeof module!=='undefined' && module.exports) module.exports=global.PH_EXP;
})(typeof window!=='undefined'?window:globalThis);
