/* PRODUCTION DASHBOARD STARTS FROM ORTHOFI (11/12/2026).
       node test/startsofi.test.js

   Heather: "This starts number is an estimation from when we first started. Now that we have OrthoFi API, could we make
   it the real number?" - and on Medicaid: "let's do only starts from Orthofi". The count is the Monthly Report's New
   starts rule (orthofi.js, way stt.all: every contract signed that month), from November 2026. Made-up numbers only. */
const fs=require('fs'), path=require('path');
const V1=path.join(__dirname,'..','v1');
const O=require(path.join(V1,'orthofi.js'));
global.PH_ORTHOFI=Object.assign({}, O);
let S=null; try{ S=require(path.join(V1,'startsofi.js')); }catch(_){ S=null; }
const ok=[], bad=[];
function t(name, cond){ let r=false; try{ r=!!(typeof cond==='function' ? cond() : cond); }catch(_){ r=false; } (r?ok:bad).push(name); }
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const has=f=>S && typeof S[f]==='function';

/* ---------- rules ---------- */
t('the module loads (PH_STARTSOFI)', !!S);
t('months: December 2026 -> November and December (the Monthly Report’s starts begin November 2026)', ()=>eq(S.monthsFor(2026,'2026-12'), ['2026-11','2026-12']));
t('months: a year before that -> none', ()=>eq(S.monthsFor(2025,'2026-12'), []));
t('months: January 2027 -> January only; viewing 2026 then -> November and December', ()=>eq(S.monthsFor(2027,'2027-01'), ['2027-01']) && eq(S.monthsFor(2026,'2027-01'), ['2026-11','2026-12']));
t('months: never a month that hasn’t come yet', ()=>eq(S.monthsFor(2027,'2026-12'), []));
const NOW=Date.UTC(2026,11,11,15,0,0), MIN=60000;
t('kept answers: this month fresh for 30 minutes', ()=>S.fresh({at:NOW-29*MIN, by:{}}, '2026-12', '2026-12', NOW)===true && S.fresh({at:NOW-31*MIN, by:{}}, '2026-12', '2026-12', NOW)===false);
t('kept answers: a finished month fresh for 12 hours', ()=>S.fresh({at:NOW-11*60*MIN, by:{}}, '2026-11', '2026-12', NOW)===true && S.fresh({at:NOW-13*60*MIN, by:{}}, '2026-11', '2026-12', NOW)===false);
t('kept answers: nothing kept = not fresh', ()=>S.fresh(null, '2026-11', '2026-12', NOW)===false);
const ANS={ok:true, by:{'1003':{groups:{'Comprehensive':{n:8}, 'Phase 1':{n:2}}}, '1004':{groups:{'Comprehensive':{n:5}, 'Re-Treatment':{n:1}}}, '2630':{groups:{'Limited':{n:1}}}}};
t('count: every treatment type signed that month, for that office’s OrthoFi locations only', ()=>S.countFor(ANS,[1003])===10 && S.countFor(ANS,[1004])===6 && S.countFor(ANS,[1003,2630])===11);
t('count: the same as the Monthly Report’s New starts (orthofi.js ways, stt.all)', ()=>S.countFor(ANS,[1004])===O.ways({stt:ANS},[1004]).starts.find(w=>w.way==='stt.all').v);
t('count: no answer -> null (never 0)', ()=>S.countFor(null,[1003])===null && S.countFor({ok:true},[1003])===null);
const off=()=>{ const z=()=>Array(12).fill(0); return [{n:'Hobbs', sAct:Object.assign(z(),{9:31,10:22,11:10}), sOfi:undefined},
  {n:'Newtown', sAct:Object.assign(z(),{10:4,11:3})}]; };
t('apply: OrthoFi’s count replaces the estimate in those months and is marked', ()=>{ const L=off(); const n=S.apply(L, 2026, {'2026-11':{Hobbs:22}, '2026-12':{Hobbs:9}});
  return n===2 && L[0].sAct[10]===22 && L[0].sAct[11]===9 && L[0].sOfi[10]===true && L[0].sOfi[11]===true && L[0].sAct[9]===31 && !L[0].sOfi[9]; });
t('apply: an office OrthoFi doesn’t cover (a 9th office) keeps its estimate, unmarked', ()=>{ const L=off(); S.apply(L, 2026, {'2026-12':{Hobbs:9}}); return L[1].sAct[11]===3 && !(L[1].sOfi && L[1].sOfi[11]); });
t('apply: only the year being shown (a 2027 count never lands on 2026’s January)', ()=>{ const L=off(); S.apply(L, 2026, {'2027-01':{Hobbs:5}}); return L[0].sAct[0]===0; });
t('markDemo (sandbox): marks November 2026 on, numbers untouched', ()=>{ const L=off(); S.markDemo(L, 2026, '2026-12'); return L[0].sOfi[10]===true && L[0].sOfi[11]===true && !L[0].sOfi[9] && L[0].sAct[11]===10; });
const F=Array(12).fill(false); F[10]=true; F[11]=true;
t('label: every month counted -> "Counted in OrthoFi"', ()=>S.label(F,[10,11])==='Counted in OrthoFi' && S.label(F,[11])==='Counted in OrthoFi');
t('label: none -> "Estimated from production"', ()=>S.label(F,[8,9])==='Estimated from production' && S.label(undefined,[11])==='Estimated from production');
t('label: a year that mixes them says which', ()=>S.label(F,[0,1,2,3,4,5,6,7,8,9,10,11])==='Nov–Dec counted in OrthoFi · Jan–Oct estimated');

/* ---------- load (production): a stand-in OrthoFi and device ---------- */
async function loads(){
  const store={}; global.localStorage={getItem:k=>store[k]===undefined?null:store[k], setItem:(k,v)=>{ store[k]=String(v); }, removeItem:k=>{ delete store[k]; }};
  global.PH_STORE={get:k=>Promise.resolve(k==='ph_orthofi' ? {v:1, map:{'1003':'Hobbs','1004':'Carlsbad'}} : null)};
  let calls=[], fail=false;
  global.PH_ORTHOFI.ask=b=>{ calls.push(b); if(fail) return Promise.reject(new Error('OrthoFi is down'));
    return Promise.resolve({ok:true, by:{'1003':{groups:{'Comprehensive':{n:b.params['contract-signed-on-start-date']==='2026-11-01'?22:9}}}, '1004':{groups:{'Comprehensive':{n:7}}}}}); };
  const opts={now:NOW, todayYM:'2026-12'};
  let r=await S.load(2026, opts);
  t('load: one OrthoFi question per month, for every mapped location', calls.length===2 && calls.every(c=>c.ask==='sum' && c.id==='stt' && eq(c.locs.slice().sort(),[1003,1004])));
  t('load: counts per office and month', eq(r.counts, {'2026-11':{Hobbs:22, Carlsbad:7}, '2026-12':{Hobbs:9, Carlsbad:7}}) && r.errors.length===0);
  t('load: kept on the device (totals only)', /"Hobbs":9/.test(store['ph_ofstarts_2026-12']||''));
  calls=[]; r=await S.load(2026, opts);
  t('load: a fresh kept answer isn’t asked again', calls.length===0 && r.counts['2026-12'].Hobbs===9);
  calls=[]; fail=true; r=await S.load(2026, {now:NOW+40*MIN, todayYM:'2026-12'});
  t('load: OrthoFi down -> the older kept answer is used, and the problem is noted', calls.length===1 && r.counts['2026-12'].Hobbs===9 && r.errors.length===1);
  Object.keys(store).forEach(k=>delete store[k]); r=await S.load(2026, {now:NOW, todayYM:'2026-12'});
  t('load: OrthoFi down and nothing kept -> no counts (the estimate stays), never an error thrown', eq(r.counts, {}) && r.errors.length===2);
  global.PH_STORE={get:()=>Promise.resolve(null)}; fail=false; calls=[];
  r=await S.load(2026, opts);
  t('load: the OrthoFi office map didn’t read -> nothing asked, no counts', calls.length===0 && eq(r.counts, {}));
  r=await S.load(2025, opts);
  t('load: a year before November 2026 -> nothing asked', calls.length===0 && eq(r.counts, {}));
}

/* ---------- the dashboard ---------- */
function page(){
  const H=fs.readFileSync(path.join(V1,'index.html'),'utf8');
  t('the dashboard loads startsofi.js after orthofi.js and prodofi.js', /prodofi\.js\?v=hc\d+"><\/script>\s*<script src="startsofi\.js\?v=hc\d+">/.test(H));
  t('takeHB lays OrthoFi’s counts back after every repaint from the books', /function takeHB\(hb\)\{[\s\S]*?applyStarts\(\);\s*\}/.test(H));
  t('the first paint waits for OrthoFi at most 6 seconds', /Promise\.race\(\[sp, new Promise\(r=>setTimeout\(r, ?6000\)\)\]\)/.test(H));
  t('a late answer repaints only once the page is up', /if\(BOOTED\) render\(\)/.test(H) && /BOOTED=true/.test(H));
  t('All Offices is "counted" only where every office in it is', /G\.sOfi\[i\]=list\.every\(o=>o\.sOfi && o\.sOfi\[i\]\)/.test(H));
  t('the starts card says where its number comes from', /PH_STARTSOFI\.label\(/.test(H));
  t('the sandbox marks the months, never asks OrthoFi', /PH_STARTSOFI\.markDemo\(OFFICES/.test(H));
  t('all.sh runs this test', /\bstartsofi\b/.test(fs.readFileSync(path.join(__dirname,'all.sh'),'utf8')));
}

(async()=>{
  if(S){ try{ await loads(); }catch(e){ bad.push('load threw: '+e.message); } }
  page();
  console.log(ok.map(s=>'  PASS  '+s).join('\n'));
  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})();
