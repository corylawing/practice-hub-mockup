/* MONTHLY REPORT (Heather's monitor report, 18/11/2026).
       node test/monthly.test.js
   Heather's email 2 is the list; the old Excel's ratios and goals row are the maths; OrthoFi fills its numbers in every
   night and never over a number a person typed. Made-up numbers only. */
const fs=require('fs'), path=require('path'), vm=require('vm');
require(path.join(__dirname,'..','v1','monthly.js'));
const M=globalThis.PH_MONTHLY;
const read=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const U=read('user.js'), A=read('admin.html'), P=read('monthly.html');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const near=(a,b)=>Math.abs(a-b)<0.011;

/* the list - exactly Heather's email 2, nothing more */
const HEATHER=['Gross production','Gross collections','Net production adjustments','Net production','Accounts receivable','Number of accounts receivable',
  'Delinquent accounts past 30 days','$ 90+ days past due','New patient exams','Active patients','Total discounts','RIP sold (Retainer Insurance Program)','Over estimated completion date','Kept clinical appointments','Comfort appointments',
  'Medicaid submissions','Medicaid denials','Medicaid approvals','Medicaid bandings','Medicaid production','Medicaid collections'];
t('the report asks for Heather’s email 2 plus Jessica’s year sheet (24/11: new starts, comprehensive + Phase I debonds, A/R by age for patient and insurance) - comfort % as its two counts, no case acceptance',
  M.FIELDS.length===39 && HEATHER.every(n=>M.FIELDS.some(f=>f.n===n)) &&
  M.FIELDS.filter(f=>HEATHER.indexOf(f.n)<0).map(f=>f.k).join()==='iarn,osp,osc,osar,os90,starts,dbc,dbp,pa_tot,pa_cur,pa_31,pa_61,pa_91,ia_tot,ia_cur,ia_31,ia_61,ia_91' && !M.FIELDS.some(f=>/accept/i.test(f.n)));
t('the A/R ages are OrthoFi only: never in an office’s form, never asked for when a report is sent',
  M.FIELDS.filter(f=>/^(pa|ia)_/.test(f.k)).every(f=>f.auto && f.from==='orthofi' && !f.flow) && !M.fieldsFor('Hobbs', M.cleanSettings(null)).some(f=>f.auto));
t('debonds are typed from the practice software; new starts typed until OrthoFi’s way is proven; discount % worked out from gross production',
  M.BY.dbc.from==='pms' && M.BY.dbp.from==='pms' && M.BY.starts.from==='orthofi' && M.BY.dbc.flow && M.BY.starts.flow && M.calc({gp:200000, disc:5000}).discpct===2.5);
t('\u2026Medicaid, over-estimated completion date and comfort % are typed from the practice software (her words); the rest is OrthoFi\u2019s - RIP too (Heather 18/11: "It comes from Orthofi")',
  M.FIELDS.filter(f=>f.medicaid).every(f=>f.from==='pms') && M.BY.oecd.from==='pms' && M.BY.appts.from==='pms' && M.BY.cmfa.from==='pms' && M.BY.gp.from==='orthofi' && M.BY.deln.from==='orthofi' && M.BY.rip.from==='orthofi');
t('the boxes show US commas (300,800.85; 1,059) and tidy to that when you leave one; saving reads past the commas (Cory: "These are americas can we have the commas?")',
  /function showIn\(t, v\)/.test(P) && /minimumFractionDigits:2, maximumFractionDigits:2/.test(P) && /onblur="MONTHLY\.tidy\(this\)"/.test(P) && M.num('1,734,786.68')===1734786.68);
t('new patient exams are typed from the practice software (Heather 21/11: "New Patient exams are pulled from the PMS")', M.BY.npe.from==='pms');
t('nobody types a percentage that can be worked out: the delinquent COUNT is kept, the % is calculated (Heather: "Instead of them doing the math")',
  M.BY.deln.t==='#' && !M.BY.del && M.calc({arn:200, deln:12}).delpct===6);
t('…the 6 Medicaid numbers only for the Medicaid offices (Heather can change which in Settings)',
  M.fieldsFor('Clovis', M.cleanSettings(null)).length===25 && M.fieldsFor('San Angelo', M.cleanSettings(null)).length===19 &&
  M.fieldsFor('San Angelo', M.cleanSettings({medicaid:['San Angelo']})).length===25 && M.fieldsFor('Cruces LCO', M.cleanSettings(null)).length===29);
/* 20/11/2026 - the old system (Heather: Mansfield, FOLC and LCO; "The OMs should type that in") */
t('the 2 old-system boxes only for offices still on an old system: Mansfield, Cruces FFO, Cruces LCO (Heather can change which in Settings)',
  M.fieldsFor('Mansfield', M.cleanSettings(null)).some(f=>f.k==='osp') && M.fieldsFor('Cruces FFO', M.cleanSettings(null)).some(f=>f.k==='osar') &&
  !M.fieldsFor('Clovis', M.cleanSettings(null)).some(f=>f.oldsys) && !M.fieldsFor('Mansfield', M.cleanSettings({oldsys:[]})).some(f=>f.oldsys) &&
  M.BY.osp.from==='pms' && M.BY.osar.from==='pms' && M.BY.osp.flow===true && !M.BY.osar.flow);
{ const R0={v:1, o:{}};
  let x=M.mergeOrthofi(R0, 'Cruces FFO', 10, {gp:100000, ar:50000}, '2026-11-01T06:00:00Z');
  let r=x.rec.o['Cruces FFO']['10'];
  t('OrthoFi fills its PART: gross production and A/R = OrthoFi alone while nothing is typed', r.ofp.gp===100000 && r.v.gp===100000 && r.src.gp==='orthofi' && r.v.ar===50000 && r.ofp.ar===50000);
  const typed=M.cleanYear(x.rec); typed.o['Cruces FFO']['10'].v.osp=12000.5; typed.o['Cruces FFO']['10'].src.osp='typed'; typed.o['Cruces FFO']['10'].v.osar=3000; typed.o['Cruces FFO']['10'].src.osar='typed';
  r=M.cleanYear(typed).o['Cruces FFO']['10'];
  t('the office manager types the old-system numbers -> the totals update by themselves (OrthoFi + old system)', r.v.gp===112000.5 && r.v.ar===53000 && r.ofv.gp===112000.5);
  const med=M.cleanYear({v:1, o:{Clovis:{'10':{v:{mdp:25000.25}, src:{mdp:'typed'}}}}});
  r=M.mergeOrthofi(med, 'Clovis', 10, {gp:200000}, '2026-11-01T06:00:00Z').rec.o.Clovis['10'];
  t('...Medicaid production is added the same way (Heather: gross production = OrthoFi + Medicaid)', r.v.gp===225000.25 && r.ofp.gp===200000);
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{Clovis:{'10':{v:{gp:1, mdp:5}, src:{gp:'typed', mdp:'typed'}}}}}), 'Clovis', 10, {gp:200000}).rec.o.Clovis['10'];
  t('...a gross production a person typed still wins (OrthoFi + Medicaid kept beside it for the "OrthoFi says" check)', r.v.gp===1 && r.src.gp==='typed' && r.ofv.gp===200005);
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{'Cruces LCO':{'10':{v:{mdc:1000, osc:500.5}, src:{mdc:'typed', osc:'typed'}}}}}), 'Cruces LCO', 10, {gc:40000}).rec.o['Cruces LCO']['10'];
  t('...gross collections the same way: OrthoFi + Medicaid collections + old system collections', r.v.gc===41500.5 && r.ofp.gc===40000 && M.BY.osc.oldsys===true);
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{Hobbs:{'10':{v:{mdp:3000}, src:{mdp:'typed'}}}}}), 'Hobbs', 10, {np:90000, adj:-1500}).rec.o.Hobbs['10'];
  t('...net production the same way (OrthoFi’s adjusted production + Medicaid production); adjustments are OrthoFi’s alone', r.v.np===93000 && r.ofp.np===90000 && r.v.adj===-1500);
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{Clovis:{'10':{v:{mdp:5}, src:{mdp:'typed'}, final:{at:'2026-11-06T00:00:00Z', by:'Heather'}}}}}), 'Clovis', 10, {gp:200000}).rec.o.Clovis['10'];
  t('...a month marked final is never touched', r.v.gp===undefined && !r.ofp); }
/* # OF A/R ACCOUNTS FROM ORTHOFI (14/12/2026, Cory): no old-system box - an office whose count differs presses "Looks wrong?" */
{ let r=M.mergeOrthofi(M.cleanYear({v:1, o:{Clovis:{'12':{v:{deln:27}, src:{deln:'orthofi'}}}}}), 'Clovis', 12, {arn:540}).rec.o.Clovis['12'];
  t('# of A/R accounts: OrthoFi’s count fills the box (and the delinquent % works from it)', r.v.arn===540 && r.src.arn==='orthofi' && M.calc(r.v).delpct===27/540*100);
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{Mansfield:{'12':{v:{arn:160}, src:{arn:'typed'}}}}}), 'Mansfield', 12, {arn:120}).rec.o.Mansfield['12'];
  t('...a count someone typed (or Heather set after "Looks wrong?") stays; OrthoFi’s is kept beside it', r.v.arn===160 && r.src.arn==='typed' && r.ofv.arn===120);
  t('...no old-system part for it (Cory: offices flag it instead)', !M.PARTS.arn && !M.FIELDS.some(f=>f.oldsys && /account/i.test(f.n))); }
/* # OF INSURANCE A/R (14/12/2026, Cory: "And Number of Insurance A/R (can we get that)" -> "Separate box") */
{ const f=M.BY.iarn, S=M.cleanSettings(null), ks=(y,m)=>M.fieldsFor('Hobbs', S, y, m).map(x=>x.k);
  t('# of insurance A/R is its own box, right after the patient count: a count from OrthoFi, a month-end figure (not added up over a year)',
    !!f && f.n==='Number of insurance A/R' && f.t==='#' && f.from==='orthofi' && !f.flow && !f.auto && !f.medicaid && !f.oldsys && M.FIELDS.indexOf(f)===M.FIELDS.indexOf(M.BY.arn)+1);
  t('...it starts with December 2026: no box on November or earlier reports (nothing to type there), there from December on',
    !!f && JSON.stringify(f.since)==='[2026,12]' && JSON.stringify(M.SINCE.iarn)==='[2026,12]' && !M.tracked('iarn', 2026, 11) && M.tracked('iarn', 2026, 12) && M.tracked('iarn', 2027, 1) &&
    ks(2026,11).indexOf('iarn')<0 && ks(2026,12).indexOf('iarn')>=0 && ks(2027,3).indexOf('iarn')>=0);
  t('...the other later lines (active patients, debonds...) can still be typed on past months, as before', ks(2026,10).indexOf('act')>=0 && ks(2026,10).indexOf('dbc')>=0 && ks(2026,11).indexOf('arn')>=0);
  t('...the report screen and the send check ask for the month’s own boxes', /M\.fieldsFor\(o,SET,y,m\)/.test(P) && /M\.fieldsFor\(OFF,SET,Y,MO\)/.test(P));
  let r=M.mergeOrthofi(M.cleanYear({v:1, o:{Hobbs:{'12':{v:{arn:580, deln:20}, src:{arn:'orthofi', deln:'orthofi'}}}}}), 'Hobbs', 12, {iarn:160}).rec.o.Hobbs['12'];
  t('...OrthoFi’s count fills it; the delinquent % stays patient accounts only', r.v.iarn===160 && r.src.iarn==='orthofi' && r.v.arn===580 && near(M.calc(r.v).delpct, 20/580*100));
  r=M.mergeOrthofi(M.cleanYear({v:1, o:{Hobbs:{'12':{v:{iarn:190}, src:{iarn:'typed'}}}}}), 'Hobbs', 12, {iarn:160}).rec.o.Hobbs['12'];
  t('...a count someone typed (or Heather set after "Looks wrong?") stays; OrthoFi’s is kept beside it; no old-system part', r.v.iarn===190 && r.src.iarn==='typed' && r.ofv.iarn===160 && !M.PARTS.iarn); }

t('comfort % is worked out: comfort appointments \u00f7 total appointments (Heather: "total appts" and "comfort appts"); LCO has the Medicaid boxes (Heather: "they do need it")', M.calc({appts:800, cmfa:40}).cmfpct===5 && M.calc({cmfa:40}).cmfpct===null);

/* the maths - the old sheet's own formulas (D=C/B, F=E/B, I=H/B) and its goals row */
const v={gp:300000, gc:270000, adj:-30000, np:270000, ar:1800000, arn:900, deln:72, ar90:120000, npe:60};
const c=M.calc(v);
t('Collection % = PRODUCTION ÷ COLLECTIONS (Heather 01/12/2026: "It should be production over collections"); Adjustment % = adjustments ÷ production, A/R ratio = A/R ÷ production',
  near(c.colpct,111.11) && near(c.adjpct,10) && near(c.ratio,6));
t('…nothing divided by empty collections or production', M.calc({gp:5}).colpct===null && M.calc({gc:5}).colpct===null && M.calc({}).ratio===null);
t('the goals: Collection % 110% or over (Heather 01/12/2026), the rest the old sheet’s goals row: 7–9%, 5.5–6×, 5–7%',
  JSON.stringify(M.DEF_GOALS)===JSON.stringify({col:[110,110], adj:[7,9], ratio:[5.5,6], del:[5,7]}) && M.OR_OVER.col===true && !M.OR_OVER.adj);
t('producing MORE than is collected is good (110 on target, over it better), adjusting/late MORE is bad, A/R outside its range is a "watch" either way',
  M.tone('col',115)==='good' && M.tone('col',110)==='ok' && M.tone('col',105)==='bad' && M.tone('adj',10)==='bad' && M.tone('adj',6)==='good' && M.tone('ratio',7)==='watch' && M.tone('ratio',4)==='watch' && M.tone('del',6)==='ok');

/* what needs a conversation - in dollars */
const ins=M.insights(v, {goals:M.DEF_GOALS});
const col=ins.find(i=>i.k==='col'), adj=ins.find(i=>i.k==='adj');
t('111% is above the 110% target: said as good, not as a gap', col && col.tone==='good' && /Production was 111\.1% of collections/.test(col.text));
{ const lo=M.insights({gp:300000, gc:280000}, {goals:M.DEF_GOALS}).find(i=>i.k==='col');
  t('under the target says the production gap in dollars: 110% of $280,000 collected is $308,000, so $8,000 of production short',
    lo && lo.tone==='bad' && near(lo.usd,8000) && /Production was 107\.1% of collections — about \$8,000 of production short of the 110% target/.test(lo.text)); }
t('adjustments over goal say how much more than the 9% allows ($30,000 − $27,000 = $3,000)', adj && near(adj.usd,3000));
t('late accounts say the % and the count (72 of 900 = 8.0%)', ins.some(i=>i.k==='del' && /8\.0% of accounts .*\(72 of 900\)/.test(i.text)));
t('adjustments keep their sign: written off (minus) is a positive %, a month that ADDS to production is below zero, never a write-off',
  near(M.calc({gp:100, adj:-8}).adjpct, 8) && near(M.calc({gp:100, adj:12}).adjpct, -12) && M.tone('adj', M.calc({gp:100, adj:12}).adjpct)==='good');
t('the most pressing first: off goal before "watch", the bigger dollar gap first', ins[0].tone==='bad' && ins.findIndex(i=>i.tone==='watch')>ins.findIndex(i=>i.tone==='bad'));
const mk=p=>({gp:p*1000, gc:100000});
t('"fallen three months running" only when it is heading somewhere (under the 110% target now, down 2+ points)',
  M.insights(mk(108), {hist:[mk(114), mk(112)]}).some(i=>i.k==='coltrend') &&
  !M.insights(mk(123.5), {hist:[mk(125), mk(124)]}).some(i=>i.k==='coltrend') &&
  !M.insights(mk(108.6), {hist:[mk(109.2), mk(109)]}).some(i=>i.k==='coltrend'));
t('a 20%+ swing in new patient exams is said; a small one is not',
  M.insights({npe:40}, {prev:{npe:60}}).some(i=>i.k==='npe' && /down 33%/.test(i.text)) && !M.insights({npe:55}, {prev:{npe:60}}).some(i=>i.k==='npe'));

/* the whole practice */
const T=M.practiceTotals([{gp:100, gc:90, deln:10, arn:100, oecd:10}, {gp:300, gc:280, deln:6, arn:300, oecd:20}, null]);
t('the whole practice adds up activity, balances and counts (so its late % comes from its own counts: 16 of 400 = 4%), averages the typed percents',
  T.gp===400 && T.gc===370 && T.deln===16 && near(M.calc(T).delpct,4) && near(T.oecd,15));

/* OrthoFi in - never over a person */
const yr={o:{Hobbs:{'10':{v:{gp:1000, oecd:5}, src:{gp:'typed', oecd:'typed'}}}}};
let x=M.mergeOrthofi(yr, 'Hobbs', 10, {gp:1200, gc:900, oecd:99, nope:1}, '2026-11-02T09:00:00Z');
const r=x.rec.o.Hobbs['10'];
t('OrthoFi fills its own boxes and stamps them', r.v.gc===900 && r.src.gc==='orthofi' && r.by.gc==='OrthoFi' && r.of==='2026-11-02T09:00:00Z');
t('…never over a number a person typed - theirs stays, OrthoFi’s is kept beside it', r.v.gp===1000 && r.src.gp==='typed' && r.ofv.gp===1200);
t('\u2026never a practice-software box (over-estimated completion date) and never an unknown one', r.v.oecd===5 && r.ofv.oecd===undefined && r.v.nope===undefined);
t('…and the page can say where typed and OrthoFi disagree', JSON.stringify(M.mismatches(r))===JSON.stringify([{k:'gp', typed:1000, orthofi:1200}]));
const fin={o:{Hobbs:{'09':{v:{gp:5}, src:{gp:'orthofi'}, final:{at:'2026-10-08T00:00:00Z', by:'H'}}}}};
x=M.mergeOrthofi(fin, 'Hobbs', 9, {gp:7});
t('…and never into a month marked final', x.changed===0 && x.why==='final' && x.rec.o.Hobbs['09'].v.gp===5);
x=M.mergeOrthofi(null, 'Lubbock', 11, {gp:'$12,345.678', deln:'41'});
t('\u2026a brand-new month is made, and "$12,345.678" / "41" are read as numbers', x.rec.o.Lubbock['11'].v.gp===12345.68 && x.rec.o.Lubbock['11'].v.deln===41);

/* keeping it clean */
const cm=M.cleanMonth({v:{gp:'abc', npe:3.6, oecd:5000, mds:-2}, notes:[{t:'  hi  ', by:'x'}, {t:''}, 7], extra:'<script>'});
t('junk is dropped: words in a number box, a 5000% percent, a negative count; counts are whole', cm.v.gp===undefined && cm.v.npe===4 && cm.v.oecd===undefined && cm.v.mds===undefined && cm.extra===undefined);
t('notes keep only real text (trimmed), at most 50', cm.notes.length===1 && cm.notes[0].t==='hi' && M.cleanMonth({notes:Array.from({length:70},(_, i)=>({t:'n'+i}))}).notes.length===50);
const s=M.cleanSettings({medicaid:['Hobbs','Hobbs',' '], goals:{col:[95,90], adj:[6,8]}, due:40});
t('settings: a goal the wrong way round falls back to the default, the due day stays 1–28, no duplicate offices',
  JSON.stringify(s.goals.col)==='[110,110]' && JSON.stringify(s.goals.adj)==='[6,8]' && s.due===28 && s.medicaid.length===1);
t('settings: a saved OLD Collection % target (91–93%, collected ÷ produced) gives way to 110% or over; a new one is one number "or over"',
  JSON.stringify(M.cleanSettings({goals:{col:[91,93]}}).goals.col)==='[110,110]' && JSON.stringify(M.cleanSettings({goals:{col:[115,120]}}).goals.col)==='[115,115]' &&
  JSON.stringify(M.cleanSettings({}).goals.col)==='[110,110]');

/* the year sheet */
const Y=M.yearRows(m=>m<=3 ? {gp:m*100, ar:1000*m, oecd:m} : null, M.FIELDS);
t('Year sheet: YTD adds up the month’s activity only (not A/R, not a percent), quarters and the year average the months',
  Y.ytd.gp===600 && Y.ytd.ar===null && Y.ytd.oecd===null && Y.quarters[0].v.gp===200 && Y.quarters[1].v.gp===null && Y.avg.ar===2000);

/* where a month stands */
const NOW='2026-11-18T12:00:00';
t('a month is final, sent, still going ("so far"), late after the due day, or not started',
  M.status({final:{at:'x'}},2026,10,null,NOW)==='final' && M.status({sent:{at:'x'}},2026,10,null,NOW)==='sent' && M.status(null,2026,11,null,NOW)==='open' &&
  M.status({v:{gp:1}},2026,10,null,NOW)==='late' && M.status({v:{gp:1}},2026,10,{due:20},NOW)==='started' && M.status(null,2026,10,{due:20},NOW)==='');
t('the month to report at the start of a month is the one before (January reports December)', JSON.stringify(M.lastMonth('2026-01-03'))==='{"y":2025,"m":12}' && M.lastMonth(NOW).m===10);

/* who reads what (Heather 18/11: "All office managers can see all offices. I currently send this as an email to all OMs and TCs") */
t('by default each person reads only their own office(s) - like Production and Payroll (Cory 30/11); Heather can turn "everyone reads every office" on', M.cleanSettings(null).everyone===false && M.cleanSettings({}).everyone===false && M.cleanSettings({everyone:true}).everyone===true);
t('…the page shows every office then, typing still only for your own', /if\(WHO\.offices==='all' \|\| SET\.everyone\) return all;/.test(P) && /function canType\(o,r\)\{ if\(!at\('edit'\) \|\| !mine\(o\)/.test(P));
t('TCs read it too (Office Managers fill in their own)', /'tcs':[^\n]*monthly:'view'/.test(U) && /set\('TCs',\{monthly:'view',/.test(A));

/* PAST MONTHS FROM THE OLD EXCEL - a made-up sheet in the old layout */
const cells={}; const put=(a,v)=>{ cells[a]={v}; };
['Gross\nProduction','Gross Collections','Collection %','Net Production\nAdjustments','Adjustment %','Net Production','Accounts Receivable','Ratio','# of Accounts Receivable','# of Delinquent Accounts (Pts. 30+)','% Of Del. Accts.','NP Exam']
  .forEach((h,i)=>put(String.fromCharCode(66+i)+'1', h));
put('A7','1st QUARTER AVERAGES'); put('A23','Goals'); put('B7', 99999);
put('A4','January'); put('A5','February'); put('A6','March'); put('A8','April');
/* a sheet that types write-offs as a PLUS and subtracts them (net = gross - adjustments) */
[[4,1000,900,50,950,6000,100,7,30],[5,2000,1900,100,1900,6100,110,8,40],[6,1500,1400,-20,1520,6200,120,9,35]].forEach(([r,gp,gc,adj,np,ar,arn,deln,npe])=>{
  put('B'+r,gp); put('C'+r,gc); put('E'+r,adj); put('G'+r,np); put('H'+r,ar); put('J'+r,arn); put('K'+r,deln); put('M'+r,npe); });
put('B8',3000); put('C8',2700); put('E8',100); put('G8',3500);          /* April: net is neither gross + nor - adjustments */
put('A24','Production/Collection Breakdown:'); put('Q24','A Patient Name'); /* text beside the block is never read */
['# of Medicaid Submission','# of Medicaid Denials','# Medicaid Approvals','Medicaid Bandings','Medicaid Production','Medicaid Collections','# of RIP Sold'].forEach((h,i)=>put(String.fromCharCode(66+i)+'25', h));
put('A26','January'); put('B26',10); put('C26',2); put('D26',8); put('E26',6); put('F26',5000); put('G26',4000); put('H26',3); put('R26','Another Name');
const XL=M.fromSheet(cells);
t('Excel: months found by their LABELS (quarter rows and the goals row skipped)', JSON.stringify(Object.keys(XL.months).sort())==='["01","02","03","04"]' && XL.months['01'].gp===1000);
t('Excel: this sheet types write-offs as a PLUS (net = gross - adjustments) - read as such and turned into a minus', XL.sign==='-' && XL.months['01'].adj===-50 && XL.months['03'].adj===20);
t('Excel: a month whose net production isn’t gross +/- adjustments is listed to look at', XL.checks.length===1 && XL.checks[0].m===4 && /April: net production/.test(XL.checks[0].text));
t('Excel: the delinquent COUNT and NP exams come in; the Medicaid block (with RIP) by its own header row', XL.months['01'].deln===7 && XL.months['01'].npe===30 && XL.medicaid && XL.months['01'].mds===10 && XL.months['01'].mdc===4000 && XL.months['01'].rip===3);
t('Excel: nothing but numbers from the named columns - no names typed beside the Medicaid block', !JSON.stringify(XL).includes('Name'));
const have={o:{Clovis:{'01':{v:{gp:1111}, src:{gp:'typed'}}, '02':{final:{at:'x',by:'H'}, v:{gp:5}, src:{gp:'typed'}}}}};
const IM=M.mergeImport(have, 'Clovis', XL.months, '2026-11-18T10:00:00Z', 'Excel import (H)'), c1=IM.rec.o.Clovis['01'];
t('Excel in: EMPTY boxes only - a number already here stays, and the difference is listed', c1.v.gp===1111 && IM.kept.length===1 && IM.kept[0].k==='gp' && IM.kept[0].sheet===1000 && c1.v.gc===900);
t('Excel in: the months count as sent (Heather has them already); a month marked final is not touched at all (not even its empty boxes)',
  !!c1.sent && /Excel import/.test(c1.sent.by) && !!IM.rec.o.Clovis['02'].final && JSON.stringify(IM.rec.o.Clovis['02'].v)==='{"gp":5}' && JSON.stringify(IM.skipped)==='[2]');

/* Heather 18/11: "change the wording to target instead of goal" */
t('people read "target", never "goal" (the old sheet\u2019s word - Heather didn\u2019t choose it)',
  !/(On|Off|Better than) goal|% goal|\(goal |the goal|goal is|Goals<|>goal |collection goal/.test(P) && !/% goal|the goal\.|\(goal |goal is under|above goal/.test(read('monthly.js')) &&
  /On target/.test(P) && /target is under/.test(read('monthly.js')));

/* Settings like the rest of the app (Cory 18/11: "very ux friendly like the rest of the app") */
t('Settings: every change saves the moment it is made and says so - switches, target boxes, a due-day picker, a drop zone; no Save button',
  /async function saveSet\(patch, said\)/.test(P) && /M\.cleanSettings\(Object\.assign\(\{\}, M\.cleanSettings\(cur\|\|SET\), patch\)\)/.test(P) && /role="switch"/.test(P) &&
  /class="drop" id="impdrop"/.test(P) && /ondrop="MONTHLY\.impDrop\(event\)"/.test(P) && !/Save settings/.test(P) && /The first number is the lower one/.test(P));

/* STREAKS (Cory 18/11: "Streaks on the Monthly Report ... as long as its animation motion art") */
const ON={gp:100, gc:90, adj:-7, arn:100, deln:5}, OFFC={gp:100, gc:95, adj:-7}, OFFA={gp:100, gc:90, adj:-12}, OFFD={gp:100, gc:90, adj:-7, arn:100, deln:9};
t('a month is on target only when collection, adjustments and late accounts all are (A/R ratio is not part of it); no numbers = no answer',
  M.onTarget(ON)===true && M.onTarget(OFFC)===false && M.onTarget(OFFA)===false && M.onTarget(OFFD)===false && M.onTarget(Object.assign({ar:900}, ON))===true && M.onTarget(null)===null && M.onTarget({gc:5})===null);
const RUN={'2025-12':ON, '2026-1':ON, '2026-2':ON, '2026-3':OFFC, '2026-4':ON}, at=(y,m)=>RUN[y+'-'+m];
t('a streak counts back month by month, across the new year, and stops at a miss or an empty month',
  M.streak(at, 2026, 2)===3 && M.streak(at, 2026, 3)===0 && M.streak(at, 2026, 4)===1 && M.streak(at, 2026, 5)===0);
t('milestones that burst: 3, 6, 12, 24 months', JSON.stringify(M.MILESTONES)==='[3,6,12,24]');
/* 09/12/2026: the "On a roll" strip and the flame in the Overview's table left with the Overview (the Summary, Jessica +
   Heather); the banner on the office stays */
t('the page: a banner on the office for a run - motion art, still for "less motion"',
  /class="skban"/.test(P) && /@keyframes fl-flick/.test(P) && /@keyframes fl-ember/.test(P) &&
  /function freshMilestone\(o, y, m, n\)/.test(P) && /\.flame svg,\.flame svg \.in,\.flame \.em,\.streaks::before,\.burst i\{animation:none!important\}/.test(P));
t('a month still going counts the run up to the month before', /function runAt\(o, y, m\)\{ const p=isOpen\(y,m\) \? step\(y,m,-1\) : \{y,m\};/.test(P));

/* switches and permissions */
t('ON on the live site for staff since 30/11/2026 (Heather gave the go); Teams & Access decides who sees and fills it in', /const MONTHLY_LIVE=true;/.test(U) && /function monthlyOn\(\)\{ if\(env\(\)!=='live' \|\| MONTHLY_LIVE\) return true;\s*try\{ return isAdmin\(realMe\(\)\); \}catch\(_\)\{ return false; \} \}/.test(U));
t('a tab: everyone in the sandbox; live = the switch, then Teams & Access (or an admin)',
  /\{k:'monthly',\s+n:'[^']*Monthly Report',\s+href:'monthly\.html',\s+show:\(\)=>env\(\)!=='live' \|\| \(monthlyOn\(\) && \(isAdmin\(me\(\)\) \|\| atLeast\('monthly','view'\)\)\)\}/.test(U));
t('starting permissions: Admin everything, Executive + Leadership read, Office Managers fill in',
  /'admin':[^\n]*monthly:'manage'/.test(U) && /'executive team':[^\n]*monthly:'view'/.test(U) && /'leadership team':[^\n]*monthly:'view'/.test(U) && /'office managers':[^\n]*monthly:'edit'/.test(U) && !/'staff':[^\n]*monthly/.test(U));
t('…counted for a team until an admin sets the new column', /if\(c\.monthly===undefined && DEPT_CAN\[d\] && DEPT_CAN\[d\]\.monthly\)/.test(U));
t('Teams & Access gets a Monthly column (none / See / Fill in / Everything), off its grid on the live site until the report is on',
  /PH\.monthlyOn && !PH\.monthlyOn\(\)\) \? \[\] : \[\{k:'monthly'/.test(A) && /monthly:\['none','view','edit','manage'\]/.test(A) && /monthly:\{view:'See',edit:'Fill in',manage:'Everything'\}/.test(A));

/* the page */
t('the page loads the rules and the Excel reader', /<script src="monthly\.js\?v=hc\d+"><\/script>/.test(P) && /<script src="prodbook\.js\?v=hc\d+"><\/script>/.test(P));
t('Settings has "Bring in past months from Excel": read in the browser, shown first, then only empty boxes filled', /Bring in past months from Excel/.test(P) && /PH_BOOK\.open\(/.test(P) && /M\.mergeImport\(/.test(P));
t('made-up numbers ONLY in the sandbox - the live site never makes any', /if\(!LIVE && \(!rec \|\| !rec\.o/.test(P));
t('saving changes only the boxes typed, merged into whatever is saved now (PH_STORE.update)', /PH_STORE\.update\(M\.KEY\(y\), cur=>/.test(P) && /function applyEdits\(r, edits\)/.test(P));
t('OrthoFi’s nightly numbers go through the same rule (mergeOrthofi)', /async function importOrthofi[\s\S]{0,300}M\.mergeOrthofi\(rec, o, m, byOffice\[o\], stamp\)/.test(P));
t('the live site shows OrthoFi as connected only once an admin has turned an office on (OrthoFi page, step 3)', /let ORTHOFI_CONNECTED=!LIVE;/.test(P) && /ORTHOFI_CONNECTED=!!\(OFMAP && Object\.keys\(PH_ORTHOFI\.autoOffices\(OFMAP\)\)\.length\);/.test(P));
t('the fill: live only, someone who can type the report, at most every 3 hours, last month + this month, through mergeOrthofi (never a typed number or a final month)',
  /if\(!LIVE \|\| !window\.PH_ORTHOFI \|\| !at\('edit'\)\) return;/.test(P) && /Date\.now\(\)-last<3\*3600e3/.test(P) && /\[\{y:LM\.y, m:LM\.m\}, \{y:NOW_Y, m:NOW_M\}\]/.test(P) && /M\.mergeOrthofi\(rec, o, m, byOffice\[o\], stamp\)/.test(P) && /autoFill\(false\);/.test(P));
t('Settings: the old-system offices are switched on and off like the Medicaid ones; the office form has an "Old system" group', /MONTHLY\.setOld\(this\.dataset\.o\)/.test(P) && /\{t:'Old system', s:'From your old practice software/.test(P));
t('an office manager types first; OrthoFi’s numbers sit below as a compact grid', P.indexOf("{t: typ ? 'Type these'")>0 && P.indexOf("<h3>From OrthoFi</h3>")>P.indexOf("{t: typ ? 'Type these'"));
t('Medicaid box asks for numbers only, never a patient', /Numbers only — never a patient’s name\./.test(P));
t('the summary for leadership is copied for Teams or email', /async function copy\(\)/.test(P) && /navigator\.clipboard\.writeText/.test(P));
t('no real figures in the files (the sandbox makes its own)', !/\b(483|1206|1181)\b/.test(P) && !/\b(483|1206|1181)\b/.test(read('monthly.js')));

/* due on a business day (Cory 01/12/2026: "monthly reports can't be due on a Saturday. Its business days which are Mon-Fri") */
{ const dd=(y,m,due)=>{ const t=M.dueDate(y,m,{due}); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')+' '+t.getDay(); };
  t('November 2026: the 5th of December is a Saturday -> due Monday 7 December', dd(2026,11,5)==='2026-12-07 1');
  t('a Sunday moves to the Monday too (the 6th of December 2026)', dd(2026,11,6)==='2026-12-07 1');
  t('a weekday stays where it is (January 2027: Friday 5 February; December 2026: Tuesday 5 January)', dd(2027,1,5)==='2027-02-05 5' && dd(2026,12,5)==='2027-01-05 2');
  t('…and "late" only after that Monday is over', M.status(null,2026,11,{due:5},new Date(2026,11,6,12),null)!=='late' && M.status(null,2026,11,{due:5},new Date(2026,11,7,20),null)!=='late' &&
    M.status(null,2026,11,{due:5},new Date(2026,11,8,9),null)==='late'); }
/* 90+ DAYS PAST DUE (01/12/2026, Cory: "90$ past due why don't we get this" + "its not the total past due its the (Past Due
   Amount)"): OrthoFi's part + an old-system office's typed part, like A/R */
t('90+ past due = OrthoFi’s part + the old system’s 90+ (typed by Mansfield / both Cruces), never changed by hand',
  JSON.stringify(M.PARTS.ar90)==='["os90"]' && M.BY.os90.from==='pms' && M.BY.os90.oldsys===true && M.BY.ar90.from==='orthofi' &&
  M.fieldsFor('Cruces LCO', M.cleanSettings(null)).some(f=>f.k==='os90') && !M.fieldsFor('Carlsbad', M.cleanSettings(null)).some(f=>f.k==='os90'));
{ let x=M.mergeOrthofi({v:1, o:{}}, 'Cruces LCO', 11, {ar90:4113.26}, '2026-12-01T06:00:00Z'); const r=x.rec.o['Cruces LCO']['11'];
  t('…OrthoFi’s 90+ lands as its part; the box shows it until the office adds its old system’s', r.ofp.ar90===4113.26 && r.v.ar90===4113.26 && r.src.ar90==='orthofi'); }
/* 15/12/2026: 90+ days = the whole past due amount of the accounts that late (OrthoFi's Delinquent report) */
{ const R0={v:1, o:{Carlsbad:{'11':{v:{ar90:100}, src:{ar90:'orthofi'}, ofp:{ar90:100}, final:{at:'2026-12-03T10:00:00Z', by:'Priya Tatum'}}, '12':{v:{ar90:110}, src:{ar90:'orthofi'}, ofp:{ar90:110}}}}};
  const d=M.mergeOrthofi(R0, 'Carlsbad', 12, {ar90:210.5}, '2026-12-16T12:00:00Z').rec, n=M.mergeOrthofi(d, 'Carlsbad', 11, {ar90:210.5}, '2026-12-16T12:00:00Z');
  t('the next fill puts December’s 90+ right; a final month (November) is never touched', d.o.Carlsbad['12'].v.ar90===210.5 && n.why==='final' && n.rec.o.Carlsbad['11'].v.ar90===100);
  const H=require('fs').readFileSync(__dirname+'/../v1/monthly.html','utf8');
  t('the box says what it counts, where it fills in and where it is typed', /90 or more days late/.test(M.BY.ar90.help||'') && /f\.say \? '<span class="soft say">'\+esc\(f\.help\)/.test(H) && M.BY.ar90.say===true);
  const say=M.insights({ar:1000, ar90:80}, {goals:M.DEF_GOALS}).filter(x=>x.k==='ar90');
  t('“Worth a conversation” says it the same way', say.length===1 && /past due on accounts 90 or more days late/.test(say[0].text)); }
console.log(ok.map(s=>'  PASS  '+s).join('\n'));

/* OFFICE MANAGERS (30/11/2026, Cory: "extremely good ux ... easy to use for the OMs") */
{ const H=fs.readFileSync(path.join(__dirname,'..','v1','monthly.html'),'utf8');
  t('whoever fills in their own office (not the whole report) opens on My report, every time', /else if\(at\('edit'\) && !at\('manage'\) && WHO\.offices!=='all'\) TAB='office';/.test(H));
  t('...unless a link asked for a tab (monthly.html#year, #results or #overview - all three are the Summary now)', /if\(\['overview','office','year','settings','results'\]\.indexOf\(hz\)>=0\) TAB=\(hz==='results' \|\| hz==='overview'\) \? 'year' : hz;\s*\/\*[\s\S]*?\*\/\s*else if/.test(H));
  t('three steps until the report is sent: type, check, send', /if\(typ && s!=='sent' && s!=='final'\) h\+='<ol class="steps"/.test(H) && /Type the yellow boxes/.test(H) && /Send the report/.test(H)); }
/* BACKFILL + NOT REPORTING YET (30/11/2026, Cory: "use her excels for the backfill as much as we can"; "I want those past
   monthly reports and data in there") */
{ const H=fs.readFileSync(path.join(__dirname,'..','v1','monthly.html'),'utf8');
  const cells={A1:{v:'Month'},B1:{v:'Gross\nProduction'},C1:{v:'Gross Collections'},N1:{v:'ComprehensiveCase Starts'},P1:{v:'Med Starts'},S1:{v:'Phase 1 Starts'},
    A4:{v:'January'},B4:{v:100000},C4:{v:90000},N4:{v:25},P4:{v:9},S4:{v:2}, A5:{v:'February'},B5:{v:110000},C5:{v:95000},N5:{v:30}, A6:{v:'March'},B6:{v:105000},C6:{v:91000}};
  const r=M.fromSheet(cells);
  t('New starts from Heather\u2019s sheet = Comprehensive + Phase 1 (Med starts are her Medicaid bandings - not added twice)', r.months['01'].starts===27 && r.months['02'].starts===30);
  t('...a month with neither column stays empty, and the two parts are never stored', r.months['03'].starts===undefined && !('_stc' in r.months['01']) && !('_stp' in r.months['01']));
  t('...the form says what New starts counts (Heather 07/12: the Starts report)', /^Every contract signed that month, as OrthoFi’s Starts report counts them/.test(M.BY.starts.help||''));
  t('only lines her sheets never had wait for November 2026 (new starts are back-filled)', !M.SINCE.starts && M.SINCE.act && M.SINCE.dbc && M.SINCE.oecd && M.SINCE.cmfpct &&
    M.tracked('act',2026,11) && !M.tracked('act',2026,10) && M.tracked('starts',2026,1) && M.sinceTxt('dbc')==='November 2026');
  t('a month before an office\u2019s first report is "before" (not reporting yet), never late; a missing month after it is still late',
    M.status(null,2026,3,{due:5},'2026-11-30',{y:2026,m:7})==='before' && M.status(null,2026,8,{due:5},'2026-11-30',{y:2026,m:7})==='late' && M.status(null,2026,3,{due:5},'2026-11-30')==='late');
  t('the overview counts only offices that were reporting that month', /const due_=rows\.filter\(x=>x\.s!=='before'\)/.test(H) && /before:'Not reporting yet'/.test(H));
  t('a line not tracked yet says so instead of an empty box', /tracked from '\+esc\(M\.sinceTxt\(k\)\)/.test(H) && /it isn’t in the old monthly sheets or in OrthoFi\./.test(H));
}
/* COLLECTION % IS PRODUCTION ÷ COLLECTIONS, 110% OR OVER (Heather 01/12/2026, "This collections % calculation is backwards") - every place on the page */
{ const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.html'),'utf8');
  t('Collection % on the page: the year tile is production ÷ collections, the target reads "110% or over", one box in Settings, its band runs to the top',
    /const colY=pc\(gp,gc\)/.test(H) && /colD=pc\(gpD,gcD\), colP=pc\(ptot\('gp'\),ptot\('gc'\)\)/.test(H) && /M\.OR_OVER\[k\] \? g\[0\]\+'% or over'/.test(H) &&
    /how:'Produced ÷ collected'/.test(H) && /'<span class="soft">or over<\/span><\/div>'/.test(H) && /if\(M\.OR_OVER\[k\]\) g\[1\]=g\[0\]=v;/.test(H) && /const top=opts\.over \? 0 : Yv\(band\[1\]\)/.test(H));
  t('...never "still to collect" or collected ÷ produced anywhere', !/still to collect/.test(H) && !/Collected ÷ produced/.test(H)); }
/* RESULTS (01/12/2026, the practice's notes via Cory: "Gross Production % to goal (small below it)" / "Year or Monthly,
   you should be able to select a month" / "Monthly Quarterly Annually Filters as well" / rename the Year sheet - "Results is fine") */
{ const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.html'),'utf8');
  t('Summary (was Results): Month / Quarter / Year buttons (remembered on this device); ‹ › step by the period picked',
    /t\.push\(\['year','Summary'\]\)/.test(H) && !/'Year sheet'\]/.test(H) && /const RPS=\[\['month','Month'\],\['quarter','Quarter'\],\['year','Year'\]\];/.test(H) &&
    /localStorage\.setItem\('ph_monthly_per', k\)/.test(H) && /else if\(TAB==='year' && RP==='quarter'\)\{ const p=step\(Y, qOf\(MO\)\*3-2, 3\*n\);/.test(H) &&
    /const big=rp==='year' \? Y : rp==='quarter' \? 'Q'\+qOf\(MO\)\+' '\+Y : M\.MONTHS\[MO-1\]\+' '\+Y;/.test(H));
  t('...the tiles add up / average / take the latest inside the period; last year is the same months; the charts show the year with the period picked out',
    /const tot=\(k,last\)=>\{ const xs=rows\.slice\(A-1, Math\.min\(B, last\|\|12\)\)/.test(H) && /const latest=k=>\{ const bm=balM\(k\); if\(bm\)\{ const x=rows\[bm-1\] && rows\[bm-1\]\[k\]; return x!=null \? \{v:x, m:bm\} : null; \} for\(let i=B-1;i>=A-1;i--\)/.test(H) &&
    /prevRows\.slice\(A-1,done\)/.test(H) && /focusBand\(opt\.focus, L, cw, T, H-B\+20\)/.test(H) && /\{focus, label:'Gross production and collections by month'/.test(H));
  t('...% of production goal under Gross production: the Production Dashboard goal, finished months only, offices with both; nothing read = no line',
    /tile\('Gross production', fmt\('\$',gp,true\), \[goalLine\(y, all \? offs : \[OFF\], A, B\)/.test(H) && /if\(isOpen\(y,m\) \|\| isFuture\(y,m\)\) continue;/.test(H) &&
    /if\(g>0 && v && v\.gp!=null\)\{ goal\+=g; made\+=v\.gp; \}/.test(H) && /if\(md && md\.source==='homebrace'\) return PH_PROD\.dashboardData\(y\)/.test(H) && /if\(!goal\) return '';/.test(H) && /of production goal<\/span>/.test(H)); }
{ const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.html'),'utf8');
  t('Jump to a month - the Schedule\u2019s way (Cory: "it shouldn\u2019t be different at all"): press the month between ‹ › -> "Go to", the year with ‹ ›, twelve months (Results: Q1-Q4 / the years); nothing still to come; Esc / × / outside closes',
    /<button class="lab" type="button" onclick="MONTHLY\.pick\(\)" title="Jump to a '\+unit\+'">/.test(H) && /<h3>Go to<\/h3>/.test(H) && /'<div class="pmgrid">'\+grid\+'<\/div><\/div>'/.test(H) &&
    /\(fut\?' disabled':''\)\+' onclick="MONTHLY\.goTo\('\+y\+','\+m\+'\)">'\+n\+'<\/button>'/.test(H) && /onclick="MONTHLY\.goTo\('\+y\+','\+\(q\*3-2\)\+'\)">Q'\+q\+'<small>'/.test(H) &&
    /if\(e\.key==='Escape' && el\('modal'\) && el\('modal'\)\.classList\.contains\('open'\)\) unpick\(\);/.test(H) && /onclick="if\(event\.target===this\) MONTHLY\.unpick\(\)"/.test(H) &&
    /\.pmgrid\{display:grid;grid-template-columns:repeat\(4,1fr\);gap:8px\}/.test(H) && /function pick\(\)\{\n    if\(busy\(\)\) return; if\(Object\.keys\(EDIT\)\.length && !confirmLeave\(\)\) return;/.test(H)); }
{ const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.html'),'utf8');
  t('an OrthoFi number is locked only while its OrthoFi switch is on for that office (RIP, 01/12: switched off = the office types it, even where OrthoFi filled it); ages stay OrthoFi\u2019s; an unread list keeps it locked',
    /const ofOn=\(k, o\)=>\{ const A=window\.PH_ORTHOFI && PH_ORTHOFI\.AUTO; if\(!OFMAP \|\| !A \|\| !A\[k\]\) return true; return \(\(OFMAP\.auto\|\|\{\}\)\[k\]\|\|\[\]\)\.indexOf\(o\)>=0; \};/.test(H) &&
    /const locked=f=>f\.from==='orthofi' && r\.src\[f\.k\]==='orthofi' && !CORRECT\[f\.k\] && \(f\.auto \|\| ofOn\(f\.k, o\)\);/.test(H) &&
    /lockedAuto=f\.from==='orthofi' && src==='orthofi' && !CORRECT\[f\.k\] && \(f\.auto \|\| ofOn\(f\.k, OFF\)\);/.test(H)); }
{ const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.html'),'utf8'), MJ=require('fs').readFileSync(require('path').join(__dirname,'..','v1','monthly.js'),'utf8');
  const c=M.cleanMonth({v:{rip:8}, src:{rip:'orthofi'}, ask:{rip:{v:'14', why:' Ledger ', by:'Gabriela Ruiz', at:'2026-12-01T10:00:00Z'}, npe:{v:3}, pa_tot:{v:1}, gp:{v:'abc'}}});
  t('"Looks wrong?" (Cory 01/12: "just add looks wrong even to RIP"): kept on the month only for OrthoFi numbers an office can\u2019t type, with a real number; the field list knows it (an older page keeps it)',
    c.ask && Object.keys(c.ask).join()==='rip' && c.ask.rip.v===14 && c.ask.rip.why==='Ledger' && /'notes','ask'\]/.test(MJ));
  t('...an office manager gets "Looks wrong?" under each OrthoFi number: what it should be + where they saw it -> waiting (Take back); a note on the report; admins told in the bell',
    /'<button class="lw" onclick="MONTHLY\.askOpen\(/.test(H) && /You said <b>'\+fmt\(f\.t,a\.v\)\+'<\/b> — waiting to be checked/.test(H) && /Send for checking<\/button>/.test(H) &&
    !/Send to Heather|waiting for Heather|Heather sees it straight away|Ask Heather if|Heather can see it now|Heather is told/.test(H) && /'Looks wrong — '\+f\.n\+': OrthoFi says '/.test(H) &&
    /PH\.logActivity\(\{kind:'monthly', sec:'monthly', ic:'🔎', scope:'admins'/.test(H));
  t('...Heather sees it on the number (Use it -> typed from then on / Keep OrthoFi\u2019s, both noted) and on the Overview until settled',
    /onclick="MONTHLY\.askUse\(/.test(H) && /x\.v\[k\]=a\.v; x\.src\[k\]='typed';/.test(H) && /kept OrthoFi’s '/.test(H) && /an office says '\+\(asks\.length===1\?'looks':'look'\)\+' wrong<\/b>'/.test(H)); }
/* Heather 07/12/2026: "Could you put the 'Worth a conversation' at the bottom of the page? I want to see the stats above that." */
/* ONE SUMMARY PAGE (09/12/2026). Jessica: "combine the overview and results pages ... Think of it as an exec summary of the
   previous month's performance"; Heather: "make the stuff in B collapsible so it looks like A but if I press an arrow it drops
   down the B information"; Cory: "They will want the Quarter Month or Year ability for sure". */
{ const H=P, Y=H.slice(H.indexOf('function yearHTML'), H.indexOf('function sheet('));
  t('Summary: Overview and Results are one tab (One office / My report and Settings stay)',
    /t\.push\(\['year','Summary'\]\)/.test(H) && !/\['overview','Overview'\]/.test(H) && !/function overviewHTML/.test(H));
  t('...a remembered Overview tab opens the Summary', /if\(TAB==='overview'\) TAB='year';/.test(H));
  t('...whoever sees many offices opens on all of them together', /OFF=offs\.length>1 \? '__all' : offs\[0\]/.test(Y) && /if\(t==='year' && TAB!=='year' && myOffices\(\)\.length>1\) OFF='__all';/.test(H));
  t('...four blocks, each with an "Each office" arrow (all offices only) and a "Month by month" arrow, closed until pressed, remembered on the device',
    ['pc','ar','ph','md'].every(k=>Y.indexOf("fold('o_"+k+"'")>=0 && Y.indexOf("fold('m_"+k+"'")>=0) &&
    /const fold=\(key, label, inner\)=>'<details class="yfold"'\+\(YOPEN\[key\]\?' open':''\)/.test(Y) && /const each=all && offs\.length>1;/.test(Y));
  t('...Medicaid lists only the Medicaid offices', /const medOffs=offs\.filter\(o=>SET\.medicaid\.indexOf\(o\)>=0\)/.test(Y));
  t('...the dollar banner and "On a roll" are gone; "Worth a conversation" comes after the blocks (a month of all offices)',
    !/more production needed to reach the/.test(H) && !/On a roll/.test(H) && Y.indexOf('talkHTML(')>Y.indexOf("fold('m_md'") && /if\(RP==='month' && all\) h\+=talkHTML\(offs, y, A\);/.test(Y));
  t('...the reports-in line and the numbers an office says look wrong on top (a month of all offices)', /if\(RP==='month' && all\) h\+=topHTML\(offs, y, A\);/.test(Y) && /function topHTML\(offs, y, m\)/.test(H));
  t('...the tour walks it in order', H.indexOf("title:'Four blocks'")>0 && H.indexOf("title:'Four blocks'") < H.indexOf("title:'Worth a conversation'") && !/title:'The gap, in dollars'/.test(H)); }
{ const src=P.slice(P.indexOf('function offWin('), P.indexOf('/* end offWin */'));
  const data={1:{gp:100,gc:90,adj:-8,np:92,ar_tot:500,act:10,oecd:8,starts:3,cmfa:5,appts:50}, 2:{gp:200,gc:180,adj:-10,np:190,ar_tot:450,act:12,oecd:10,starts:4,cmfa:5,appts:50}};
  const ctx={M, valsOf:(o,y,m)=>o==='X' ? data[m]||null : null, isFuture:(y,m)=>m>3, arView:v=>({ar_tot:v.ar_tot}), Object, Math};
  let w={}, one={}, none=1; try{ vm.createContext(ctx); vm.runInContext(src+';this.offWin=offWin;', ctx);
    w=ctx.offWin('X',2026,1,3); one=ctx.offWin('X',2026,2,2); none=ctx.offWin('Z',2026,1,3); }catch(_){}
  /* review 09/12: a balance in an office row is taken at the month the tile above uses (bm), so the rows add up to it */
  let at1={}; try{ at1=ctx.offWin('X',2026,1,3,k=>k==='ar_tot' ? 1 : null); }catch(_){}
  t('...given the tile\'s month for a balance, the office row uses that month (A/R end of Jan = 500), the rest as before',
    at1.ar_tot===500 && at1.act===12 && at1.gp===300);
  t('each office for a quarter / year: flows add up, balances are the latest month, OECD averages, the % from the totals; no numbers = nothing',
    w.gp===300 && w.gc===270 && w.starts===7 && w.ar_tot===450 && w.act===12 && w.oecd===9 && Math.abs(w.colpct-300/270*100)<1e-9 &&
    Math.abs(w.adjpct-6)<1e-9 && Math.abs(w.cmfpct-10)<1e-9 && one.gp===200 && one.ar_tot===450 && none===null); }
/* A BALANCE FOR ALL OFFICES OVER A QUARTER / YEAR (review 09/12/2026): the latest month every office that has it has it -
   five offices' A/R comes from OrthoFi every night, three type theirs at month end, so "end of Dec" mid-December counted
   five offices and the rows under it didn't add up */
{ const src=P.slice(P.indexOf('function balMonth('), P.indexOf('/* end balMonth */'));
  const has={A:[10,11,12], B:[10,11], C:[]};               // office -> months it has the balance
  const ctx={}; let full=0, any=0, one=0, none=1;
  try{ vm.createContext(ctx); vm.runInContext(src+';this.balMonth=balMonth;', ctx);
    full=ctx.balMonth(['A','B','C'], 10, 12, (o,m)=>has[o].indexOf(m)>=0);
    any=ctx.balMonth(['A','B'], 10, 12, (o,m)=>(o==='A' && m===12) || (o==='B' && m===10));
    one=ctx.balMonth(['A'], 11, 11, (o,m)=>has[o].indexOf(m)>=0);
    none=ctx.balMonth(['C'], 10, 12, (o,m)=>has[o].indexOf(m)>=0); }catch(_){}
  t('all offices, a quarter: a balance is the latest month every office with it has it (Nov, not December so far); none full = the latest any has; a month = that month',
    full===11 && any===12 && one===11 && none===null);
  t('...the Summary uses it for the tiles and the office rows (both offices tables and the "All offices" row)',
    /const balM=k=>all \? balMonth\(offs, A, B,/.test(P) && /offTable\(offs, arT, y, A, B, \{n:'All offices'[^\n]*\}, balM\)/.test(P) && /offTable\(offs, PHT, y, A, B, \{n:'All offices', v:PHV\}, balM\)/.test(P)); }
/* THE SUMMARY OPENS ON LAST MONTH (review 09/12/2026): Jessica's "exec summary of the previous month" - the reports-in line,
   the numbers that look wrong and Worth a conversation only show for a month, and Results had remembered Year for most */
t('the Summary opens on Month (last month) the first time; what a person picks after is remembered (a new key, so an old "Year" is not)',
  /let RP='month'; try\{ const v=localStorage\.getItem\('ph_monthly_per'\);/.test(P) && !/getItem\('ph_monthly_rp'\)/.test(P));
t('on a phone only the office tables pin the office column - the months sheet keeps its shaded quarter / target rows',
  /class="tablewrap otab"/.test(P) && /\.yfin \.otab th:first-child,\.yfin \.otab td:first-child\{position:sticky/.test(P) && !/\.yfin \.tablewrap th:first-child/.test(P));
/* PRODUCED + NEW PATIENT EXAMS vs THE SAME MONTH LAST YEAR (Cory 09/12/2026: "Oct 2025 compared to Oct 2026") */
{ const ov=P.slice(P.indexOf('function yearHTML'), P.indexOf('function sheet('));
  t('the Net production and New patient exams tiles compare with the same month last year (the Summary\'s month); production for a quarter / year too',
    /const netLY=RP!=='month' && !nDone \? '' : yoyTxt\(going && RP==='month' \? null : lyProduced\(sel,y,A,B\), y, A, sel\.length, going && RP==='month', pLbl, 'the Production Dashboard'\)/.test(ov) &&
    /const npeLY=RP==='month' \? yoyTxt\(going \? null : lyExams\(sel,y,A\), y, A, sel\.length, going, '', 'OrthoFi'\) : ''/.test(ov) && !/function delta\(/.test(P));
  t('...labelled with last year ("vs Nov 2025"), a month still going is not compared, and fewer offices are said',
    /const lbl0=MON\[m-1\]\+' '\+\(y-1\), lbl=plbl \|\| lbl0;/.test(P) && /once '\+MON\[m-1\]\+' is over/.test(P) && /\+' of '\+total\+' offices/.test(P));
  /* Heather 15/12/2026: "How on gross production for Nov does it know its up by 26%. Is it getting the info from Orthofi? I
     don't see that the numbers are filled in from last year when I scroll back." - the tile says where; an empty year says why */
  { const src=P.slice(P.indexOf('function yoyTxt('), P.indexOf('const sumYoy=')), ctx={MON:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], esc:x=>String(x)}; let f=null;
    try{ vm.createContext(ctx); vm.runInContext(src+';this.f=yoyTxt;', ctx); f=ctx.f; }catch(_){}
    const A=f && f({pct:26.4, n:8}, 2026, 11, 8, false, '', 'the Production Dashboard'), B=f && f({pct:0.2, n:8}, 2026, 11, 8, false, '', 'OrthoFi');
    t('...and says where the comparison comes from, under the arrow', /▲ 26%/.test(A) && /vs Nov 2025/.test(A) && /<span class="ysrc">from the Production Dashboard<\/span>$/.test(A) && /ysrc">from OrthoFi/.test(B));
    t('...nothing to compare, or a month still going: no source line', !!f && !/ysrc/.test(f({none:true}, 2026, 11, 8, false, '', 'OrthoFi')) && !/ysrc/.test(f(null, 2026, 12, 8, true, '', 'OrthoFi')) && !/ysrc/.test(f({pct:5, n:8}, 2026, 11, 8, false))); }
  { const src=P.slice(P.indexOf('function notYet('), P.indexOf('function yearHTML('));
    const first={A:{y:2026,m:1}, B:{y:2026,m:7}, C:null}, ctx={M:{MONTHS:['January','February','March','April','May','June','July','August','September','October','November','December']}, esc:x=>String(x), firstOf:o=>first[o]}; let g=null;
    try{ vm.createContext(ctx); vm.runInContext(src+';this.g=notYet;', ctx); g=ctx.g; }catch(_){}
    const all=g && g(['A','B'], 2025, 11, 'November 2025', true);
    t('scrolling back before the report began says so, and where last year is', /The Monthly Report starts in January 2026/.test(all) && /November 2025/.test(all) && /Production Dashboard/.test(all) && /href="index\.html"/.test(all));
    t('...one office that began later says its own month; no dashboard access = no link', /B’s Monthly Report starts in July 2026/.test(g && g(['B'], 2026, 6, 'June 2026', false, 'B')) && !/href/.test(g && g(['B'], 2026, 6, 'June 2026', false, 'B')));
    t('...and says nothing once it has begun, or when nothing has been read', !!g && g(['A','B'], 2026, 1, 'January 2026', true)==='' && g(['C'], 2025, 11, 'November 2025', true)==='');
    t('...the Summary shows it instead of "0 of 8 reports in"', /const early=notYet\(sel, y, B, pname, /.test(ov) && /if\(early\) h\+=early; else if\(RP==='month' && all\) h\+=topHTML\(offs, y, A\);/.test(ov)); }
  /* THE GROWTH IS AFTER WRITE-OFFS, BOTH YEARS (15/12/2026, Cory: "Are you sure the number is correct for the percentage growth?
     It needs to be correct"). The workbook's "<last year> Net Production" is after write-offs (= OrthoFi's to the cent), this
     year's actual is before them; her own "YOY Adjusted % of Growth" = (actual + write-offs) / last year. Made-up numbers. */
  { const src=P.slice(P.indexOf('const sumYoy='), P.indexOf('function lyExams(')); let f=null; const asked=[];
    const ctx={DLY:{}, loadGoals:y=>asked.push(y), isOpen:(y,m)=>y===2026 && m===12, isFuture:()=>false};
    try{ vm.createContext(ctx); vm.runInContext(src+';this.f=lyProduced;', ctx); f=ctx.f; }catch(_){}
    const row=(a,b)=>{ const x=Array(12).fill(0); x[9]=a; x[10]=b; return x; }, pct=(...a)=>{ const x=f && f(...a); return x && x.pct!=null ? Math.round(x.pct*10)/10 : x; };
    ctx.DLY[2026]={A:{act:row(100,1000), ly:row(100,800), adj:row(-10,-100)}, B:{act:row(50,500), ly:row(40,400), adj:row(0,-50)}};
    const first=f && f(['A','B'], 2026, 11); ctx.DLY[2025]='none';
    t('growth = this year AFTER write-offs vs last year (after write-offs too), as the workbook\'s own YOY row', first===null && asked.indexOf(2025)>=0 && pct(['A','B'], 2026, 11)===12.5 && pct(['A'], 2026, 11)===12.5);
    t('...a quarter: its finished months, the same way; an office with no last year is left out', pct(['A'], 2026, 10, 12)===10 && (()=>{ ctx.DLY[2026].C={act:row(0,900), ly:row(0,0), adj:row(0,0)}; return pct(['A','C'], 2026, 11)===12.5 && f(['A','C'], 2026, 11).n===1; })());
    ctx.DLY[2026].D={act:row(0,600), ly:row(900,500), adj:row(0,0)};
    t('...a month an office has nothing for this year yet (it joined later) is left out of BOTH years, not counted as a drop', pct(['D'], 2026, 10, 12)===20);
    ctx.DLY[2027]={A:{act:row(0,1800), ly:row(0,1000), adj:row(0,0)}}; 
    t('...once last year has its own book (2027 vs 2026), last year is that book after write-offs, not the copied row', pct(['A'], 2027, 11)===100); }
  t('...on the Net production tile, never on Gross production (last year has no gross number for every office)',
    /tile\('Net production', fmt\('\$',np,true\), netLY \|\| yoy\(npD, ptot\('np'\), true\)\)/.test(ov) && /tile\('Gross production', fmt\('\$',gp,true\), \[goalLine\(y, all \? offs : \[OFF\], A, B\), yoy\(gpD, ptot\('gp'\), true\)\]/.test(ov));
  t('...the dashboard\'s own rows, write-offs included; exams: OrthoFi kept exams both years',
    /out\[o\]=\{act:x\.act, ly:x\.ly, adj:x\.adj\|\|\[\]\}/.test(P) && /x\.way==='bh\.kept'/.test(P) && /bh\(y\), bh\(y-1\)/.test(P)); }
/* A/R RATIO OUT (09/12/2026, Jessica: "can you please get rid of AR Ratio that doesn't make sense") - nowhere a person
   reads it; the number itself is still worked out (M.calc) and a stored target still reads */
{ const far=M.insights({gp:100000, gc:95000, adj:-8000, np:92000, ar:2000000, arn:100, deln:5}, {goals:M.DEF_GOALS}),
        low=M.insights({gp:100000, gc:95000, adj:-8000, np:92000, ar:100000, arn:100, deln:5}, {goals:M.DEF_GOALS});
  t('A/R ratio: no "Worth a conversation" line about it, however far outside the old range', !far.concat(low).some(i=>i.k==='ratio') && !far.concat(low).some(i=>/× a month’s production/.test(i.text)));
  t('...not on the page: no tile, column, glance row, months column, summary words or Settings target',
    !/A\/R ratio/.test(P) && !/\{k:'ratio', n:/.test(P) && !/cell\('ratio'/.test(P) && !/goalTxt\('ratio'\)/.test(P) && !/col\('ratio'/.test(P));
  t('...the number is still worked out and a stored target still reads', M.calc({gp:100, ar:600}).ratio===6 && M.cleanSettings({goals:{ratio:[5,6]}}).goals.ratio.join()==='5,6'); }
/* WRITE-OFFS vs 90+ DAYS PAST DUE (17/12/2026, Heather: "doc asked if there could be a line graph to compare write offs per month/
   past due 90+ days per month"; Cory picked A: two charts, the months lined up, each with its own scale, "make it look good") */
{ const src=P.slice(P.indexOf('function niceRange('), P.indexOf('function monthLine('))+P.slice(P.indexOf('function focusBand('), P.indexOf('function roundTop('))+
    P.slice(P.indexOf('function woChart('), P.indexOf('/* end woChart */'));
  const ctx={NARROW:()=>false, WIDE:()=>false, isOpen:(y,m)=>y===2026 && m===12, isFuture:(y,m)=>y===2026 && m>12, MON:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    M:{MONTHS:['January','February','March','April','May','June','July','August','September','October','November','December']}, Math, Number, isFinite, String,
    kmoney:v=>(v<0?'−':'')+'$'+(Math.abs(v)/1000).toFixed(1)+'k', fmt:(t,v)=>v==null?'—':'$'+Math.round(v).toLocaleString('en-US'), esc:x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
  let f=null; try{ vm.createContext(ctx); vm.runInContext(src+';this.f=woChart;', ctx); f=ctx.f; }catch(e){ console.log(e.message); }
  const rows=[]; for(let m=1;m<=12;m++) rows.push({adj:-(1000*m), ar90:20000+500*m});
  rows[3]=null;                                                     // April: no report
  const h=f ? f(2026, rows, {a:11, b:11}) : '', none=f ? f(2026, [null,null,null,null,null,null,null,null,null,null,null,null], null) : '';
  const one=f ? f(2026, rows.map(r=>r && {adj:r.adj}), null) : '';
  const tips=(h.match(/data-tip="/g)||[]).length;
  t('write-offs vs 90+: two lines in one chart, the months lined up - written off (each month, a positive amount) and 90+ past due (each month end)',
    /Written off/.test(h) && /90\+ days past due/.test(h) && (h.match(/class="wol"/g)||[]).length===1 && (h.match(/class="d9l"/g)||[]).length===1 && (h.match(/class="wodot/g)||[]).length===11 &&
    (h.match(/class="d9dot/g)||[]).length===11 && /\$11,000/.test(h) && !/−\$11,000|-\$11,000/.test(h));
  ctx.WIDE=()=>true; const big=f ? f(2026, rows, null) : ''; ctx.WIDE=()=>false;
  t('…on a wide screen it is drawn wider, not blown up (Cory 30/12)', /viewBox="0 0 1080 /.test(big) && /viewBox="0 0 720 /.test(h));
  t('…each line has its own scale starting at $0 (labelled), April with no report is a gap not a zero, December (still going) is lighter',
    (h.match(/>\$0\.0k</g)||[]).length===2 && /class="wol" d="M[^"]*M/.test(h) && /class="wodot[^"]*open/.test(h) && /class="d9dot[^"]*open/.test(h));
  t('…a tap / hover on a month shows both numbers; the picked month is highlighted; nothing yet says so; one missing line says so',
    tips===11 && /data-tip="[^"]*Written off[^"]*\$3,000[^"]*90\+ days past due[^"]*\$21,500/.test(h) && /opacity="0.08"/.test(h) &&
    /No write-offs or 90\+ numbers yet/.test(none) && /No 90\+ numbers yet/.test(one) && (one.match(/class="wol"/g)||[]).length===1);
  const Y=P.slice(P.indexOf('function yearHTML'), P.indexOf('function sheet('));
  t('…on the Summary as its own block right after Accounts receivable, following the year and the office picked (the patient / insurance switch doesn’t change it)',
    Y.indexOf('Write-offs vs 90+ days past due')>Y.indexOf("fold('m_ar'") && Y.indexOf('Write-offs vs 90+ days past due')<Y.indexOf('3. PRACTICE HEALTH') && /woChart\(y, rows, focus\)/.test(Y) &&
    /if\(has\('adj'\) \|\| has\('ar90'\)\)/.test(Y)); }
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
