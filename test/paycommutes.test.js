/* COMMUTES ON THE MAIN SHEET (hc389, 30/12/2026). Heather: "when someone commutes, it does not translate over to the
   main payroll sheet ... there is nothing to indicate that on the main sheet."
       node test/paycommutes.test.js

   The office types round trips + which office. That was saved but shown nowhere on Heather's side (only the rare
   "exception commuter $" was). Now: beside the name on the combined sheet, in "Worth a second look", in the download's
   Notes and in the look-up by person. ITS PAY since 30/12/2026 (Heather's chart: round-trip miles x the mileage rate, in
   Reimburse, never in Total) - except in the pay periods before it started, which keep what they were and say so.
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
  line(/const perMile=[^\n]*/), fn('comPay'), line(/const comSay=[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/),
  line(/let BOXES=[^\n]*/), fn('cleanBoxes'), line(/const boxes=[^\n]*/), fn('boxFor'), line(/const noBox=[^\n]*/),
  fn('calc'), fn('sections'), fn('combEntries'), fn('mergeX'), fn('oneBonus'), fn('entryCalc'), fn('specColsG'), fn('combined'), fn('csv'), fn('flags'), fn('lookHTML')].join('\n');
const OFFICES=[{k:'carlsbad', n:'Carlsbad', co:'Example Co A'}, {k:'hobbs', n:'Hobbs', co:'Example Co B'}, {k:'clovis', n:'Clovis', co:'Example Co C'}];
const OFF=Object.fromEntries(OFFICES.map(o=>[o.k,o]));
const PEOPLE={
  a:{id:'a', n:'Avery Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  b:{id:'b', n:'Blake Example', offices:['carlsbad'], start:'2020-01-01', bonus:100},
  m:{id:'m', n:'Morgan Example', offices:['carlsbad','hobbs'], start:'2020-01-01', bonus:100}};
function page(rowsC, rowsH, together, typedLook, O){     // O.before = a pay period from before commuter pay; O.ch = her changes to the miles; O.mile = the rate
  O=O||{};
  const SH={carlsbad:{status:'sent', rows:rowsC}, hobbs:{status:'sent', rows:rowsH||{}}}, CAP=[];
  return new Function('PR','OFF','OFFICES','PEOPLE','SH','P','CAP','GROUPS','look','O', `
    const get=(n,k)=>(n===25 && SH[k])||{status:'none', rows:{}, docs:{}}, rowPeople=(n,k)=>Object.keys(get(n,k).rows).map(id=>PEOPLE[id]);
    const adds=()=>[], nOfP=k=>k, entOff=()=>({at:'2026-12-29'}), enteredOf=()=>({at:'2026-12-29'}), everyone=()=>Object.values(PEOPLE);
    const bonusOf=p=>p.bonus, rt=()=>Object.assign({}, PR.RATES, O.mile ? {mile:O.mile} : {}), milesFrom=()=>O.before ? '9999-01-01' : '', milesCh=()=>PR.cleanMiles({changes:O.ch||[]}), milesCan=()=>true, leftPill=()=>'', eligible=(p,d)=>PR.eligible(p.start,d), specUsd=()=>0, TOGON=()=>true, togGroups=()=>GROUPS;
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
    (PR,OFF,OFFICES,PEOPLE,SH,n=>Object.assign({}, PR.period(n-20), {n}),CAP,together?[['carlsbad','hobbs']]:[],typedLook||'',O);
}
const nameCell=(h,n)=>(h.match(new RegExp('<td class="nm"><b>'+n+'</b>([\\s\\S]*?)</td>'))||[])[1];
const total=(h,id)=>(h.match(new RegExp('id="ct-[a-z_]+-'+id+'">([^<]*)<'))||[])[1];
const csvLine=(s,n)=>s.split('\r\n').find(l=>l.indexOf(n)===0)||'';
const W={w1:38, w2:36, bonus:'full'};

const reimb=(h,id)=>(h.match(new RegExp('id="ct-[a-z_]+-'+id+'">[^<]*</b></td><td class="n">([^<]*)'))||[])[1];
const under=(h,id)=>(h.match(new RegExp('id="ct-[a-z_]+-'+id+'">[\\s\\S]*?</tr>'))||[''])[0];
const NOBODY=page({a:Object.assign({}, W), b:Object.assign({}, W)});

{ /* Heather's case: one commute, nothing else on the row. Carlsbad to Hobbs = 142 miles x $0.76 = $107.92, the amount on her own #20 sheet */
  const p=page({a:Object.assign({com:1, comTo:'Hobbs'}, W), b:Object.assign({}, W)}), q=NOBODY, h=p.combined(), a=nameCell(h,'Avery Example');
  t('main sheet: "1 commute · Hobbs" beside the name (that column never scrolls away)', /class="pill p-info com"[^>]*>🚙 1 commute · Hobbs<\/span>/.test(a||''));
  t('…hovering says how it’s worked out', /title="1 round trip to Hobbs: 142 miles × \$0\.76 = \$107\.92\. In Reimburse, not in Total\."/.test(a||''));
  t('…nobody else gets one', nameCell(h,'Blake Example')==='');
  t('its pay is in Reimburse by itself: $107.92, with what it’s for under it', reimb(h,'a')==='$107.92' && />incl\. \$107\.92 · commute to Hobbs</.test(under(h,'a')) && reimb(h,'b')==='$0');
  t('…and in the office’s and the All offices Reimburse', (h.match(/<tr class="subt">[\s\S]*?<\/tr>/)||[''])[0].indexOf('$107.92')>0 && (h.match(/<tr class="grand">[\s\S]*?<\/tr>/)||[''])[0].indexOf('$107.92')>0);
  t('…never in Total: every Total is what it was', total(h,'a')===total(q.combined(),'a') && total(h,'a')==='$200');   // $100 bonus + $100 Thanksgiving
  t('…the words under the sheet say what 🚙 means and where the pay is', /🚙 beside a name = they commuted to another office \(round trips\); its pay is in Reimburse\./.test(h) && /commuter pay \(the round-trip miles between the two offices at the same rate\)/.test(h));
  const F=p.flags().com;
  t('"Worth a second look": who, how many, where, the miles and the pay', F.length===1 && F[0].p.id==='a' && F[0].w==='1 round trip to Hobbs · 142 miles' && F[0].g==='$107.92' && F[0].k==='info' && F[0].o.k==='carlsbad' && !F[0].btn);
  t('…with its own heading and chip, just before exception commuter pay', /\['com','🚙 Commutes'\],\['pay','💵 Exception commuter pay'\]/.test(H));
  const ca=csvLine(p.csv(),'Avery Example'), cq=csvLine(q.csv(),'Avery Example');
  t('download for Excel: in the Reimburse column and said in Notes, no column moved', /\[Commuted: 1 round trip to Hobbs, \$107\.92 in Reimburse\]"?$/.test(ca) && ca.split(',')[9]==='107.92' && cq.split(',')[9]==='' && ca.replace(/"[^"]*"/,'x').split(',').length===cq.split(',').length);
  t('…no commute: the row is the same as before, to the character', csvLine(p.csv(),'Blake Example')===csvLine(q.csv(),'Blake Example') && !/Commuted/.test(q.csv()));
}
{ /* two round trips, together with everything else that lands in Reimburse */
  const p=page({a:Object.assign({com:2, comTo:'Clovis', exc:75, notes:'Example training', mkt:10, rmb:20, rmbWhy:'Example'}, W)}), F=p.flags(), h=p.combined();
  t('two round trips pay twice (2 × $279.68), added to the miles and what the office reimbursed', reimb(h,'a')==='$'+(559.36+7.6+20) && />incl\. \$559\.36 · 2 commutes to Clovis</.test(h) && /= \$279\.68 a round trip, \$559\.36 in all\./.test(h));
  t('with exception commuter pay: both show, the $ still in Extra and Total', F.com.length===1 && F.pay.length===1 && /\+ \$75 commuter/.test(h) && total(h,'a')==='$275');
  t('…the office’s note comes first in the download', /Example training \[Commuted: 2 round trips to Clovis, \$559\.36 in Reimburse\]/.test(p.csv()));
}
{ /* the rate and the miles are Heather's to change */
  t('the mileage rate changes it too: 142 × $0.765 = $108.63', reimb(page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, '', {mile:0.765}).combined(),'a')==='$108.63');
  t('…and so do the miles she set, whichever of the two offices she typed them for', reimb(page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, '', {ch:[{id:'x', from:'2026-01-01', m:{'hobbs|carlsbad':150}}]}).combined(),'a')==='$114');
  t('…a change that starts later doesn’t reach this pay period', reimb(page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, '', {ch:[{id:'x', from:'2030-01-01', m:{'carlsbad|hobbs':150}}]}).combined(),'a')==='$107.92');
}
{ /* nothing is ever paid on a guess */
  const no=page({a:Object.assign({com:1, comTo:'New Town'}, W), b:Object.assign({com:1}, W)}), h=no.combined(), F=no.flags().com;
  t('no office picked, or one that isn’t there: not paid, said in red under Reimburse, and asked in the second look', reimb(h,'a')==='$0' && reimb(h,'b')==='$0' && (h.match(/Commute not paid: which office\?/g)||[]).length===2 && F.every(f=>f.g==='Which office?' && f.k==='bad'));
  OFFICES.push({k:'xnew', n:'Newtown', co:'Example Co D'}); OFF.xnew=OFFICES[3];
  const nw=page({a:Object.assign({com:1, comTo:'Newtown'}, W)}), g=nw.flags().com[0];
  t('an office with no miles yet: not paid, says so, and a button to set them', reimb(nw.combined(),'a')==='$0' && /Commute not paid: no miles to Newtown yet/.test(nw.combined()) && g.g==='No miles set' && g.k==='bad' && /data-act="milesedit" data-v="carlsbad\|xnew">Set miles</.test(g.btn));
  OFFICES.pop(); delete OFF.xnew;
  const cl=page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, '', {ch:[{id:'x', from:'2026-01-01', m:{'carlsbad|hobbs':0}}]});
  t('0 miles = too close for commuter pay (her policy): nothing paid, nothing in red', reimb(cl.combined(),'a')==='$0' && !/Commute not paid/.test(cl.combined()) && cl.flags().com[0].g==='No commuter pay' && cl.flags().com[0].k==='info');
}
{ /* THE PAY PERIODS BEFORE IT STARTED never change (entered and paid already) */
  const O={before:true}, p=page({a:Object.assign({com:1, comTo:'Hobbs'}, W), b:Object.assign({}, W)}, {}, false, 'Avery Example', O), h=p.combined();
  t('a pay period from before: Reimburse stays what it was, the commute still shows and says its pay isn’t added', reimb(h,'a')==='$0' && /Commuter pay isn’t added for you in this pay period\./.test(h) && /its pay isn’t added for you\./.test(h) && !/incl\. /.test(h) && !/commuter pay \(the round-trip/.test(h));
  t('…the second look and the download too', p.flags().com[0].g==='Not added' && /\[Commuted: 1 round trip to Hobbs\]"?$/.test(csvLine(p.csv(),'Avery Example')) && !/in Reimburse/.test(p.look()));
  t('…on the live site it starts with #2 of 2027, the first pay period no office had been entered for', PR.MILES_FROM===PR.period(PR.indexOfKey('2027-02')).start && /const milesFrom=\(\)=>LIVEPAY \? PR\.MILES_FROM : '';/.test(H));
}
{ /* someone at two offices: each office's own round trips, from that office */
  const rc={m:Object.assign({com:1, comTo:'Clovis'}, W)}, rh={m:{w1:0, w2:0, bonus:'full', com:2, comTo:'Carlsbad'}};
  const tog=page(rc, rh, true).combined(), apart=page(rc, rh, false).combined(), all='$'+(279.68+215.84);
  t('offices entered together: one row, the round trips added, both offices named', /🚙 3 commutes · Clovis, Carlsbad</.test(nameCell(tog,'Morgan Example')||''));
  t('…paid from the office each one was typed at: 1 Carlsbad-Clovis + 2 Hobbs-Carlsbad', reimb(tog,'m')===all && />incl\. \$279\.68 · commute to Clovis</.test(tog) && />incl\. \$215\.84 · 2 commutes to Carlsbad</.test(tog));
  t('…apart: each office’s own', /🚙 1 commute · Clovis</.test(apart) && /🚙 2 commutes · Carlsbad</.test(apart) && reimb(apart,'m')==='$279.68');
}
t('the look-up by person shows it too', /1 round trip to Hobbs · \$107\.92 in Reimburse/.test(page({a:Object.assign({com:1, comTo:'Hobbs'}, W)}, {}, false, 'Avery Example').look()) && !/round trip/.test(page({a:Object.assign({}, W)}, {}, false, 'Avery Example').look()));
t('an office name is escaped, never HTML', !/<img/.test(page({a:Object.assign({com:1, comTo:'<img src=x>'}, W)}).combined()));
{ /* Gusto: its reimbursement column, and never written into the office's own sheet */
  const row={w1:38, w2:36, com:1, comTo:'Hobbs'}, paid=Object.assign({cpay:107.92}, row), g=x=>PR.gustoRow({first:'A',last:'E'}, PR.calc(PEOPLE.a, x, PR.period(2)), 'x');
  t('Gusto’s file: in reimbursement (tax-free), nothing else on the line moves', g(paid)[16]===107.92 && g(row)[16]==='' && g(paid).filter((v,i)=>i!==16).join()===g(row).filter((v,i)=>i!==16).join());
  t('the amount is worked out each time, never saved on the office’s sheet', /const y=Object\.assign\(\{\}, x\);\n\s*if\(com && com\.amt\) y\.cpay=com\.amt;/.test(fn('withAdds')) && (H.match(/cpay/g)||[]).length===4);
}

console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
