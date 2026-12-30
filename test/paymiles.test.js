/* COMMUTER PAY, THE CHART (30/12/2026). Heather: "This is what I use per trip to a location" - round-trip miles between two
   offices x the mileage rate. Cory: "remember scalable, so she should have the ability to change this in the future."
       node test/paymiles.test.js
   What a commute pays on the sheets: test/paycommutes.test.js. Here: the starting miles, her changes, and Settings. */
const fs=require('fs'), path=require('path');
const R=require(path.join(__dirname,'..','v1','payrules.js'));
const H=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fn=name=>{ const i=H.indexOf('function '+name+'('); if(i<0) return ''; let d=0, j=H.indexOf('{', i);
  for(let k=j;k<H.length;k++){ if(H[k]==='{') d++; else if(H[k]==='}'){ d--; if(!d) return H.slice(i, k+1); } } return ''; };
const line=re=>{ const m=H.match(re); if(!m) throw new Error('missing '+re); return m[0]; };

/* ---------- the starting miles ---------- */
const ks=Object.keys(R.MILES), offs=R.BASE_OFFICES.filter(o=>!o.self), have=(a,b)=>R.MILES[R.pairKey(a,b)];
t('every pair is there once, under one key whichever way round it’s asked', ks.every(k=>R.pairKey(...k.split('|'))===k && R.pairKey(...k.split('|').reverse())===k) && ks.every(k=>k.split('|').every(o=>offs.some(q=>q.k===o))));
const unset=[]; offs.forEach((a,i)=>offs.slice(i+1).forEach(b=>{ if(have(a.k,b.k)===undefined) unset.push(R.pairKey(a.k,b.k)); }));
t('every pair of offices has its miles; Lubbock and Cruces LCO is 768 (her chart had two numbers; Heather 30/12: "it’s 768")', !unset.length && ks.length===28 && have('lubbock','cruceslco')===768);
t('the two Las Cruces offices: no commuter pay between them (0)', have('crucesffo','cruceslco')===0);

/* ---------- a row's pay ---------- */
const M=R.milesOn([], '2027-01-01'), pay=(x,from,m,r)=>R.commutePay(x, from, m||M, r||0.76, R.BASE_OFFICES);
t('the same both ways', pay({com:1, comTo:'Lubbock'},'clovis').amt===142.88 && pay({com:1, comTo:'Clovis'},'lubbock').amt===142.88);
t('each round trip is rounded to the cent, then counted (3 trips = 3 times what the chart says)', pay({com:3, comTo:'Lubbock'},'clovis',M,0.765).amt===431.46 && pay({com:3, comTo:'Lubbock'},'clovis',M,0.765).each===143.82);
t('no commute = null; no office, its own office or an unknown one = nothing paid, "where"', pay({com:0, comTo:'Hobbs'},'clovis')===null && ['', 'Clovis', 'Nowhere'].every(to=>{ const c=pay({com:1, comTo:to},'clovis'); return c.amt===0 && c.why==='where'; }));
const noM=Object.assign({}, M); delete noM['cruceslco|lubbock'];     // a pair nobody has set yet (a new office)
t('no miles for the pair = nothing paid, "miles"; 0 miles = "close"', pay({com:1, comTo:'Lubbock'},'cruceslco',noM).why==='miles' && pay({com:1, comTo:'Lubbock'},'cruceslco',noM).amt===0 && pay({com:1, comTo:'Cruces LCO'},'crucesffo').why==='close');

/* ---------- her changes ---------- */
const ch=R.cleanMiles({changes:[{id:'b', from:'2027-02-07', m:{'clovis|lubbock':190}}, {id:'a', from:'2027-01-10', m:{'lubbock|clovis':'186.04', 'cruceslco|lubbock':716, 'clovis|clovis':5, 'hobbs':9, 'hobbs|clovis':-1, 'carlsbad|hobbs':99999, 'mansfield|hobbs':''}},
  {from:'not a date', m:{'clovis|lubbock':1}}, null, {from:'2027-01-10', m:{}}, {from:'2027-01-10'}]});
t('only sound changes are kept: a real start day, two different offices, sensible miles - in start order', ch.map(c=>c.id).join()==='a,b' && JSON.stringify(ch[0].m)==='{"clovis|lubbock":186,"cruceslco|lubbock":716}');
const on=(d,k)=>R.milesOn(ch,d)[k];
t('each starts with its pay period; the ones before keep the miles they were paid at', on('2027-01-09','clovis|lubbock')===188 && on('2027-01-10','clovis|lubbock')===186 && on('2027-02-06','clovis|lubbock')===186 && on('2027-02-07','clovis|lubbock')===190 && on('2027-01-09','cruceslco|lubbock')===768 && on('2027-01-10','cruceslco|lubbock')===716);
t('…and the starting miles themselves are never touched', R.MILES['clovis|lubbock']===188 && R.MILES['cruceslco|lubbock']===768);
t('junk instead of a list = no changes', [null, 'x', {}, {changes:'x'}, []].every(x=>R.cleanMiles(x).length===0));

/* ---------- Settings: the card, with the page's own code ---------- */
function card(o){ o=o||{};
  const base=R.BASE_OFFICES.concat(o.more||[]), OFF=Object.fromEntries(base.map(q=>[q.k,q])), idx=n=>n-20;
  return new Function('PR','OFFICES','OFF','O','P', `
    const S={milesCh:O.ch||[]}, LIVEPAY=O.live||false, MILESCH=PR.cleanMiles({changes:O.ch||[]}), BEFORE=false, CUR=O.cur||27, NEXT=CUR+1, NOW='2026-12-30';
    const holCan=()=>O.can!==false, enteredCount=n=>n<=(O.entered||0) ? 1 : 0, rt=()=>Object.assign({}, PR.RATES, {mile:O.mile||0.76});
    const num=v=>{ const n=parseFloat(v); return isFinite(n)?n:0; }, r2=n=>Math.round(n*100)/100, esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'), money=n=>'$'+r2(n).toFixed(2), lab=n=>'#'+n, span=()=>'dates', fmt=d=>d;
    ${line(/const perMile=[^\n]*/)} ${line(/const milesCh=[^\n]*/)} ${line(/const milesFrom=[^\n]*/).replace(/\s*\/\/.*/,'')}
    ${fn('rateStarts')} ${fn('nOfStart')} ${line(/const milesCan=[^\n]*/)} ${line(/const milesOffs=[^\n]*/)} ${line(/const offN=[^\n]*/)} ${line(/const milesStart=[^\n]*/)} ${fn('milesCard')}
    return milesCard();`)(R, base, OFF, o, n=>Object.assign({}, R.period(idx(n)), {n}));
}
const box=(h,a,b)=>(h.match(new RegExp('data-v="'+a+'\\|'+b+'"[^>]*>([\\s\\S]*?)</button>'))||[])[1];
{ const h=card();
  t('the chart reads like hers: what a round trip pays, with the miles under it, both ways round', box(h,'clovis','lubbock')==='$142.88<small>188 mi</small>' && box(h,'lubbock','clovis')==='$142.88<small>188 mi</small>' && box(h,'carlsbad','hobbs')==='$107.92<small>142 mi</small>');
  t('…every office but Zihua Partners (nobody commutes there), 8 x 7 boxes', (h.match(/data-act="milesedit"/g)||[]).length===56 && !/Zihua/.test(h));
  t('…Lubbock and Cruces LCO is paid like the rest, both ways round: 768 miles, $583.68; nothing is left to set', box(h,'lubbock','cruceslco')==='$583.68<small>768 mi</small>' && box(h,'cruceslco','lubbock')==='$583.68<small>768 mi</small>' && !/No miles yet|Set miles/.test(h));
  t('…the two Las Cruces offices: "No pay"', box(h,'crucesffo','cruceslco')==='No pay');
  t('…at the mileage rate of the pay period in progress', box(card({mile:0.765}),'clovis','lubbock')==='$143.82<small>188 mi</small>' && /the miles × \$0\.765, the mileage rate above/.test(card({mile:0.765})));
}
{ const h=card({more:[{k:'xnewtown', n:'Newtown', co:'Example Co'}]});
  t('AN OFFICE ADDED LATER is in the chart by itself, asking for its miles (nothing to build)', (h.match(/data-act="milesedit"/g)||[]).length===72 && box(h,'clovis','xnewtown')==='Set miles' && /<b>No miles yet:<\/b>[^<]*and 5 more\. A commute between them isn’t paid/.test(h));
}
{ const live={live:true, entered:27, ch:[{id:'z', from:R.period(9).start, m:{'clovis|lubbock':190}, at:'2026-12-30T10:00'}]}, h=card(live), st=R.period(9).start;
  t('a change coming up is shown in its box and listed, with Undo while its pay period isn’t entered', /188 mi<\/small><small>190 mi from #29</.test(box(h,'clovis','lubbock')) && /Clovis and Lubbock: 190 miles/.test(h) && /data-act="milesundo" data-v="z"/.test(h));
  t('…once that pay period is entered: no Undo, and it’s the miles in use', !/milesundo/.test(card(Object.assign({}, live, {cur:29, entered:29}))) && box(card(Object.assign({}, live, {cur:29, entered:29})),'clovis','lubbock')==='$144.40<small>190 mi</small>');
  t('live: it says which pay period commuter pay starts with, until that one has begun to be sent', /It starts with pay period #28\./.test(h) && !/It starts with/.test(card({live:true, cur:28, entered:28})));
  t('someone who can only look sees the chart and changes nothing', !/<button/.test(card({can:false})) && /\$142\.88<small>188 mi<\/small>/.test(card({can:false})));
}
/* ---------- saving ---------- */
{ const i=H.indexOf("if(act==='milesok' && milesCan()"), A=H.slice(i, H.indexOf("if(act==='rateedit' && rateCan()){"));
  t('Save: only with a pay period no office has been entered for, only the boxes that changed, never a blank over miles that were set', i>0 && /if\(rateStarts\(\)\.indexOf\(m\)<0\)\{ err\('Pick a pay period that hasn’t been entered yet\.'\); return; \}/.test(A) && /if\(r!==had\) ch\[k\]=r;/.test(A) && /\|\| had!==undefined\) bad=bad\|\|i; return; \}/.test(A));
  t('Undo: only while its pay period isn’t entered', /if\(!c \|\| c\.from<min\)\{ toast\('That pay period has been entered - it stays as it was paid'\); return; \}/.test(A));
  t('a save that doesn’t reach SharePoint changes nothing and says so', /e=>toast\('Not saved - '\+[^\n]*Nothing changed\.'\)/.test(fn('milesSave')) && R.MILES_KEY==='ph_pay_miles' && /PH_STORE\.update\(PR\.MILES_KEY, cur=>/.test(fn('milesSave')));
  t('miles that didn’t read are reported, never quietly treated as no changes; the offices’ own side doesn’t load them', /LIVE\.unread\.push\('the miles between offices'\)/.test(fn('loadMiles')) && /lv==='send' \? null : Promise\.all\(\[[^\n]*loadMiles\(\)\]\)/.test(H));
}

console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
