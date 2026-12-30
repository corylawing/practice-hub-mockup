/* THE OFFICE'S OWN REIMBURSEMENTS (01/12/2026).
       node test/payrmb.test.js

   Heather 30/11: "on the payroll sheets that they submit, sometimes they will need to be able to put in a reimbursement
   like if they bought something for the office with their own money and I don't see that as an option. I know we have
   mileage reimbursement but not anything else." Two columns on the office's sheet: Reimburse $ (rmb) and What for
   (rmbWhy). It lands in Heather's Reimburse column - never in Total. The page's own code on made-up people (the same
   harness as payreimb.test.js). Made-up names only. */
const fs=require('fs'), path=require('path');
const PR=require(path.join(__dirname,'..','v1','payrules.js'));
const H=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fn=name=>{ const i=H.indexOf('function '+name+'('); if(i<0) throw new Error('missing function '+name); let d=0; const j=H.indexOf('{', i);
  for(let k=j;k<H.length;k++){ if(H[k]==='{') d++; else if(H[k]==='}'){ d--; if(!d) return H.slice(i, k+1); } } return ''; };
const line=re=>{ const m=H.match(re); if(!m) throw new Error('missing '+re); return m[0]; };

/* ---------- the page's own code, with what's around it stubbed ---------- */
const SRC=[line(/const num=[^\n]*/), line(/const r2=[^\n]*/), line(/const cutVal=[^\n]*/), line(/const cutBy=[^\n]*/), line(/const otOK=[^\n]*/),
  line(/const daySet=[^\n]*/), line(/const MERGE_KEEP=[^\n]*/), line(/const csvCell=[^\n]*\n[^\n]*/),
  line(/const ADD_COLS=[^\n]*/), line(/const addColName=[^\n]*/), line(/const addInto=[^\n]*/), line(/const addsFor=[^\n]*/), line(/const homeRow=[^\n]*/),
  line(/const enteredBefore=[^\n]*/), line(/const addOffs=[^\n]*/), fn('addsOn'), fn('withAdds'), line(/const addLines=[^\n]*/), line(/const addsNote=[^\n]*/),
  line(/let BOXES=[^\n]*/), fn('cleanBoxes'), line(/const boxes=[^\n]*/), fn('boxFor'), line(/const noBox=[^\n]*/),
  fn('calc'), fn('sections'), fn('combEntries'), fn('mergeX'), fn('oneBonus'), fn('entryCalc'), fn('specColsG'), fn('combined'), fn('histList'), fn('csv')].join('\n');

const OFFICES=[{k:'carlsbad', n:'Carlsbad', co:'Example Co A'}, {k:'hobbs', n:'Hobbs', co:'Example Co B'}, {k:'zihua', n:'Zihua', co:'Example Co Z', self:true, by:'Heather'}];
const OFF=Object.fromEntries(OFFICES.map(o=>[o.k,o]));
const PEOPLE={
  a:{id:'a', n:'Avery Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  b:{id:'b', n:'Blake Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  c:{id:'c', n:'Casey Example', offices:['hobbs'], start:'2020-01-01', bonus:100}};
const sheets=()=>({carlsbad:{status:'sent', rows:{a:{w1:40, w2:40, bonus:'full', mkt:50}, b:{w1:30, w2:30, bonus:'full', oth:10, notes:'Example run'}}},
                   hobbs:{status:'sent', rows:{c:{w1:20, w2:20, bonus:'full', mkt:10}}}});
const P=n=>Object.assign({}, PR.period(n-20), {n});
/* list: Add to payroll's items; ENT: offices marked entered {k:{at}}; cols: which ADD_COLS the page knows (a page from before = 3) */
function page(list, ENT, oldPage, BX){
  const SH=sheets(), CAP=[];
  let src=SRC;
  if(oldPage) src=src.replace(",['radd','Reimbursement']", '').replace('+num(x.radd)', '');   // the page as it was before 23/11/2026
  const env=new Function('PR','OFF','OFFICES','PEOPLE','SH','P','list','ENT','CAP','BX', `
    const get=(n,k)=>SH[k]||{status:'none', rows:{}, docs:{}}, rowPeople=(n,k)=>Object.keys((SH[k]||{rows:{}}).rows).map(id=>PEOPLE[id]);
    const adds=()=>list, nOfP=k=>k, entOff=(n,k)=>ENT[k]||null, enteredOf=()=>null;
    const bonusOf=p=>p.bonus, rt=()=>PR.RATES, eligible=(p,d)=>PR.eligible(p.start,d), specUsd=()=>0, TOGON=()=>true, togGroups=()=>[];
    const leftPill=()=>'';      // nobody left (test/paylink.test.js)
    const perMile=PR.perMile, milesFrom=()=>'', comPay=()=>null;      // no commutes here (test/paycommutes.test.js has them)
    const S={boxes:BX}, LIVEPAY=false, LIVE={}, RECENT=0, CUR=25, NEXT=26, FIRST_N=25, NOW='2026-12-01';
    const lab=n=>'#'+n, esc=s=>String(s), span=()=>'span', fmt=()=>'date', hrs=n=>String(n), money=n=>'<<'+n+'>>', disp=p=>p.n, poss=n=>n+'’s', byLast=(a,b)=>a.n<b.n?-1:1;
    const R=()=>({ro:false}), offTint=()=>'', entTick=()=>'', whoSends=()=>'Someone', combHead=()=>'<tr class="hd"></tr>', hin=(k,p,f,v,on)=>on ? '<input data-hf="'+f+'" data-p="'+p.id+'" value="'+(v||'')+'">' : '<<'+(v||0)+'>>';
    const otCell=()=>'', ownColsG=()=>[], ownUsd=()=>0, ownEach=()=>false, specCols=()=>[], specShow=()=>'', SPBON=()=>false, spbHas=()=>false;
    const docRows=()=>[], DOCPAYON=()=>false, docPay=()=>null, dayN=()=>'', daysText=()=>'';
    let NC=17;
    class Blob{ constructor(parts){ CAP.push(parts.join('')); } }
    const document={createElement:()=>({click(){}, remove(){}}), body:{appendChild(){}}}, URL={createObjectURL:()=>'', revokeObjectURL(){}}, setTimeout=()=>{};
    ${src}
    return {cleanBoxes, boxFor, mergeX, calc, withAdds, addsOn, addLines, combEntries, entryCalc, combined, histList, csv};`)(PR, OFF, OFFICES, PEOPLE, SH, P, list, ENT, CAP, BX);
  return Object.assign(env, {SH, CAP});
}
const csvRows=e=>{ e.csv(25); const text=e.CAP.pop().replace(/^﻿/,''), out=[];
  text.split('\r\n').forEach(l=>{ const cells=[]; let cur='', q=false;
    for(let i=0;i<l.length;i++){ const ch=l[i];
      if(q){ if(ch==='"' && l[i+1]==='"'){ cur+='"'; i++; } else if(ch==='"') q=false; else cur+=ch; }
      else if(ch==='"') q=true; else if(ch===','){ cells.push(cur); cur=''; } else cur+=ch; }
    cells.push(cur); out.push(cells); });
  const head=out.find(r=>r[0]==='Employee Name'), col=n=>head.indexOf(n);
  const by={}; out.forEach(r=>{ if(Object.values(PEOPLE).some(p=>p.n===r[0])) by[r[0]]={reimb:r[col('Reimburse')], total:r[col('Total')], goal:r[col('Goal')], tcom:r[col('TC/OM')], extra:r[col('Extra')], notes:r[col('Notes')]}; });
  return by; };


const RATE=PR.RATES.mile;
const row=(html,k,id)=>{ const m=html.match(new RegExp('id="ct-'+k+'-'+id+'"><<([\\d.]+)>></b></td><td class="n"><<([\\d.]+)>>(.*?)</td>')); return m ? {total:+m[1], reimb:+m[2], under:m[3]} : null; };

/* 1. Blake spent $38.50 on paper towels for the office */
{ const before=page([], {}, false, undefined), after=page([], {}, false, undefined);
  after.SH.carlsbad.rows.b.rmb=38.5; after.SH.carlsbad.rows.b.rmbWhy='Paper towels, example';
  const hb=before.combined(25), ha=after.combined(25), rb=row(hb,'carlsbad','b'), ra=row(ha,'carlsbad','b');
  t('Heather’s combined sheet: Blake’s Reimburse goes up by exactly $38.50; Total is the same', rb && ra && Math.round((ra.reimb-rb.reimb)*100)/100===38.5 && ra.total===rb.total);
  t('…with a line under it saying what for', /incl\. <<38\.5>> · Paper towels, example<\/div>/.test(ra.under) && !/incl\./.test(rb.under));
  t('…nobody else changes', JSON.stringify(row(ha,'carlsbad','a'))===JSON.stringify(row(hb,'carlsbad','a')) && JSON.stringify(row(ha,'hobbs','c'))===JSON.stringify(row(hb,'hobbs','c')));
  const cb=csvRows(before), ca=csvRows(after);
  t('the download: in Reimburse, Total the same, and Notes say "[Reimbursed $38.50: Paper towels, example]"',
    Math.round((+ca['Blake Example'].reimb - +(cb['Blake Example'].reimb||0))*100)/100===38.5 && ca['Blake Example'].total===cb['Blake Example'].total &&
    /\[Reimbursed <<38\.5>>: Paper towels, example\]/.test(ca['Blake Example'].notes));
  t('the calculation: in reimb, never in total', (c=>c.reimb===38.5 && c.total===after.calc({id:'z', bonus:0, start:'2020-01-01'}, {}, P(25)).total)(after.calc({id:'z', bonus:0, start:'2020-01-01'}, {rmb:38.5}, P(25)))); }

/* 2. someone at two offices: both amounts add, both "what for"s kept with the office's name */
{ const e=page([], {}, false, undefined);
  const m=e.mergeX([{k:'carlsbad', x:{rmb:20, rmbWhy:'Coffee, example'}, raw:{}}, {k:'hobbs', x:{rmb:15, rmbWhy:'Batteries, example'}, raw:{}}], {id:'q', bonus:0, offices:['carlsbad','hobbs']}, P(25));
  t('two offices: $20 + $15 = $35, and what for from each, with the office’s name', m.rmb===35 && m.rmbWhy==='Carlsbad: Coffee, example | Hobbs: Batteries, example'); }

/* the page */
t('the office sheet: a "Reimbursed" group with Reimburse $ and What for, after the miles', /<th class="grp" colspan="2">Reimbursed<\/th>/.test(fn('sheetTable')) &&
  /info\('Reimburse \$',/.test(fn('sheetTable')) && /info\('What for',/.test(fn('sheetTable')) && /cell\(p,'rmb',66,x\.rmb\)\+'<\/td><td>'\+rmbWhy\(p,x\)/.test(fn('sheetTable')) &&
  /data-f="rmbWhy"/.test(fn('sheetTable')) && /placeholder="What they bought"/.test(fn('sheetTable')));
t('"What for" is saved as text (200 letters at most)', /'rmbWhy'\]\.indexOf\(f\)>=0\) x\[f\]=\(f==='spbWhy' \|\| f==='rmbWhy'\) \? String\(t\.value\)\.slice\(0,200\)/.test(H));
t('before sending: an amount with no "what for" is asked about', /if\(num\(x\.rmb\)>0 && !String\(x\.rmbWhy\|\|''\)\.trim\(\)\) out\.push\(\{p, t:'<b>'\+nm\+'<\/b>: reimbursement of '/.test(fn('issues')));
t('the rules box tells the offices what it’s for', /<li><b>Reimbursed:<\/b> money someone spent for the office out of their own pocket/.test(H));
t('Heather’s review lists every one under 🧾 Reimbursements', /if\(num\(x\.rmb\)>0\) F\.rmb\.push\(/.test(fn('flags')) && /\['rmb','🧾 Reimbursements'\]/.test(H));

console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
