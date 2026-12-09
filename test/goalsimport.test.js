/* IMPORT GOALS FROM A SPREADSHEET (v1/goalsimport.js).

       node test/goalsimport.test.js

   09/12/2026. Cory: "make the excel upload on Home-Brace be a bit intelligent even if layout changes a bit" ...
   "if things don't match walk them through to match it" -> "build it". A goals sheet laid out its own way
   (shaped like the 2027 one leadership built: a block per office, a row per measure, the months across, the
   case fee on another tab, the same office spelled several ways) - MADE-UP names and numbers only. It goes
   into Plan the year office by office; production days are never taken from it. */
const B=require('../v1/prodbook.js');
const WB=require('../v1/workbook.js');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const near=(a,b)=>Math.abs((a||0)-(b||0))<0.006;
const {workbook}=require('./madeup-workbook.js')(B);

const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null, setItem:(k,v)=>{LS[k]=String(v);}, removeItem:k=>{delete LS[k];}};
const DB={}; const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
global.PH_STORE={ get:k=>Promise.resolve(clone(DB[k])??null), set:(k,v)=>{ DB[k]=clone(v); return Promise.resolve({}); },
  update:(k,f)=>{ const n=f(clone(DB[k])); if(n!==undefined) DB[k]=clone(n); return Promise.resolve({value:n}); } };
global.PH={isLive:()=>false, isAdmin:()=>true, me:()=>({displayName:'Sample Admin'}), name:p=>p&&p.displayName||''};
global.PH_WB=WB; global.PH_BOOK=B;
require('../v1/prodfx.js'); require('../v1/prodstore.js');
const P=global.PH_PROD;
const GI=require('../v1/goalsimport.js');

/* ---------- a little .xlsx writer: {tab: {A1: 'text' | 123 | {e:'#DIV/0!'} | {f:'B2*2'} }} ---------- */
function xlsx(sheets){
  const names=Object.keys(sheets), sst=[], si=v=>{ let i=sst.indexOf(v); if(i<0){ sst.push(v); i=sst.length-1; } return i; };
  const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const files={
    '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/></Types>',
    '_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+names.map((n,i)=>'<sheet name="'+x(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+names.map((n,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId90" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>'
  };
  names.forEach((n,i)=>{
    const cells=sheets[n], rows={};
    Object.keys(cells).forEach(a=>{ const r=+/\d+$/.exec(a)[0]; (rows[r]=rows[r]||[]).push(a); });
    const xml=Object.keys(rows).map(Number).sort((a,b)=>a-b).map(r=>'<row r="'+r+'">'+rows[r].sort((a,b)=>B.colNum(/^[A-Z]+/.exec(a)[0])-B.colNum(/^[A-Z]+/.exec(b)[0])).map(a=>{
      const c=cells[a];
      if(typeof c==='string') return '<c r="'+a+'" t="s"><v>'+si(c)+'</v></c>';
      if(typeof c==='number') return '<c r="'+a+'"><v>'+c+'</v></c>';
      if(c.e) return '<c r="'+a+'" t="e"><v>'+c.e+'</v></c>';
      return '<c r="'+a+'"><f>'+x(c.f)+'</f></c>';          // a formula Excel never saved a value for
    }).join('')+'</row>').join('');
    files['xl/worksheets/sheet'+(i+1)+'.xml']='<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+xml+'</sheetData></worksheet>';
  });
  files['xl/sharedStrings.xml']='<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+sst.map(v=>'<si><t>'+x(v)+'</t></si>').join('')+'</sst>';
  return B.writeZip(files);
}
const COLS='CDEFGHIJKLMN'.split(''), MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const across=(row,fn)=>{ const o={}; COLS.forEach((c,i)=>{ const v=fn(i,c); if(v!==undefined) o[c+row]=v; }); return o; };
const CG=i=>110000+i*1000+0.25, LG=i=>70000+i*500;       // made-up goals: Carlsbad (with cents), the "Legacy" office
/* The goals sheet, for year Y: a plan tab with a block per office, an assumptions tab with the case fee and a
   production-days table, a summary tab. "Legacy Office" is Lubbock, spelled three ways. */
function goalsFile(Y, opts){
  opts=opts||{};
  const block=(r, name, goal, stretch, days)=>Object.assign({['A'+r]:name, ['B'+r]:(Y-1)+' normalized baseline'}, across(r,i=>goal(i)*0.95),
    {['B'+(r+1)]:'Monthly adjustment'}, across(r+1,()=>0),
    {['B'+(r+2)]:Y+' committed goal'}, across(r+2,i=>opts.err&&name!=='Carlsbad'&&i===2?{e:'#DIV/0!'}:goal(i)),
    {['B'+(r+3)]:Y+' stretch goal'}, across(r+3,(i,c)=>stretch(i,c,r+2)),
    {['B'+(r+4)]:Y+' production days'}, across(r+4,i=>days(i)),
    {['B'+(r+5)]:'Committed production/day'}, across(r+5,i=>days(i)?goal(i)/days(i):{e:'#DIV/0!'}));
  return xlsx({
    'Summary':{A2:Y+' production goals - made up', A6:'Location', B6:(Y-1)+' baseline', C6:Y+' committed goal', D6:Y+' stretch',
               A7:'Carlsbad', B7:1, C7:2, D7:3, A8:'Legacy Office', B8:1, C8:2, D8:3, A10:'All locations', B10:2, C10:4, D10:6},
    'Monthly Plan':Object.assign({A2:Y+' monthly production plan', A5:'Location', B5:'Metric'}, across(5,i=>MON[i]), {O5:'Total'},
      block(6, 'Carlsbad', CG, i=>Math.round(CG(i)*1.1), i=>i===2?0:9),
      block(14, 'Legacy Office FOLC', LG, (i,c,gr)=>({f:c+gr+'*1.2'}), ()=>8),
      {A22:'Carlsbad + Legacy Combined', B22:Y+' committed goal'}, across(22,i=>CG(i)+LG(i))),
    'Assumptions':Object.assign({A2:Y+' assumptions', A6:'Location', B6:(Y-1)+' Assumed Case Fees', C6:Y+' Assumed Case Fee', D6:'Committed growth',
               A7:'Carlsbad', B7:5000, C7:5300, D7:0.05, A8:'Legacy Office FLCO', B8:5100, C8:5150, D8:0.04,
               A17:Y+' production days'}, {B17:'Jan',C17:'Feb',D17:'Mar',E17:'Apr',F17:'May',G17:'Jun',H17:'Jul',I17:'Aug',J17:'Sep',K17:'Oct',L17:'Nov',M17:'Dec'},
               {A18:'Carlsbad', B18:9, A19:'Legacy - FOLC', B19:8})
  });
}

(async()=>{
  /* 0. the words */
  t('the same letters in another order are the same word (FOLC / FLCO), one letter off too', GI.sameWord('folc','flco') && GI.sameWord('carlsbad','carlsbd') && !GI.sameWord('lco','flco') && !GI.sameWord('ffo','folc'));
  const HB8=['Carlsbad','Clovis','Hobbs','Lubbock','San Angelo','Cruces FFO','Cruces LCO','Mansfield'];
  const m8=GI.matchOffices(['Carlsbad','Cruces - LCO','Cruces - Legacy FOLC','Cruces - Combined','All locations','San Angelo Office'], HB8, WB.TABS, {});
  t('offices: the same name, the same with a dash, totals skipped, a longer name a close match', m8[0].how==='same' && m8[1].to==='Cruces LCO' && m8[1].how==='same' &&
    m8[3].how==='total' && m8[3].to==='' && m8[4].how==='total' && m8[5].how==='close' && m8[5].to==='San Angelo');
  t('a name it can\'t place is asked, with the office left that shares a word as its best guess', m8[2].how==='ask' && m8[2].to===null && m8[2].guess==='Cruces FFO');
  const A8={'carlsbad':'Carlsbad','cruces lco':'Cruces LCO','cruces legacy folc':'Cruces FFO','cruces combined':''};
  t('once answered, other spellings in other tabs find it: "Legacy FLCO", "FOLC", "Legacy"', ['Cruces - Legacy FLCO','Cruces - FOLC','Cruces - Legacy'].every(l=>GI.resolve(l, A8, HB8, WB.TABS)==='Cruces FFO'));
  t('...and nothing else: "Cruces - LCO" stays LCO, "All locations" is skipped', GI.resolve('Cruces - LCO', A8, HB8, WB.TABS)==='Cruces LCO' && GI.resolve('All locations', A8, HB8, WB.TABS)==='');
  t('remembered from last year\'s file', GI.matchOffices(['Cruces - Legacy FOLC'], HB8, WB.TABS, {'cruces legacy folc':'Cruces FFO'})[0].how==='remembered');
  const sp=GI.split(100000.25);
  t('a Medicaid office: no Medicaid goal (Heather) - all of it in the TC goal, Medicaid $0', near(sp.tc, 100000.25) && sp.md===0);

  /* 1. Reading a sheet laid out its own way */
  await P.copyFromBytes(workbook(2026,{typedGoal:true}), {how:'upload', name:'2026.xlsx'});
  const offices=(await P.planModel(2026,'Carlsbad')).offices;
  const book=await B.open(goalsFile(2026)), S=GI.scan(book, offices), C=GI.choices(S);
  const goalRows=S.series.filter(s=>s.label==='2026 committed goal');
  t('it finds the plan tab: a block per office, the months across', goalRows.length===3 && goalRows[0].office==='Carlsbad' && near(goalRows[0].values[11], CG(11)) && goalRows[1].office==='Legacy Office FOLC');
  t('a formula Excel never saved a value for is worked out', near(S.series.filter(s=>s.label==='2026 stretch goal')[1].values[0], LG(0)*1.2));
  t('a table named by its title ("2026 production days", Assumptions)', S.series.some(s=>s.tab==='Assumptions' && s.label==='2026 production days' && s.office==='Legacy - FOLC' && s.values[0]===8));
  t('one-number-per-office tables: the case fee', S.singles.some(s=>s.tab==='Assumptions' && s.label==='2026 Assumed Case Fee' && s.office==='Legacy Office FLCO' && s.value===5150));
  t('errors in the file are kept as errors, not numbers', S.series.filter(s=>s.label==='Committed production/day')[0].values[2]==='#DIV/0!');
  t('the year: the latest year in a goal row', GI.fileYear(S)===2026);
  const g=k=>{ const x=GI.guess(C,2026,k,null); return x&&x.c; };
  t('the guesses: committed goal, stretch goal, this year\'s case fee, production days', g('goal').label==='2026 committed goal' && g('goal').tab==='Monthly Plan' &&
    g('stretch').label==='2026 stretch goal' && g('fee').label==='2026 Assumed Case Fee' && g('days').label==='2026 production days' && g('days').tab==='Monthly Plan');
  t('...never last year\'s, the baseline, the adjustment or a per-day row', GI.rowScore('2025 committed goal',2026,'goal')<=0 && GI.rowScore('Monthly goal adjustment',2026,'goal')<0 &&
    GI.rowScore('Committed production/day',2026,'goal')<0 && GI.rowScore('2026 normalized baseline',2026,'goal')<0 && GI.rowScore('2025 Assumed Case Fees',2026,'fee')<GI.rowScore('2026 Assumed Case Fee',2026,'fee'));
  const labels=[...new Set(g('goal').items.map(s=>s.office))];
  const M=GI.matchOffices(labels, offices, WB.TABS, {});
  t('the office names in the goal rows: Carlsbad matches, the combined row is skipped, "Legacy Office FOLC" is asked', M[0].to==='Carlsbad' && M[1].how==='ask' && M[2].how==='total');
  const A={}; M.forEach(m=>{ if(m.to!=null) A[GI.norm(m.label)]=m.to; }); A[GI.norm('Legacy Office FOLC')]='Lubbock';
  t('the case fee found under another spelling (FLCO) once the office is answered', GI.valueFor(g('fee'),'Lubbock',A,offices,WB.TABS)===5150 && GI.valueFor(g('fee'),'Carlsbad',A,offices,WB.TABS)===5300);

  /* 2. Into Plan the year */
  const file=o=>({goal:GI.valueFor(g('goal'),o,A,offices,WB.TABS), stretch:GI.valueFor(g('stretch'),o,A,offices,WB.TABS), fee:GI.valueFor(g('fee'),o,A,offices,WB.TABS)});
  const mC=await P.planModel(2026,'Carlsbad'), planC=GI.planFor(mC, file('Carlsbad'));
  t('Carlsbad (Medicaid): TC + Medicaid = the file\'s goal to the cent, every month', planC.tc.every((x,i)=>x && near(x.amount+planC.md[i].amount, CG(i))));
  t('...all of it in the TC goal, the Medicaid goal $0', planC.tc.every((x,i)=>near(x.amount, CG(i))) && planC.md.every(x=>x && x.amount===0));
  t('production days are never in it', planC.days===undefined && planC.fee===5300);
  const pv=await P.planSave(2026,'Carlsbad',planC,{preview:true});
  t('the preview: the goal and stretch are the file\'s', pv.months.every((x,i)=>near(x.goal, CG(i)) && near(x.stretch, Math.round(CG(i)*1.1))) && !pv.blocked);
  t('...TC goal = the goal, Medicaid goal = $0', pv.months.every((x,i)=>near(x.tc, CG(i)) && x.md===0));
  const days0=JSON.stringify(DB['ph_prod_data_2026'].data['Carlsbad (FFO)']).match(/"[B-M]21":\d+/g);
  const sv=await P.planSave(2026,'Carlsbad',planC,{file:'2026 goals (made up).xlsx'});
  const lg=(await P.log(2026))[0];
  t('saved as a plan, and History says which spreadsheet', sv.saved && lg.from.how==='plan' && lg.from.office==='Carlsbad' && lg.from.file==='2026 goals (made up).xlsx');
  const dd=(await P.dashboardData(2026)).offices.Carlsbad;
  t('the dashboard\'s goal is the file\'s', dd.goal.every((v,i)=>near(v, CG(i))));
  t('Carlsbad\'s production days are untouched (the file\'s March says 0)', JSON.stringify(DB['ph_prod_data_2026'].data['Carlsbad (FFO)']).match(/"[B-M]21":\d+/g).join()===days0.join());
  t('the file\'s goal is typed over her formula, which stays underneath', (await P.formulaModel(2026,'Carlsbad (FFO)')).rows.find(r=>r.row===12).boxes[3].kind==='formula');
  const again=GI.planFor(await P.planModel(2026,'Carlsbad'), file('Carlsbad'));
  t('importing the same file again changes nothing', (await P.planSave(2026,'Carlsbad',again,{preview:true})).changes.length===0);
  await P.formulaUndo(2026, sv.at);
  t('Undo puts Carlsbad back', near((await P.dashboardData(2026)).offices.Carlsbad.goal[3], mC.rows.total.months[3].value));
  t('...and Plan the year no longer shows it as planned (✓)', !(await P.planModel(2026,'Carlsbad')).planned.Carlsbad);

  /* 3. A TC-only office, and a month the file has no number for */
  const book2=await B.open(goalsFile(2026,{err:true})), C2=GI.choices(GI.scan(book2, offices)), g2=k=>GI.guess(C2,2026,k,null).c;
  const mL=await P.planModel(2026,'Lubbock'), fL={goal:GI.valueFor(g2('goal'),'Lubbock',A,offices,WB.TABS), stretch:GI.valueFor(g2('stretch'),'Lubbock',A,offices,WB.TABS), fee:5150};
  const planL=GI.planFor(mL, fL);
  t('Lubbock (no Medicaid): the TC goal is the file\'s; March (#DIV/0! in the file) is left as it is', !planL.md && planL.tc[2]===null && near(planL.tc[0].amount, LG(0)) && near(planL.tc[11].amount, LG(11)));
  const pvL=await P.planSave(2026,'Lubbock',planL,{preview:true});
  t('...March keeps Home-Brace\'s goal', near(pvL.months[2].goal, mL.rows.tc.months[2].value) && near(pvL.months[5].stretch, LG(5)*1.2));

  /* 4. Next year's file, remembered */
  const mem={offices:{'legacy office folc':'Lubbock'}, rows:{goal:{tab:'Monthly Plan', label:GI.yearless('2026 committed goal',2026)}}};
  t('row names are remembered without their year', mem.rows.goal.label==='yyyy committed goal');
  const C27=GI.choices(GI.scan(await B.open(goalsFile(2027)), offices)), gm=GI.guess(C27,2027,'goal',mem);
  t('next year: "2027 committed goal" is the row, as last time; "Legacy Office FOLC" is Lubbock', gm.remembered && gm.c.label==='2027 committed goal' &&
    GI.matchOffices(['Legacy Office FOLC'], offices, WB.TABS, mem.offices)[0].to==='Lubbock');
  const memB={rows:{goal:{tab:'Monthly Plan', label:'yyyy stretch goal'}}}, gb=GI.guess(C27,2027,'goal',memB);
  t('a row remembered wins over the words', gb.remembered && gb.c.label==='2027 stretch goal' && GI.guess(C27,2027,'goal',{rows:{goal:{tab:'Elsewhere', label:'yyyy stretch goal'}}}).c.label==='2027 committed goal');

  console.log(ok.map(n=>'  PASS  '+n).join('\n'));
  if(bad.length) console.log(bad.map(n=>'  FAIL  '+n).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})().catch(e=>{ console.error('CRASH', e); process.exit(1); });
