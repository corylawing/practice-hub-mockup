/* SELENE'S NEW-PATIENT FUNNEL (21/12/2026) - TC Tracker -> Numbers.
       node test/funnel.test.js

   Selene: for each office and each month - new patient leads, consults scheduled, consults completed, treatment starts,
   lead -> consult % and lead -> start %, filled in by themselves. Cory agreed the sources:
     leads      = Practice Beacon (not connected yet: an empty slot, never a typed box), with how many of THOSE leads booked a
                  consult and started - followed in Practice Beacon itself (Cory 27/12: "go with your version")
     scheduled  = OrthoFi business health scheduledNewPatientExam
     completed  = OrthoFi business health keptNewPatientExam
     starts     = the Monthly Report's New starts (the same number that page shows; OrthoFi's stt.all where it has none yet)
     rates      = booked / leads and started / leads, all three from Practice Beacon - never OrthoFi's consults or starts over
                  the leads: most new patients (a dentist, a friend) never were a lead, so that went past 100%
   Medicaid: patients show up in OrthoFi (paperwork); only OrthoFi's "New" exams count. Made-up numbers only. */
const path=require('path');
const V1=path.join(__dirname,'..','v1');
const O=require(path.join(V1,'orthofi.js'));
global.PH_ORTHOFI=Object.assign({}, O);
let F=null; try{ F=require(path.join(V1,'funnel.js')); }catch(_){ F=null; }
const ok=[], bad=[];
function t(name, cond){ let r=false; try{ r=!!(typeof cond==='function' ? cond() : cond); }catch(_){ r=false; } (r?ok:bad).push(name); }
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

/* ---------- rules ---------- */
t('the module loads (PH_FUNNEL)', !!F);
t('since: the month the Monthly Report’s OrthoFi starts begin (orthofi.js AUTO.starts.since) - November 2026', ()=>F.since()==='2026-11');
t('covered: November 2026 up to this month', ()=>F.covered('2026-11','2026-12') && F.covered('2026-12','2026-12') && !F.covered('2026-10','2026-12') && !F.covered('2027-01','2026-12'));

const BH={ok:true, by:{'1004':{sum:{scheduledNewPatientExam:55, keptNewPatientExam:50}}, '1607':{sum:{scheduledNewPatientExam:50, keptNewPatientExam:40}}, '1657':{sum:{scheduledNewPatientExam:3, keptNewPatientExam:3}}}};
const STT={ok:true, by:{'1004':{groups:{'Comprehensive':{n:20}, 'Phase 1':{n:3}}}, '1607':{groups:{'Comprehensive':{n:18}}}}};
t('OrthoFi: scheduled = business health scheduled new patient exams, completed = kept (the Monthly Report’s own ways)', ()=>{
  const a=F.fromAnswers({bh:BH, stt:STT}, [1004]); return a.sched===55 && a.kept===50 && a.ofiStarts===23; });
t('OrthoFi: an office with two locations adds both up', ()=>{ const a=F.fromAnswers({bh:BH, stt:STT}, [1607,1657]); return a.sched===53 && a.kept===43 && a.ofiStarts===18; });
t('OrthoFi: the same numbers orthofi.js ways() gives (bh.scheduled, bh.kept, stt.all) - never a second calculation', ()=>{
  const W=O.ways({bh:BH, stt:STT}, [1004]), a=F.fromAnswers({bh:BH, stt:STT}, [1004]);
  return a.sched===W.npe.find(w=>w.way==='bh.scheduled').v && a.kept===W.npe.find(w=>w.way==='bh.kept').v && a.ofiStarts===W.starts.find(w=>w.way==='stt.all').v; });
t('OrthoFi: a list that didn’t answer -> null (never 0)', ()=>{ const a=F.fromAnswers({}, [1004]); return a.sched===null && a.kept===null && a.ofiStarts===null; });

const MREC={v:1, o:{Carlsbad:{'11':{v:{starts:23, gp:1}}, '12':{v:{gp:2}}}, Hobbs:{'11':{v:{starts:'24'}}}, Lubbock:{'11':{v:{starts:-3}}}}};
t('Monthly Report starts: the number that page shows for the office and month', ()=>F.monthlyStarts(MREC,'Carlsbad','2026-11')===23);
t('Monthly Report starts: an empty box, another month or office, or no record -> null', ()=>F.monthlyStarts(MREC,'Carlsbad','2026-12')===null && F.monthlyStarts(MREC,'Clovis','2026-11')===null && F.monthlyStarts(null,'Carlsbad','2026-11')===null);
t('Monthly Report starts: a number kept as text is read; a nonsense one is not', ()=>F.monthlyStarts(MREC,'Hobbs','2026-11')===24 && F.monthlyStarts(MREC,'Lubbock','2026-11')===null);

t('row: starts = the Monthly Report’s where it has one, said so', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:22}, 23); return r.starts===23 && r.startsFrom==='monthly'; });
t('row: no Monthly Report number yet -> OrthoFi’s count by the same rule, said so', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:22}, null); return r.starts===22 && r.startsFrom==='orthofi'; });
t('row: leads are empty until Practice Beacon is connected', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:22}, null); return r.leads===null; });
t('row: both rates blank (null, never 0%) while leads are blank', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:22}, null); return r.lc===null && r.ls===null; });
t('rate: lead -> consult = the leads who booked ÷ leads, lead -> start = the leads who started ÷ leads', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:20, leads:100, booked:40, won:10}, null); return r.leads===100 && r.booked===40 && r.won===10 && r.lc===0.4 && r.ls===0.1; });
t('rate: OrthoFi’s consults and starts never go over the leads (it went past 100%)', ()=>{ const r=F.row('Carlsbad', {sched:55, kept:50, ofiStarts:20, leads:10}, null); return r.lc===null && r.ls===null; });
t('rate: 0 leads -> blank, never 0% or a division by zero', ()=>{ const r=F.row('Carlsbad', {sched:5, kept:5, ofiStarts:2, leads:0, booked:0, won:0}, null); return r.lc===null && r.ls===null; });
t('rate: leads but none started yet -> a true 0%', ()=>{ const r=F.row('Carlsbad', {leads:10, booked:3, won:0}, null); return r.ls===0 && r.lc===0.3; });
t('rate: no number -> blank', ()=>F.rate(null, 40)===null && F.rate(10, 40)===0.25);

t('total: adds up the offices that have each number; rates blank without leads', ()=>{
  const T=F.total([F.row('A', {sched:55, kept:50, ofiStarts:22}, null), F.row('B', {sched:53, kept:43, ofiStarts:null}, 18), F.row('C', {sched:null, kept:null, ofiStarts:null}, null)]);
  return T.sched===108 && T.kept===93 && T.starts===40 && T.leads===null && T.lc===null && T.ls===null; });
t('total: leads, booked and started add up, rates from the totals - an office that isn’t in Practice Beacon changes neither', ()=>{
  const T=F.total([F.row('A', {sched:10, kept:8, ofiStarts:4, leads:20, booked:8, won:3}, null), F.row('B', {sched:10, kept:6, ofiStarts:2, leads:20, booked:6, won:1}, null), F.row('C', {sched:30, kept:30, ofiStarts:30}, null)]);
  return T.leads===40 && T.booked===14 && T.won===4 && T.lc===14/40 && T.ls===4/40 && T.sched===50; });
t('total: nothing at all -> every number null', ()=>{ const T=F.total([]); return T.sched===null && T.kept===null && T.starts===null && T.leads===null && T.booked===null; });

/* THE REAL FUNNEL (Cory 21/12: "Go with the real funnel, move it up") - band widths and the months an office's history shows */
t('shape: two funnels - all new patients is measured from consults scheduled, whatever the leads are', ()=>{
  const s=F.shape({leads:40, booked:10, won:2, sched:300, kept:240, starts:120}); return s.sched===100 && s.kept===80 && s.starts===40; });
t('shape: the leads funnel is measured from the leads', ()=>{ const s=F.shape({leads:400, booked:200, won:100, sched:900, kept:800, starts:700}); return s.leads===100 && s.booked===50 && s.won===25; });
t('shape: a band is never wider than the one above it (more starts than completed, typed numbers)', ()=>{ const s=F.shape({leads:null, sched:20, kept:25, starts:30}); return s.kept<=s.sched && s.starts<=s.kept; });
t('shape: nothing to go on -> the bands still taper (never NaN)', ()=>{ const s=F.shape({}); return ['leads','booked','won','sched','kept','starts'].every(k=>typeof s[k]==='number' && isFinite(s[k])) && s.leads>=s.booked && s.booked>=s.won && s.sched>=s.kept && s.kept>=s.starts; });
t('history: the last 6 months up to the month picked, oldest first, never before the funnel starts', ()=>eq(F.history('2026-12','2026-12'), ['2026-11','2026-12']) && eq(F.history('2027-06','2027-06'), ['2027-01','2027-02','2027-03','2027-04','2027-05','2027-06']));
t('history: never a month still to come', ()=>eq(F.history('2027-02','2027-01'), ['2026-11','2026-12','2027-01']));
t('history: a month before the funnel starts -> none', ()=>eq(F.history('2026-10','2026-12'), []));

t('demo (sandbox): made-up, the same every time for an office and month, completed ≤ scheduled, starts ≤ completed', ()=>{
  const a=F.demo('Carlsbad','2026-12'), b=F.demo('Carlsbad','2026-12'), c=F.demo('Hobbs','2026-12');
  return eq(a,b) && !eq(a,c) && a.kept<=a.sched && a.ofiStarts<=a.kept && a.sched>0; });
t('demo (sandbox): leads, booked and started taper too, and one office isn’t in Practice Beacon so that shows', ()=>{
  const a=F.demo('Carlsbad','2026-12'), l=F.demo('Cruces LCO','2026-12'); return a.leads>0 && a.booked<=a.leads && a.won<=a.booked && l.leads===undefined && l.sched>0; });
t('demo (sandbox): a 9th office gets numbers too', ()=>F.demo('Newtown','2026-12').sched>0);

/* ---------- load (production): a stand-in OrthoFi + SharePoint ---------- */
async function loads(){
  F.askLeads=()=>Promise.reject(Object.assign(new Error('not set up'), {code:'setup'}));       // before the keys are in
  let calls=[], fail=null, monthly={v:1, o:{Carlsbad:{'11':{v:{starts:23}}}}};
  global.PH_STORE={get:k=>Promise.resolve(k==='ph_orthofi' ? {v:1, map:{'1004':'Carlsbad', '1607':'San Angelo', '1657':'San Angelo'}} : k==='ph_monthly_2026' ? monthly : null),
    readFailed:()=>false};
  global.PH_ORTHOFI.ask=b=>{ calls.push(b); if(fail && fail(b)) return Promise.reject(Object.assign(new Error('OrthoFi is down'), {status:500}));
    return Promise.resolve(b.id==='bh' ? BH : STT); };
  let r=await F.load('2026-11', ['Carlsbad','San Angelo','Clovis']);
  t('load: two OrthoFi questions for the month (business health + the starts list), every mapped location at once',
    calls.length===2 && calls.map(c=>c.id).sort().join()==='bh,stt' && calls.every(c=>c.ask==='sum' && eq(c.locs.slice().sort(),[1004,1607,1657])));
  t('load: business health asked for the whole month (OrthoFi files a month under its last day)', ()=>{ const b=calls.find(c=>c.id==='bh'); return b.params['month-date-start-date']==='2026-11-01' && b.params['month-date-end-date']==='2026-11-30'; });
  t('load: each office’s row; starts from the Monthly Report where it has one, OrthoFi where not', ()=>{
    const c=r.rows.Carlsbad, s=r.rows['San Angelo'];
    return c.sched===55 && c.kept===50 && c.starts===23 && c.startsFrom==='monthly' && s.sched===53 && s.kept===43 && s.starts===18 && s.startsFrom==='orthofi'; });
  t('load: an office not matched to OrthoFi is listed as not connected (no made-up zeros)', ()=>eq(r.unmapped, ['Clovis']) && !r.rows.Clovis);
  t('load: nothing goes wrong -> no errors', r.errors.length===0);
  calls=[]; fail=b=>b.id==='bh'; r=await F.load('2026-11', ['Carlsbad','San Angelo']);
  t('load: business health down -> scheduled/completed blank, starts still there, the problem noted', ()=>{
    const c=r.rows.Carlsbad; return c.sched===null && c.kept===null && c.starts===23 && r.errors.length===1; });
  global.PH_ORTHOFI.ask=b=>Promise.reject(Object.assign(new Error('no'), {status:403}));
  r=await F.load('2026-11', ['Carlsbad']).catch(()=>'threw');
  t('load: OrthoFi refusing this person (403) -> gone:true so the card steps aside like its neighbour; never throws', r && r!=='threw' && r.gone===true);
  global.PH_ORTHOFI.ask=b=>Promise.resolve(b.id==='bh' ? BH : STT); monthly=null; global.PH_STORE.readFailed=k=>k==='ph_monthly_2026';
  r=await F.load('2026-11', ['Carlsbad']);
  t('load: the Monthly Report record didn’t read -> OrthoFi’s starts, and the problem noted (never a blank page)', ()=>r.rows.Carlsbad.starts===23 && r.rows.Carlsbad.startsFrom==='orthofi' && r.errors.length===1);
}

/* ---------- the leads (production): Practice Beacon through the live site's /api/leads (28/12/2026) ---------- */
const PB={ok:true, ym:'2026-11', newSteps:[], lists:[{office:'Carlsbad', cards:100, existing:20, booked:40, won:8}, {office:'Las Cruces', cards:70, existing:10, booked:30, won:6},
  {office:'SAN ANGELO', cards:200, existing:50, booked:75, won:15}, {office:'Roswell', cards:3, existing:0, booked:1, won:0}]};
t('leads: a new person\u2019s card is a lead, an existing patient\u2019s isn\u2019t (Selene 21/12) - and how many were left out is kept', ()=>{ const p=F.leadsOf(PB, ['Carlsbad']).by.Carlsbad; return p.leads===80 && p.existing===20 && p.booked===40 && p.won===8; });
t('leads: the "Las Cruces" list is Cruces FFO; Cruces LCO isn\u2019t in Practice Beacon yet (Selene 28/12)', ()=>{ const b=F.leadsOf(PB, ['Cruces FFO','Cruces LCO']).by; return b['Cruces FFO'].leads===60 && !b['Cruces LCO']; });
t('leads: names match whatever the capitals or spaces', ()=>F.leadsOf(PB, ['San Angelo']).by['San Angelo'].leads===150);
t('leads: a list no office matches is said, never dropped quietly', ()=>eq(F.leadsOf(PB, ['Carlsbad','San Angelo','Cruces FFO','Cruces LCO']).unknown, ['Roswell']));
const WL={lists:[{office:'Hobbs', cards:12, existing:2, booked:3, won:1, steps:[{s:'Called + VM 1',n:4,k:'open'},{s:'Pending',n:2,k:'booked'},{s:'Started Treatment',n:1,k:'booked'},{s:'Not Candidate / Do Not Contact',n:3,k:'out'}]}]};
t('where the leads are: four groups that add up to the leads, booked the same as the funnel', ()=>{ const G=F.where(F.row('Hobbs', F.leadsOf(WL,['Hobbs']).by.Hobbs, null)); return eq(G.map(g=>[g.k,g.n]), [['booked',3],['open',4],['later',0],['out',3]]); });
t('where the leads are: steps that don\u2019t add up show nothing, never a wrong breakdown', ()=>{ const r=F.row('Hobbs', F.leadsOf(WL,['Hobbs']).by.Hobbs, null); return F.where(Object.assign({}, r, {leads:11}))===null && F.where(Object.assign({}, r, {booked:4}))===null; });
t('where the leads are: an older answer without steps, no leads, or no office shows nothing', ()=>F.where(F.row('Carlsbad', F.leadsOf(PB,['Carlsbad']).by.Carlsbad, null))===null && F.where(F.row('X',{leads:0,booked:0,steps:[]},null))===null && F.where(null)===null);
t('where the leads are: the sandbox\u2019s made-up steps add up for every office and month', ()=>['Carlsbad','Clovis','Hobbs','Lubbock','Mansfield','San Angelo','Cruces FFO','Newtown'].every(o=>['2026-11','2026-12','2027-01'].every(ym=>!!F.where(F.row(o, F.demo(o,ym), null)))));
t('leads: a 9th office with its own list needs no change here', ()=>F.leadsOf(PB, ['Roswell']).by.Roswell.leads===3);
t('total: existing patients left out add up too', ()=>F.total([F.row('A',{leads:80,existing:20},null), F.row('B',{leads:150,existing:50},null), F.row('C',{},null)]).existing===70);
async function leadLoads(){
  global.PH_STORE={get:k=>Promise.resolve(k==='ph_orthofi' ? {v:1, map:{'1004':'Carlsbad', '1607':'San Angelo'}} : null), readFailed:()=>false};
  global.PH_ORTHOFI.ask=b=>Promise.resolve(b.id==='bh' ? BH : STT);
  const was=F.askLeads, asked=[];
  F.askLeads=ym=>{ asked.push(ym); return Promise.resolve(PB); };
  let r=await F.load('2026-11', ['Carlsbad','San Angelo'], ['Carlsbad','San Angelo','Cruces FFO','Cruces LCO']);
  t('load: the leads come in beside OrthoFi\u2019s numbers, with their two rates', ()=>{ const c=r.rows.Carlsbad; return eq(asked,['2026-11']) && r.leadsOn===true && c.leads===80 && c.sched===55 && c.lc===0.5 && c.ls===0.1; });
  t('load: a list is only "unknown" against EVERY office, not just the ones on screen', ()=>eq(r.leadLists, ['Roswell']));
  F.askLeads=()=>Promise.resolve(Object.assign({}, PB, {newSteps:['Brand New Step']})); r=await F.load('2026-11', ['Carlsbad']);
  t('load: a step Practice Beacon added is passed on', ()=>eq(r.leadSteps, ['Brand New Step']));
  F.askLeads=()=>Promise.reject(Object.assign(new Error('not set up'), {code:'setup', status:503})); r=await F.load('2026-11', ['Carlsbad']);
  t('load: the keys aren\u2019t in yet -> just waiting (no error), OrthoFi\u2019s numbers as before', ()=>r.leadsOn!==true && !r.leadsErr && r.errors.length===0 && r.rows.Carlsbad.leads===null && r.rows.Carlsbad.sched===55);
  F.askLeads=()=>Promise.reject(Object.assign(new Error('down'), {code:'net'})); r=await F.load('2026-11', ['Carlsbad']);
  t('load: Practice Beacon down -> said on its own side, OrthoFi\u2019s numbers still there', ()=>r.leadsErr===true && r.leadsOn!==true && r.errors.length===0 && r.rows.Carlsbad.leads===null && r.rows.Carlsbad.sched===55);
  global.PH_ORTHOFI.ask=()=>Promise.reject(Object.assign(new Error('OrthoFi is down'), {status:500})); F.askLeads=()=>Promise.resolve(PB); r=await F.load('2026-11', ['Carlsbad']);
  t('load: OrthoFi down -> the leads still show', ()=>r.rows.Carlsbad.leads===80 && r.rows.Carlsbad.sched===null && r.errors.length>0);
  F.askLeads=was;
}

/* ---------- what the card says about Medicaid (Selene 21/12/2026: Medicaid patients DO show up in OrthoFi - their new
   patient paperwork is there - so the funnel must never claim OrthoFi has none) ---------- */
{
  const fs=require('fs'), tc=fs.readFileSync(path.join(V1,'tc.html'),'utf8'), fj=fs.readFileSync(path.join(V1,'funnel.js'),'utf8');
  const a=tc.indexOf('function funnelCard'), b=tc.indexOf('return h+\'</div>\';', a), card=a>=0 && b>a ? tc.slice(a, b) : '', shape=tc.slice(tc.indexOf('function fnShape'), tc.indexOf('function fnLine'));
  const WRONG=/doesn.t have Medicaid|aren.t in these numbers|never sees (it|Medicaid)/i;
  t('the funnel card no longer says OrthoFi has no Medicaid patients', ()=>card && !WRONG.test(card));
  t('the funnel card says what is true: Medicaid patients show up in OrthoFi, and only New exams count', ()=>/Medicaid patients show up in OrthoFi/.test(card) && /New/.test(card));
  t('the funnel card never says anyone enters things in OrthoFi (Cory 21/12: "You don\u2019t enter things in Orthofi")', ()=>card && !/entered (in|into|as)|enter[^a-z]/i.test(card.replace(/Enter Production/g,'')));
  t('funnel.js no longer says OrthoFi never sees Medicaid', ()=>!WRONG.test(fj));
  t('the card says why leads and all new patients don’t match (dentist, friends, family)', ()=>/dentist/.test(card) && /friend/.test(card));
  t('one office that isn’t in Practice Beacon: the leads side says so too, not “Coming from”', ()=>/on \? 'Not in Practice Beacon' : 'Coming from Practice Beacon'/.test(tc));
  t('the card says an office isn’t in Practice Beacon instead of showing 0', ()=>/Not in Practice Beacon/.test(tc));
  t('Practice Beacon not answering is said on the leads side, with a way to try again', ()=>/Couldn’t reach Practice Beacon just now.*fnretry/.test(tc) && /leadsErr/.test(card));
  t('the table shows the existing patients left out, so leads + existing = Practice Beacon\u2019s own count', ()=>/fnN\(r\.existing\)/.test(card) && /Existing patients/.test(card));
  t('the card says what Pending means (Selene 28/12: came for the exam, didn\u2019t start)', ()=>/Pending/.test(card) && /came for the exam/.test(card));
  t('managers are told when Practice Beacon has a list or a step Home-Brace doesn\u2019t know', ()=>/leadLists/.test(card) && /leadSteps/.test(card));
  t('the page hands load() every office, so a list is only unknown if no office has it', ()=>/F\.load\(ym, offs, allOffices\(\)\)/.test(tc));
  t('the card says recent leads keep moving, so a month’s rates can still go up', ()=>/still go up/.test(shape));
  /* the tile laid out again (Cory 30/12: "the funnel is fine, but it seems put together quick and not well thought out") */
  t('each rate sits on its own step, on the leads side only', ()=>/\['booked', 'Booked a consult', T\.booked, pct\(T\.lc\), 'Lead → consult'\], \['won', 'Started', T\.won, pct\(T\.ls\), 'Lead → start'\]/.test(shape) && /\['sched', 'Consults scheduled', T\.sched\], \['kept', 'Consults completed', T\.kept\], \['starts', 'Treatment starts', T\.starts\]/.test(shape));
  t('the two sides are the same panel: a title, its source, the funnel, one line under it', ()=>shape.split('<div class="fncol">').length===3 && shape.split("+top('").length===3 && shape.split('<p class="fnwhy">').length===3);
  t('the colour key is the column title: said once on a computer, once on a phone', ()=>/\.fnkey\{display:none/.test(tc) && /\.fnhd \.fnkey\{display:flex\}/.test(tc));
  t('an open office: its months beside where its leads are now, on a wide list only', ()=>/@container fnl \(min-width:1060px\)\{ \.fnopen:has\(\.fnwhere\)\{grid-template-columns:minmax\(0,1\.25fr\) minmax\(0,1fr\)\}/.test(tc));
  t('starts still taken from OrthoFi are said with how starts are counted', ()=>/until the Monthly Report has it in; the two match/.test(card) && /\+early\+/.test(card));
  t('something wrong or new is never hidden in the small print', ()=>card.split('<p class="fnalert">').length===4);
}

loads().then(leadLoads).then(()=>{
  bad.forEach(n=>console.log('  FAIL '+n));
  console.log(ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
}).catch(e=>{ console.log('  FAIL (crashed) '+(e && e.stack || e)); console.log(ok.length+' passed, '+(bad.length+1)+' failed'); process.exit(1); });
