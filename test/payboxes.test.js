/* WHO GETS A GOAL BOX AND A TC/OM BOX (01/12/2026).
       node test/payboxes.test.js

   Heather 30/11: "can I make it to where I turn the boxes off for certain people ... a box that show up for everyone for
   TC/OM Bonus and really I only need it for TC and OMs. Also, goal bonus shows up for the Zihua Partners employees and we
   will not ever be a part of that one." Settings: Goal by office (Yes / No), TC/OM by person (everyone, or only the people
   she chooses). Only an EMPTY box goes - a typed amount or an Add to payroll line always shows. The page's own code is
   cut out of payroll.html and run on made-up people (the same harness as payreimb.test.js). Made-up names only. */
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
    return {cleanBoxes, boxFor, calc, withAdds, addsOn, addLines, combEntries, entryCalc, combined, histList, csv};`)(PR, OFF, OFFICES, PEOPLE, SH, P, list, ENT, CAP, BX);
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


const boxesOf=(html,id)=>({goal:new RegExp('data-hf="goal" data-p="'+id+'"').test(html), tcom:new RegExp('data-hf="tcom" data-p="'+id+'"').test(html)});
const dashes=(html,f)=>(html.match(new RegExp('class="nobox" title="No '+f+' box for them','g'))||[]).length;
const AT='2026-11-30T11:00';

/* 1. nothing saved: every box, exactly as before */
{ const e=page([], {}, false, undefined), h=e.combined(25);
  t('nothing saved = every person gets a Goal box and a TC/OM box (as before)', ['a','b','c'].every(id=>boxesOf(h,id).goal && boxesOf(h,id).tcom) && dashes(h,'Goal')===0 && dashes(h,'TC/OM')===0);
  t('…what is saved is cleaned: junk dropped, each once; no list = everyone for TC/OM',
    JSON.stringify(e.cleanBoxes({goalOff:['hobbs','hobbs',7,''], tcom:['a','a',null]}))==='{"goalOff":["hobbs"],"tcom":["a"]}' &&
    JSON.stringify(e.cleanBoxes(null))==='{"goalOff":[],"tcom":null}' && JSON.stringify(e.cleanBoxes({tcom:'a'}))==='{"goalOff":[],"tcom":null}'); }

/* 2. Goal off at one office (her Zihua Partners), TC/OM only for the people she chose */
{ const BX={goalOff:['hobbs'], tcom:['a']}, e=page([], {}, false, BX), h=e.combined(25);
  t('Goal: no box for anyone at the office switched to No (Casey at Hobbs); the others keep theirs', !boxesOf(h,'c').goal && boxesOf(h,'a').goal && boxesOf(h,'b').goal);
  t('TC/OM: a box only for the person chosen (Avery); Blake and Casey get none', boxesOf(h,'a').tcom && !boxesOf(h,'b').tcom && !boxesOf(h,'c').tcom);
  t('…a box that isn’t there shows a dash that says why on hover', dashes(h,'Goal')===1 && dashes(h,'TC/OM')===2);
  t('…Extra is never touched: everyone keeps an Extra box', ['a','b','c'].every(id=>new RegExp('data-hf="extra" data-p="'+id+'"').test(h)));
  const before=page([], {}, false, undefined).combined(25), tot=(x,k,id)=>(x.match(new RegExp('id="ct-'+k+'-'+id+'"><<([\\d.]+)>>'))||[])[1];
  t('…and no Total changes (only empty boxes go)', ['carlsbad-a','carlsbad-b','hobbs-c'].every(s=>{ const [k,id]=s.split('-'); return tot(h,k,id)===tot(before,k,id) && tot(h,k,id)!==undefined; })); }

/* 3. an amount already there always shows - never hidden from Heather or from Total */
{ const BX={goalOff:['hobbs'], tcom:[]}, e=page([{id:'t1', key:25, to:{k:'person', o:'carlsbad', pid:'b'}, col:'tcom', amt:75, what:'Example bonus', at:AT}], {}, false, BX);
  e.SH.hobbs.rows.c.goal=50;
  const h=e.combined(25);
  t('a Goal amount already typed keeps its box (so she can see it and change it), even with Goal switched off there', /data-hf="goal" data-p="c" value="50"/.test(h));
  t('an Add to payroll TC/OM line still shows under the column for someone without a box', /data-p="b"/.test(h) && />\+ <<75>> · Example bonus</.test(h));
  t('…and the download still has both', (()=>{ const r=csvRows(e); return +r['Casey Example'].goal===50 && +r['Blake Example'].tcom===75; })()); }

/* 4. a sheet marked entered: no boxes at all, as before - and no dashes either (the amount or a plain blank shows) */
{ const e=page([], {carlsbad:{at:AT}, hobbs:{at:AT}}, false, {goalOff:['hobbs'], tcom:['a']}), h=e.combined(25);
  t('entered in payroll: nothing to type, no dashes', !/data-hf="(goal|tcom)"/.test(h) && dashes(h,'Goal')===0 && dashes(h,'TC/OM')===0); }

/* back to "Everyone" and then "Only the people I choose" again: her own list comes back, not the team list's */
{ const e=page([], {}, false, undefined);
  t('her list is kept while it’s "Everyone" (and dropped once she has a list again)',
    JSON.stringify(e.cleanBoxes({tcom:null, tcomWas:['a','b']}))==='{"goalOff":[],"tcom":null,"tcomWas":["a","b"]}' &&
    JSON.stringify(e.cleanBoxes({tcom:['a'], tcomWas:['b']}))==='{"goalOff":[],"tcom":["a"]}');
  t('…"Everyone" keeps it; choosing again brings it back (the team list only the first time)',
    /b\.tcomWas=b\.tcom; b\.tcom=null;/.test(H) && /b\.tcom=back \? b\.tcomWas : tcomSuggest\(\);/.test(H)); }

/* the page */
const H2=H;
t('the answer at a glance under the question: Goal box offices, TC/OM box people', /<ul class="bxsum"><li><b>Goal box:<\/b> /.test(H) && /<li><b>TC\/OM box:<\/b> /.test(H));
t('Settings card: a plain question, TC/OM as two labelled choices, offices down the side with Yes / No for Goal',
  /<h2>Who gets a Goal box and a TC\/OM box\?<\/h2>/.test(H2) && /opt\(!b\.tcom,'tcomall','Everyone'/.test(H2) && /opt\(!!b\.tcom,'tcomsome','Only the people I choose'/.test(H2) &&
  /<th>Office<\/th><th>Goal box<\/th><th>TC\/OM box<\/th>/.test(H2) && /\(on\?'Yes':'No'\)/.test(fn('boxCard')) && /h\+=boxCard\(\);\n    h\+=togCard\(\);/.test(H2));
t('kept in her own settings.json (`boxes`), read back on load; other settings kept', /x\.boxes=b; return x;/.test(fn('boxSave')) && /BOXES=cleanBoxes\(st\.boxes\);/.test(H2));
t('"Only the people I choose" starts from the team list: sheet senders + office manager / TC by team or job, matched by email or name',
  /sends\.has\(low\(r\.email\)\) \|\| isTCOM\(r\.role\) \|\| \(r\.teams\|\|\[\]\)\.some\(isTCOM\)/.test(fn('tcomSuggest')) &&
  /\/office manager\|treatment coord\|\^tcs\?\$\/i/.test(H2));
t('only whoever manages payroll can change it', /if\(act==='goalbox' && holCan\(\) && OFF\[v\]\)/.test(H2) && /if\(act==='tcomsome' && holCan\(\)\)/.test(H2) && /if\(!b\.tcom \|\| !p \|\| !holCan\(\)\) return;/.test(H2));

console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
