/* COMMUTES ON THE MAIN SHEET (hc389, 30/12/2026). Heather: "when someone commutes, it does not translate over to the
   main payroll sheet ... there is nothing to indicate that on the main sheet."
       node test/paycommutes.test.js

   The office types round trips + which office. That was saved but shown nowhere on Heather's side (only the rare
   "exception commuter $" was). Now: beside the name on the combined sheet, in "Worth a second look", in the download's
   Notes and in the look-up by person. NO amount is worked out: Home-Brace doesn't have the commuter rate, so it says so.
   The page's own code is cut out of payroll.html and run on made-up people. */
const fs=require('fs'), path=require('path');
const PR=require(path.join(__dirname,'..','v1','payrules.js'));
const H=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fn=name=>{ const i=H.indexOf('function '+name+'('); if(i<0) throw new Error('missing function '+name); let d=0; const j=H.indexOf('{', i);
  for(let k=j;k<H.length;k++){ if(H[k]==='{') d++; else if(H[k]==='}'){ d--; if(!d) return H.slice(i, k+1); } } return ''; };
const line=re=>{ const m=H.match(re); if(!m) throw new Error('missing '+re); return m[0]; };

/* ---------- the words (payrules.js) ---------- */
const C=PR.commutes||(()=>null);
t('one round trip, with the office', JSON.stringify(C({com:1, comTo:'Hobbs'}))===JSON.stringify({n:1, to:'Hobbs', short:'1 commute · Hobbs', long:'1 round trip to Hobbs'}));
t('two, and typed as text', C({com:'2', comTo:'Hobbs'}).long==='2 round trips to Hobbs' && C({com:'2', comTo:'Hobbs'}).short==='2 commutes · Hobbs');
t('no office picked: still shown, never hidden', C({com:1}).short==='1 commute' && C({com:1, comTo:' '}).long==='1 round trip');
t('none, blank, 0 or junk: nothing', [undefined, {}, {com:0, comTo:'Hobbs'}, {com:''}, {com:'x'}, {com:-1}].every(x=>C(x)===null));

/* ---------- the page's own code, with what's around it stubbed ---------- */
const SRC=[line(/const num=[^\n]*/), line(/const r2=[^\n]*/), line(/const cutVal=[^\n]*/), line(/const cutBy=[^\n]*/), line(/const cutText=[^\n]*/), line(/const otOK=[^\n]*/),
  line(/const daySet=[^\n]*/), line(/const MERGE_KEEP=[^\n]*/), line(/const csvCell=[^\n]*\n[^\n]*/),
  line(/const ADD_COLS=[^\n]*/), line(/const addColName=[^\n]*/), line(/const addInto=[^\n]*/), line(/const addsFor=[^\n]*/), line(/const homeRow=[^\n]*/),
  line(/const enteredBefore=[^\n]*/), line(/const addOffs=[^\n]*/), fn('addsOn'), fn('withAdds'), line(/const addLines=[^\n]*/), line(/const addsNote=[^\n]*/),
  line(/let BOXES=[^\n]*/), fn('cleanBoxes'), line(/const boxes=[^\n]*/), fn('boxFor'), line(/const noBox=[^\n]*/),
  fn('calc'), fn('sections'), fn('combEntries'), fn('mergeX'), fn('oneBonus'), fn('entryCalc'), fn('specColsG'), fn('combined'), fn('csv'), fn('flags'), fn('lookHTML')].join('\n');
const OFFICES=[{k:'carlsbad', n:'Carlsbad', co:'Example Co A'}, {k:'hobbs', n:'Hobbs', co:'Example Co B'}, {k:'clovis', n:'Clovis', co:'Example Co C'}];
const OFF=Object.fromEntries(OFFICES.map(o=>[o.k,o]));
const PEOPLE={
  a:{id:'a', n:'Avery Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  b:{id:'b', n:'Blake Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  m:{id:'m', n:'Morgan Example', offices:['carlsbad','hobbs'], start:'2020-01-01', bonus:100}};
function page(rowsC, rowsH, together, typedLook){
  const SH={carlsbad:{status:'sent', rows:rowsC}, hobbs:{status:'sent', rows:rowsH||{}}}, CAP=[];
  return new Function('PR','OFF','OFFICES','PEOPLE','SH','P','CAP','GROUPS','look', `
    const get=(n,k)=>(n===25 && SH[k])||{status:'none', rows:{}, docs:{}}, rowPeople=(n,k)=>Object.keys(get(n,k).rows).map(id=>PEOPLE[id]);
    const adds=()=>[], nOfP=k=>k, entOff=()=>({at:'2026-12-29'}), enteredOf=()=>({at:'2026-12-29'}), everyone=()=>Object.values(PEOPLE);
    const bonusOf=p=>p.bonus, rt=()=>PR.RATES, eligible=(p,d)=>PR.eligible(p.start,d), specUsd=()=>0, TOGON=()=>true, togGroups=()=>GROUPS;
    const S={added:[], bonus:{}, removed:{}}, LIVEPAY=false, LIVE={}, RECENT=0, CUR=25, NEXT=26, FIRST_N=25, NOW='2026-12-29';
    const lab=n=>'#'+n, esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'), span=()=>'span', fmt=()=>'date', hrs=n=>String(n), money=n=>'$'+n, disp=p=>p.n, poss=n=>n+'’s', byLast=(a,b)=>a.n<b.n?-1:1;
    const R=()=>({ro:false}), offTint=()=>'', entTick=()=>'', whoSends=()=>'Someone', combHead=()=>'<tr class="hd"></tr>', hin=(k,p,f,v)=>'<i>'+(v||'')+'</i>';
    const otCell=()=>'', ownColsG=()=>[], ownUsd=()=>0, ownEach=()=>false, specCols=()=>[], specShow=()=>'', SPBON=()=>false, spbHas=()=>false, spbLine=()=>'', sender=()=>'';
    const docRows=()=>[], DOCPAYON=()=>false, docPay=()=>null, dayN=()=>'', daysText=()=>'', holCan=()=>true, rateStarts=()=>[];
    let NC=17;
    class Blob{ constructor(parts){ CAP.push(parts.join('')); } }
    const document={createElement:()=>({click(){}, remove(){}}), body:{appendChild(){}}}, URL={createObjectURL:()=>'', revokeObjectURL(){}}, setTimeout=()=>{};
    ${SRC}
    return {combined:()=>combined(25), flags:()=>flags(25), csv:()=>{ csv(25); return CAP[CAP.length-1]; }, look:()=>lookHTML()};`)
    (PR,OFF,OFFICES,PEOPLE,SH,n=>Object.assign({}, PR.period(n-20), {n}),CAP,together?[['carlsbad','hobbs']]:[],typedLook||'');
}
const nameCell=(h,n)=>(h.match(new RegExp('<td class="nm"><b>'+n+'</b>([\\s\\S]*?)</td>'))||[])[1];
const total=(h,id)=>(h.match(new RegExp('id="ct-[a-z_]+-'+id+'">([^<]*)<'))||[])[1];
const csvLine=(s,n)=>s.split('\r\n').find(l=>l.indexOf(n)===0)||'';
const W={w1:38, w2:36, bonus:'full'};

{ /* Heather's case: one commute, nothing else on the row - and the pay period is already entered in payroll */
  const p=page({a:Object.assign({com:1, comTo:'Hobbs'}, W), b:Object.assign({}, W)}), q=page({a:Object.assign({}, W), b:Object.assign({}, W)});
  const h=p.combined(), a=nameCell(h,'Avery Example');
  t('main sheet: "1 commute · Hobbs" beside the name (that column never scrolls away)', /class="pill p-info com"[^>]*>🚙 1 commute · Hobbs<\/span>/.test(a||''));
  t('…hovering says the round trips, and that the pay isn’t added', /title="1 round trip to Hobbs\. Commuter pay isn’t added for you - it isn’t in Total\."/.test(a||''));
  t('…nobody else gets one', nameCell(h,'Blake Example')==='');
  t('…and no pay changes: every Total is what it was', total(h,'a')===total(q.combined(),'a') && total(h,'a')==='$200');   // $100 bonus + $100 Thanksgiving
  t('…the words under the sheet say what 🚙 means', /🚙 beside a name = they commuted to another office/.test(h));
  const F=p.flags().com;
  t('"Worth a second look": who, how many, where, and that it isn’t in Total', F.length===1 && F[0].p.id==='a' && F[0].w==='1 round trip to Hobbs' && F[0].g==='Not in Total' && F[0].k==='info' && F[0].o.k==='carlsbad' && !!F[0].t);
  t('…with its own heading and chip, just before exception commuter pay', /\['com','🚙 Commutes'\],\['pay','💵 Exception commuter pay'\]/.test(H));
  t('download for Excel: said in Notes, no column moved', /\[Commuted: 1 round trip to Hobbs\]$/.test(csvLine(p.csv(),'Avery Example').replace(/"$/,'')) &&
    csvLine(p.csv(),'Avery Example').split(',').length===csvLine(q.csv(),'Avery Example').split(',').length);
  t('…no commute: the row is the same as before, to the character', csvLine(p.csv(),'Blake Example')===csvLine(q.csv(),'Blake Example') && !/Commuted/.test(q.csv()));
  t('Gusto’s file doesn’t change', PR.gustoRow({first:'A',last:'E'}, PR.calc(PEOPLE.a, {w1:38,w2:36,com:1,comTo:'Hobbs'}, PR.period(2)), 'x').join()===PR.gustoRow({first:'A',last:'E'}, PR.calc(PEOPLE.a, {w1:38,w2:36}, PR.period(2)), 'x').join());
}
{ /* notes and exception commuter pay keep working beside it */
  const p=page({a:Object.assign({com:2, comTo:'Clovis', exc:75, notes:'Example training'}, W)}), F=p.flags(), h=p.combined();
  t('with exception commuter pay: both show, the $ still in Extra and Total', F.com.length===1 && F.pay.length===1 && /\+ \$75 commuter/.test(h) && total(h,'a')==='$275');
  t('…the office’s note comes first in the download', /Example training \[Commuted: 2 round trips to Clovis\]/.test(p.csv()));
}
{ /* someone at two offices */
  const rc={m:Object.assign({com:1, comTo:'Clovis'}, W)}, rh={m:{w1:0, w2:0, bonus:'full', com:2, comTo:'Carlsbad'}};
  const tog=page(rc, rh, true).combined(), apart=page(rc, rh, false).combined();
  t('offices entered together: one row, the round trips added, both offices named', /🚙 3 commutes · Clovis, Carlsbad</.test(nameCell(tog,'Morgan Example')||''));
  t('…apart: each office’s own', /🚙 1 commute · Clovis</.test(apart) && /🚙 2 commutes · Carlsbad</.test(apart));
}
t('the look-up by person shows it too', /1 round trip to Hobbs/.test(page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, 'Avery Example').look()) && !/round trip/.test(page({a:Object.assign({}, W)}, {}, false, 'Avery Example').look()));
t('an office name is escaped, never HTML', !/<img/.test(page({a:Object.assign({com:1, comTo:'<img src=x>'}, W)}).combined()));

console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
