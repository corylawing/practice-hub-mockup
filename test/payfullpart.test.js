/* FULL OR PART TIME (07/12/2026, Heather via Cory: "full time people become eligible for Holiday Bonus at 90 days and
   part time people become eligible at the one year mark"; Employee Handbook 5.4). Holiday pay starts 90 days after a
   full-time start, 1 year after a part-time one. The choice is kept on the person (emp: [{from, pt}]) and, like a rate
   change, starts with a pay period not entered yet - pay periods already entered keep what they were paid.
       node test/payfullpart.test.js
   Made-up people only. */
const fs=require('fs'), path=require('path');
const R=require(path.join(__dirname,'..','v1','payrules.js'));
const H=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fn=name=>{ const i=H.indexOf('function '+name+'('); if(i<0) return ''; let d=0, j=H.indexOf('{', i);
  for(let k=j;k<H.length;k++){ if(H[k]==='{') d++; else if(H[k]==='}'){ d--; if(!d) return H.slice(i, k+1); } } return ''; };

/* the rule */
t('full time: 90 days after the start (as before, and the default when nothing is saved)',
  R.eligibleOn('2026-08-31')==='2026-11-29' && R.eligibleOn('2026-08-31', false)==='2026-11-29' && R.ptOn({}, '2026-12-13')===false);
t('part time: the one-year mark (the same date a year on)', R.eligibleOn('2026-08-31', true)==='2027-08-31' && R.eligibleOn('2027-07-05', true)==='2028-07-05');
t('no start date: no holiday pay either way', R.eligibleOn('', true)==='' && !R.eligible('', '2026-12-25', true));
const e1=R.setEmp([], '2026-12-13', true);
t('a change starts with its pay period: full time before it, part time from it on',
  e1.length===1 && R.ptOn({emp:e1}, '2026-11-29')===false && R.ptOn({emp:e1}, '2026-12-13')===true && R.ptOn({emp:e1}, '2027-03-07')===true);
const e2=R.setEmp(e1, '2027-01-10', false);
t('and back to full time later: each pay period has the one in force', R.ptOn({emp:e2}, '2026-12-27')===true && R.ptOn({emp:e2}, '2027-01-10')===false);
t('changed twice in the same pay period: the last choice wins (one entry)', (()=>{ const e=R.setEmp(R.setEmp([], '2026-12-13', true), '2026-12-13', false); return e.length===1 && e[0].pt===false; })());
t('picking what is already in force changes nothing', JSON.stringify(R.setEmp(e1, '2026-12-27', true))===JSON.stringify(e1));
t('part time from their first day (a new hire): every pay period', R.ptOn({emp:[{from:'', pt:true}]}, '2001-01-01')===true);
t('only sound entries are kept', JSON.stringify(R.cleanEmp([null, 5, {from:'junk', pt:true}, {from:'2026-12-13', pt:1}, {pt:false}]))==='[{"from":"","pt":false},{"from":"2026-12-13","pt":true}]');

/* the sums: Christmas 2026 for someone who started 31 Aug 2026 */
const xmas=R.period(R.currentIndex('2026-12-27')), x={w1:40, w2:40};
t('the pay period with Christmas', xmas.hol && xmas.hol.d==='2026-12-25');
t('full time: $100 holiday pay (90 days were up on 29 Nov)', R.calc({start:'2026-08-31'}, x, xmas).hol===100);
t('part time: nothing until 31 Aug 2027', R.calc({start:'2026-08-31', emp:[{from:'', pt:true}]}, x, xmas).hol===0);
t('marked part time AFTER that pay period: Christmas stays paid', R.calc({start:'2026-08-31', emp:[{from:'2027-01-10', pt:true}]}, x, xmas).hol===100);
t('part time for over a year: paid', R.calc({start:'2025-02-10', emp:[{from:'', pt:true}]}, x, xmas).hol===100);
t('holiday hours people follow the same rule', R.calc({start:'2026-08-31', holHrs:true, emp:[{from:'', pt:true}]}, x, xmas).holH===0 && R.calc({start:'2026-08-31', holHrs:true}, x, xmas).holH===8);

/* the page */
t('the page asks the rule with the pay period in force - the sheet, the holiday box, the combined sheet, the download',
  /const eligibleOn=\(p,day\)=>p\.start \? PR\.eligibleOn\(p\.start, PR\.ptOn\(p, day\|\|openDay\(\)\)\) : '';/.test(H) &&
  /filter\(d=>eligible\(p,d,pr\.start\)\)\.length, hol=!p\.holHrs/.test(H) && /paidN=hds\.filter\(d=>eligible\(p,d,pr\.start\)\)\.length/.test(fn('holHTML')) &&
  /eligible\(p,d,pr\.start\)\) \? '<div class="small muted">on /.test(fn('combined')) && /eligible\(p,d,pr\.start\)\) \? '\[Holiday on /.test(fn('csv')));
t('a change made now starts with the first pay period not entered (like a rate change)', /const st=rateStarts\(\); return st\.length \? st\[0\] : NEXT;/.test(fn('openN')) &&
  /PR\.setEmp\(p\.emp, P\(n\)\.start, pt\)/.test(fn('empSet')));
t('Settings -> People: a Full or part time column, a choice for whoever manages payroll, words for read-only',
  /<th>Started<\/th><th>Full or part time<\/th><th>Holiday pay from<\/th>/.test(H) && /'<td>'\+empCell\(p\)\+'<\/td>'/.test(H) &&
  /if\(R\(\)\.ro\) return pt \? 'Part time' : 'Full time';/.test(fn('empCell')) && /data-emp="'\+p\.id\+'"/.test(fn('empCell')));
t('saved on the person in every office file they are in (live), kept in the mock-up too',
  /if\(LIVEPAY\) livePerson\(id, q=>\{ q\.emp=list; \}\);/.test(fn('empSet')) && /S\.emp\[id\]=list; save\(\);/.test(fn('empSet')) &&
  /if\(!LIVEPAY && S\.emp\) PEOPLE\.forEach\(p=>\{ if\(S\.emp\[p\.id\]\) p\.emp=S\.emp\[p\.id\]; \}\);/.test(H));
t('it says so: part or full time from which pay period, and that entered ones do not change',
  /Pay periods already entered don’t change\./.test(fn('empSet')));
t('Add a person asks too (a new hire: from their first day), saved with them', /id="nt"><option value="ft">Full time<\/option><option value="pt">Part time/.test(fn('addPersonDlg')) &&
  /const emp=\(el\('nt'\) && el\('nt'\)\.value==='pt'\) \? \[\{from:'', pt:true\}\] : null;/.test(H) && /emp \? \{emp\} : \{\}/.test(H) && /if\(emp\) p\.emp=emp;/.test(H));
t('the words say 90 days full time, 1 year part time (no "90-day review" left on screen)',
  !/90-day review/.test(H.replace(/\/\*[\s\S]*?\*\//g,'')) && /starts 90 days after a full-time start, 1 year after a part-time start/.test(H) && /Not yet · '\+\(pt\?'part time, '\+PR\.HOL_WAIT\.part:PR\.HOL_WAIT\.full\)/.test(fn('holHTML')));
t('the change is read when the dropdown changes', /if\(t\.dataset && t\.dataset\.emp\)\{ empSet\(t\.dataset\.emp, t\.value==='pt'\); return; \}/.test(H));

bad.forEach(n=>console.log('  FAIL  '+n));
console.log(ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
