/* PRODUCTION FROM ORTHOFI (07/12/2026).
       node test/prodofi.test.js

   Heather (via Cory): production should go in "at the close of each business day" by itself; people may still type it to
   see it in real time; "Orthofi is what will count at the end of the day". Enter Production's TC Net Production for the
   offices switched on (OrthoFi page) = OrthoFi's business health production, every morning; what is typed after
   OrthoFi's last new day stays till the next one. Made-up offices and amounts here. */
const fs=require('fs'), path=require('path');
const V1=path.join(__dirname,'..','v1');
const read=f=>fs.readFileSync(path.join(V1,f),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const O=require(path.join(V1,'orthofi.js'));
global.PH_ORTHOFI=Object.assign({}, O);
const P=require(path.join(V1,'prodofi.js'));

/* ---------- when, and which months ---------- */
t('OrthoFi’s new day = 6 AM New York time (winter: 11:00 UTC)', P.refreshAt(new Date('2026-12-08T11:00:00Z')).toISOString()==='2026-12-08T11:00:00.000Z');
t('…before 6 AM there it is still yesterday’s', P.refreshAt(new Date('2026-12-08T10:59:00Z')).toISOString()==='2026-12-07T11:00:00.000Z');
t('…a late evening in Texas (03:00 UTC) is yesterday’s too', P.refreshAt(new Date('2026-12-08T03:00:00Z')).toISOString()==='2026-12-07T11:00:00.000Z');
t('…summer time: 6 AM New York = 10:00 UTC', P.refreshAt(new Date('2026-07-08T10:00:00Z')).toISOString()==='2026-07-08T10:00:00.000Z');
const ms=x=>JSON.stringify(x);
t('this month only after the 5th', ms(P.months('2026-12-07',[2026,12]))===ms([{y:2026,m:11}]));
t('last month too until the 5th (its last day reaches OrthoFi on the 1st) - across the new year', ms(P.months('2027-01-03',[2026,12]))===ms([{y:2026,m:11},{y:2027,m:0}]));
t('never a month before December 2026 - November keeps what was typed', ms(P.months('2026-12-03',[2026,12]))===ms([{y:2026,m:11}]));
t('the 6th: last month is left alone', ms(P.months('2027-01-06',[2026,12]))===ms([{y:2027,m:0}]));
t('the switch on the OrthoFi page starts December 2026 and is not a Monthly Report box',
  ms(O.AUTO.tc.since)===ms([2026,12]) && O.AUTO.tc.page==='production' && O.AUTO.tc.way==='bh.production' && O.AUTO.tc.from==='gp');
t('fillsMonth: Nov 2026 no, Dec 2026 yes, Jan 2027 yes', !P.fillsMonth(2026,10) && P.fillsMonth(2026,11) && P.fillsMonth(2027,0));

/* ---------- the History ---------- */
t('a cell’s month: B = January, M = December', P.monthOfCell('B14')===0 && P.monthOfCell('M14')===11 && P.monthOfCell('x')===-1);
const TAB='Carlsbad (FFO)';
const LOG=[
  {at:'2026-12-08T15:00:00.000Z', from:{how:'enter', by:'Ana'}, changes:[{field:'adj', tab:TAB, cell:'M20'}]},        // not production
  {at:'2026-12-08T14:00:00.000Z', from:{how:'enter', by:'Bea'}, changes:[{field:'tc', tab:'Hobbs', cell:'M14'}]},     // another office
  {at:'2026-12-07T20:00:00.000Z', from:{how:'enter', by:'Cy'}, changes:[{field:'tc', tab:TAB, cell:'M14'}]},
  {at:'2026-12-07T11:05:00.000Z', from:{how:'orthofi', by:'Di'}, changes:[{field:'tc', tab:TAB, cell:'M14'}]}];
let lc=P.lastChange(LOG, TAB, 11);
t('the last change to TC Net Production for that office and month, newest first (other boxes and offices skipped)', lc && lc.how==='enter' && lc.by==='Cy');
t('nothing in the History for that month: null', P.lastChange(LOG, TAB, 10)===null);

/* ---------- what changes ---------- */
const cut='2026-12-08T11:00:00.000Z';
const book=()=>({Carlsbad:{tc:Object.assign(Array(12).fill(0),{11:5000})}, Hobbs:{tc:Object.assign(Array(12).fill(0),{11:''})}, Lubbock:{tc:Object.assign(Array(12).fill(0),{11:7000})}});
const tabs={Carlsbad:TAB, Hobbs:'Hobbs', Lubbock:'Lubbock'};
let ch=P.changesFor({Carlsbad:{11:6123.456}}, book(), LOG, tabs, cut);
t('typed yesterday, OrthoFi has the whole day now: OrthoFi’s number (to the cent), only if the box still holds what was read',
  ch.length===1 && ch[0].office==='Carlsbad' && ch[0].month===11 && ch[0].field==='tc' && ch[0].from===5000 && ch[0].to===6123.46 && ch[0].only===5000);
ch=P.changesFor({Carlsbad:{11:6000}}, book(), [{at:'2026-12-08T16:00:00.000Z', from:{how:'enter', by:'Ana'}, changes:[{field:'tc', tab:TAB, cell:'M14'}]}].concat(LOG), tabs, cut);
t('typed today (after OrthoFi’s new day): it stays till tomorrow', ch.length===0);
ch=P.changesFor({Carlsbad:{11:6000}}, book(), [LOG[3]], tabs, cut);
t('last filled from OrthoFi: OrthoFi’s new number', ch.length===1 && ch[0].to===6000);
t('the same amount: nothing to change', P.changesFor({Carlsbad:{11:5000.004}}, book(), [], tabs, cut).length===0);
t('an empty box and OrthoFi 0: nothing either side, nothing written', P.changesFor({Hobbs:{11:0}}, book(), [], tabs, cut).length===0);
ch=P.changesFor({Hobbs:{11:250}}, book(), [], tabs, cut);
t('an empty box: OrthoFi’s amount goes in', ch.length===1 && ch[0].from===null && ch[0].to===250 && ch[0].only===null);
t('OrthoFi lower than what was typed yesterday still counts (Heather: OrthoFi is what counts)', P.changesFor({Lubbock:{11:6500}}, book(), [], tabs, cut)[0].to===6500);
t('an office not in the production book, or with no tab: never', P.changesFor({Newtown:{11:10}}, book(), [], tabs, cut).length===0 && P.changesFor({Carlsbad:{11:10}}, book(), [], {}, cut).length===0);
t('no amount from OrthoFi: nothing', P.changesFor({Carlsbad:{11:null}}, book(), [], tabs, cut).length===0);

/* ---------- what Enter Production says ---------- */
const st={on:{tc:['Carlsbad']}, log:LOG, cut:cut};
t('an office not switched on: the box as before (no note)', P.note(st, 'Hobbs', 'Hobbs', 2026, 11)===null);
t('a month before December 2026: no note', P.note(st, 'Carlsbad', TAB, 2026, 10)===null);
t('typed before OrthoFi’s new day: "goes in every morning"', P.note(st, 'Carlsbad', TAB, 2026, 11).kind==='every');
t('typed today: says who, and that OrthoFi replaces it tomorrow', (()=>{ const n=P.note({on:{tc:['Carlsbad']}, log:[{at:'2026-12-08T16:00:00.000Z', from:{how:'enter', by:'Ana'}, changes:[{field:'tc', tab:TAB, cell:'M14'}]}], cut}, 'Carlsbad', TAB, 2026, 11); return n.kind==='typed' && n.by==='Ana'; })());
t('filled from OrthoFi: says when', (()=>{ const n=P.note({on:{tc:['Carlsbad']}, log:[LOG[3]], cut}, 'Carlsbad', TAB, 2026, 11); return n.kind==='orthofi' && n.at===LOG[3].at; })());

/* ---------- sync(): when it writes, and when it doesn't ---------- */
(async()=>{
  const MAP={v:1, map:{'101':'Carlsbad','102':'Hobbs','103':'Lubbock','104':'Carlsbad'}, auto:{tc:['Carlsbad','Hobbs','Nowhere'], gp:['Lubbock']}};
  function env(o){
    o=o||{};
    const writes=[], asked=[], LS={}, store={ph_orthofi:o.map===undefined?MAP:o.map, ph_prodofi:o.done||null};
    global.localStorage={getItem:k=>LS[k]===undefined?null:LS[k], setItem:(k,v)=>{LS[k]=String(v)}, removeItem:k=>{delete LS[k]}};
    global.PH={isLive:()=>o.live!==false, isAdmin:()=>!!o.admin, atLeast:(sec,l)=>!!(o.can||{})[sec], centralNow:()=>({date:o.today||'2026-12-08'}), name:()=> 'Jess', me:()=>({})};
    global.PH_STORE={get:k=>Promise.resolve(store[k]===undefined?null:store[k]), readFailed:k=>!!(o.failed||{})[k],
      update:(k,fn)=>{ store[k]=fn(store[k]); return Promise.resolve({value:store[k]}); }};
    global.PH_WB={TABS:{Carlsbad:TAB, Hobbs:'Hobbs', Lubbock:'Lubbock'}};
    global.PH_ORTHOFI=Object.assign({}, O, {ask:b=>{ asked.push(b);
      if(o.ofail) return Promise.reject(new Error('OrthoFi said no'));
      const ps=b.params||{}, d=ps['month-date-start-date']||ps['created-on-start-date']||ps['accrual-start-date'], y=+d.slice(0,4), m=+d.slice(5,7);
      if(!/business-health/.test(b.path)){                     // the balance sheet's lists: adjustments -812.5 at Carlsbad, nothing else
        const by={}; b.locs.forEach(id=>{ by[id]={sum:/adjustments/.test(b.path) ? {netAdjustment:id===101 ? -812.5 : 0} : {}, csum:{}, cnt:{}, nz:{}, n:1}; });
        return Promise.resolve({ok:true, by}); }
      const v=(o.amounts||{})[y+'-'+m] || {'101':4000,'104':2123.45,'102':900};
      const by={}; Object.keys(v).forEach(id=>{ by[id]={sum:{production:v[id]}, n:1}; });
      return Promise.resolve({ok:true, by}); }});
    global.PH_PROD={INDEX:'ph_prod_index', mode:()=>Promise.resolve({source:o.source||'homebrace'}), index:()=>Promise.resolve({years:o.years||{2026:{},2027:{}}}),
      dashboardData:y=>Promise.resolve({offices:book()}), log:y=>Promise.resolve(o.log||[]),
      setOrthofi:(y,list)=>{ writes.push({y, list}); return Promise.resolve({changes:list}); }};
    return {writes, asked, LS, store};
  }
  const NOW=new Date('2026-12-08T13:00:00Z');
  let E=env({can:{production:true}}); let r=await P.sync({now:NOW});
  t('someone who can enter production: one save, the offices switched on with an OrthoFi location (two locations add up)',
    E.writes.length===1 && E.writes[0].y===2026 && E.writes[0].list.length===2 && E.writes[0].list.some(c=>c.office==='Carlsbad' && c.to===6123.45) && E.writes[0].list.some(c=>c.office==='Hobbs' && c.to===900 && c.from===null) && r.wrote===2);
  t('only the list it needs (business health), only the switched-on offices’ locations', E.asked.length===1 && /business-health/.test(E.asked[0].path) && E.asked[0].locs.slice().sort().join()==='101,102,104');
  t('an office not switched on (Lubbock - Gross production on the Monthly Report is another switch): never', !E.writes[0].list.some(c=>c.office==='Lubbock'));
  t('it records that the day is done, by whom', E.store.ph_prodofi && E.store.ph_prodofi.done==='2026-12-08T11:00:00.000Z' && E.store.ph_prodofi.by==='Jess' && E.store.ph_prodofi.wrote===2);
  t('…so the next visit on the device waits an hour', (await P.sync({now:NOW})).skipped==='recently');
  P.soon(); t('…and any other visit that day only reads that it’s done (no OrthoFi call, nothing written)', (await P.sync({now:NOW})).skipped==='done today' && E.asked.length===1 && E.writes.length===1);
  P.soon(); r=await P.sync({now:new Date('2026-12-09T12:00:00Z')}); t('the next morning: it fills again', E.writes.length===2);
  E=env({admin:true}); await P.sync({now:NOW}); t('an admin: yes', E.writes.length===1);
  E=env({}); r=await P.sync({now:NOW}); t('anyone else: never writes', r.skipped==='not allowed' && !E.writes.length && !E.asked.length);
  E=env({can:{production:true}, live:false}); r=await P.sync({now:NOW}); t('the sandbox: never', r.skipped==='not allowed' && !E.writes.length);
  E=env({}); r=await P.sync({dry:true, now:NOW}); t('a dry run (looking only) writes nothing, not even "done", and says what would change', !E.writes.length && !E.store.ph_prodofi && r.months[0].changes.length===2);
  E=env({can:{production:true}, source:'excel'}); r=await P.sync({now:NOW}); t('her Excel still the master: nothing asked, nothing written', r.skipped==='excel is the master' && !E.asked.length && !E.writes.length);
  E=env({can:{production:true}, failed:{ph_orthofi:true}}); r=await P.sync({now:NOW}); t('the OrthoFi settings didn’t read: nothing written', r.skipped==='not read' && !E.writes.length);
  E=env({can:{production:true}, failed:{ph_prod_index:true}}); r=await P.sync({now:NOW}); t('the production list didn’t read: nothing written', r.skipped==='not read' && !E.writes.length);
  E=env({can:{production:true}, map:{v:1, map:{'101':'Carlsbad'}, auto:{gp:['Carlsbad']}}}); r=await P.sync({now:NOW}); t('no office switched on: nothing asked', r.skipped==='no office switched on' && !E.asked.length);
  E=env({can:{production:true}, ofail:true}); let threw=false; try{ await P.sync({now:NOW}); }catch(_){ threw=true; }
  t('OrthoFi failed: nothing written and the day is NOT marked done (the next visit tries again)', threw && !E.writes.length && !E.store.ph_prodofi);
  E=env({can:{production:true}, log:[{at:'2026-12-08T12:30:00.000Z', from:{how:'enter', by:'Ana'}, changes:[{field:'tc', tab:TAB, cell:'M14'}]}]});
  r=await P.sync({now:NOW}); t('Carlsbad typed this morning after OrthoFi’s new day: left alone; Hobbs filled', E.writes[0].list.length===1 && E.writes[0].list[0].office==='Hobbs');
  E=env({can:{production:true}, today:'2027-01-04', amounts:{'2026-12':{'101':1,'104':2,'102':3}, '2027-1':{'101':10,'104':20,'102':30}}});
  r=await P.sync({now:new Date('2027-01-04T13:00:00Z')}); t('January 4th: December finished off and January, one save each', E.writes.length===2 && E.writes[0].y===2026 && E.writes[1].y===2027 && E.writes[1].list.some(c=>c.office==='Carlsbad' && c.to===30));
  E=env({can:{production:true}, today:'2027-01-04', years:{2026:{}}}); r=await P.sync({now:new Date('2027-01-04T13:00:00Z')});
  t('a year not started in Home-Brace yet: that month is skipped (said), the other still fills', r.months.some(m=>m.y===2027 && m.skipped==='year not kept') && E.writes.length===1 && E.writes[0].y===2026);

  /* ---------- write-offs & other adjustments (07/12/2026) ---------- */
  t('the write-offs switch: the Monthly Balance Sheet’s Adjustments Total into Enter Production’s adj, from December 2026, not a Monthly Report box',
    O.AUTO.padj.way==='bs.adj' && O.AUTO.padj.from==='adj' && O.AUTO.padj.field==='adj' && O.AUTO.padj.page==='production' && ms(O.AUTO.padj.since)===ms([2026,12]) &&
    P.boxes().map(b=>b.k+':'+b.field).join()==='tc:tc,padj:adj');
  E=env({can:{production:true}, map:{v:1, map:MAP.map, auto:{tc:['Carlsbad','Hobbs'], padj:['Carlsbad']}}}); r=await P.sync({now:NOW});
  t('write-offs switched on for Carlsbad: its balance-sheet adjustments go in with production, one save, one History entry',
    E.writes.length===1 && E.writes[0].list.some(c=>c.office==='Carlsbad' && c.field==='adj' && c.to===-812.5) && E.writes[0].list.some(c=>c.office==='Carlsbad' && c.field==='tc') && !E.writes[0].list.some(c=>c.office==='Hobbs' && c.field==='adj'));
  t('…the balance sheet’s lists are asked only because a write-offs box is on', E.asked.some(a=>/adjustments/.test(a.path)) && (await (async()=>{ const E2=env({can:{production:true}}); await P.sync({now:NOW, force:true}); return !E2.asked.some(a=>/adjustments/.test(a.path)); })()));
  E=env({can:{production:true}, map:{v:1, map:MAP.map, auto:{padj:['Carlsbad']}}, log:[{at:'2026-12-08T12:30:00.000Z', from:{how:'enter', by:'Ana'}, changes:[{field:'adj', tab:TAB, cell:'M20'}]}]});
  r=await P.sync({now:NOW, force:true}); t('write-offs typed today stay till tomorrow too (only write-offs on: nothing written)', !E.writes.length && r.months[0].changes.length===0);
  t('Enter Production’s note per box: write-offs switched on, production not', (()=>{ const s2={on:{tc:[], adj:['Carlsbad']}, log:[], cut}; return P.note(s2,'Carlsbad',TAB,2026,11,'adj').kind==='every' && P.note(s2,'Carlsbad',TAB,2026,11,'tc')===null; })());
  t('the History’s last write-off change is read per box', P.lastChange([{at:'x', from:{how:'enter'}, changes:[{field:'adj', tab:TAB, cell:'M20'}]}], TAB, 11, 'adj').how==='enter' && P.lastChange([{at:'x', from:{how:'enter'}, changes:[{field:'adj', tab:TAB, cell:'M20'}]}], TAB, 11)===null);

  /* ---------- wiring ---------- */
  const S=read('prodstore.js'), A=read('prodadmin.js'), X=read('production.html'), I=read('index.html'), M=read('monthly.html'), OH=read('orthofi.html'), OJ=read('orthofi.js');
  t('prodstore.setOrthofi: only TC Net Production, a real amount, one History entry "orthofi"; the shared save leaves a box someone saved meanwhile',
    /function setOrthofi\(year, list\)\{\n    return setBatch\(year, list, 'orthofi'/.test(S) && /if\(c\.field !== 'tc' && c\.field !== 'adj'\) throw fail/.test(S) && /if\(t\.only !== undefined && was !== null && !held\(was, t\.only\)\) return;/.test(S) && /setOrthofi:setOrthofi/.test(S));
  t('History says "Production from OrthoFi"', /f\.how === 'orthofi' \? 'Production from OrthoFi'/.test(A));
  t('the Dashboard and Enter Production load it and fill in the background', [I,X].every(h=>/<script src="orthofi\.js\?v=hc\d+"><\/script>\n<script src="prodofi\.js\?v=hc\d+"><\/script>/.test(h) && /function prodFromOrthofi\(\)/.test(h) && /\.then\(\(\)=>P\.sync\(\)\)/.test(h)));
  t('Enter Production: the TC Net Production and write-offs boxes say what OrthoFi does; a save refreshes it', /ofiField\('tc','TC Net Production'/.test(X) && /ofiField\('adj','Write-offs &amp; other adjustments'/.test(X) && /Fills itself in from OrthoFi every morning/.test(X) && /ofiAfterSave\(o, m, saved\.changes\.map\(c=>c\.field\)\)/.test(X));
  t('the Monthly Report never fills it and doesn’t list it', /filter\(k=>!AUTO\[k\]\.page && /.test(OJ) && /Object\.keys\(PH_ORTHOFI\.AUTO\)\.filter\(k=>!PH_ORTHOFI\.AUTO\[k\]\.page\)/.test(M));
  t('the OrthoFi page’s ✓ matched for it = Gross production’s check (OrthoFi’s business health production)', /const f=O\.AUTO\[k\]\.from; if\(f && MATCH\[f\]\) MATCH\[k\]=/.test(OH));

  console.log(ok.map(s=>'  PASS  '+s).join('\n'));
  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})();
