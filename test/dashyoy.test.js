/* THE PRODUCTION DASHBOARD'S "VS LAST YEAR" (15/12/2026, Cory: "Are you sure the number is correct for the percentage growth?
   It needs to be correct" -> "Yes, fix it"). Last year's row is AFTER write-offs; this year's actual is before them. So this year
   counts after write-offs too - the workbook's own "YOY Adjusted % of Growth". Made-up numbers only. node test/dashyoy.test.js */
const fs=require('fs'), path=require('path'), vm=require('vm');
const V1=path.join(__dirname,'..','v1'), I=fs.readFileSync(path.join(V1,'index.html'),'utf8'), M=fs.readFileSync(path.join(V1,'monthly.html'),'utf8');
const ok=[], bad=[], t=(n,c)=>{ (c?ok:bad).push(n); };
const z=()=>Array(12).fill(0), row=o=>{ const x=z(); Object.keys(o).forEach(i=>x[i-1]=o[i]); return x; };
const src=I.slice(I.indexOf('  /* VS LAST YEAR'), I.indexOf('  /* end of VS LAST YEAR */'));
const mk=(o)=>{ const c=Object.assign({LIVE_YEAR:2026, year:2026, period:'ytd', NOWY:2026, NOWM:11, MO:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']}, o||{});
  c.calMonth=()=>c.NOWM; c.Date=class{ getFullYear(){ return c.NOWY; } getMonth(){ return c.NOWM; } };
  c.isMonth=()=>typeof c.period==='number'; c.isMonths=()=>Array.isArray(c.period); c.curIdx=()=>c.CUR===undefined ? 11 : c.CUR; c.pc=v=>Math.round(v*100)+'%';
  try{ vm.createContext(c); vm.runInContext(src+';this.yoyOf=yoyOf; this.lyPairs=lyPairs; this.yoyWord=yoyWord;', c); }catch(e){ c.err=e.message; c.yoyOf=()=>null; c.lyPairs=()=>[]; c.yoyWord=()=>'?'; } return c; };
const A={n:'A', act:row({10:100, 11:1000, 12:500}), adj:row({10:-10, 11:-100}), ly:row({10:100, 11:800, 12:2000}), goal:row({10:1,11:1,12:1})};
const B={n:'B', act:row({11:500}), adj:row({11:-50}), ly:row({6:900, 11:400}), goal:row({11:1})};
const r1=x=>x && Math.round(x.r*1000)/1000;
{ const c=mk({period:10});
  t('the block is there', src.length>200 && !c.err);
  t('a month: this year AFTER write-offs against last year ($900 vs $800, not $1,000)', r1(c.yoyOf(A))===1.125 && c.yoyOf(A).a===900 && c.yoyOf(A).b===800); }
{ const c=mk();
  t('year to date: finished months only - a half-worked December is never put against all of last December', r1(c.yoyOf(A))===1.1 && c.yoyOf(A).months.join()==='9,10');
  t('...a month an office has in only ONE of the years is left out of both (it joined later)', r1(c.yoyOf(B))===1.125 && c.yoyOf(B).months.join()==='10');
  t('...and the words say which months', c.yoyWord(A)===' · vs last year 110% (Oct–Nov)'); }
{ const c=mk({period:'mtd'});
  t('the month still going, on its own: as before, so far against last year’s month', r1(c.yoyOf(A))===0.25 && c.yoyWord(A)===' · vs last year 25%'); }
{ const c=mk({period:[9,10,11]}); t('months combined: the finished ones', r1(c.yoyOf(A))===1.1); }
{ const c=mk({period:10}), G={n:'All Offices', act:row({11:1500}), ly:row({11:1200}), pair:c.lyPairs(A).map((x,i)=>({a:x.a+c.lyPairs(B)[i].a, b:x.b+c.lyPairs(B)[i].b}))};
  t('all offices: added up office by office', r1(c.yoyOf(G))===Math.round(1350/1200*1000)/1000); }
{ const c=mk({LIVE_YEAR:2027, year:2027, NOWY:2027, NOWM:11, period:10}), N=Object.assign({}, A, {lyBook:row({11:450})});
  t('once last year has its own book, last year = that book after write-offs', r1(c.yoyOf(N))===2); }
{ const c=mk({year:2025}); t('a past year on screen, or nothing to compare: no comparison and no words (it said "0%")', c.yoyOf(A)===null && c.yoyWord(A)==='' && mk({period:10}).yoyOf({act:row({11:5}), ly:z()})===null); }
{ const c=mk({NOWY:2027, NOWM:0}); t('in January the December just finished counts', r1(c.yoyOf(A))===Math.round((90+900+500)/(100+800+2000)*1000)/1000); }
t('the gauge, the four numbers and the leaderboard all use it', /yoy:Y\?Y\.r:0/.test(I) && /l=Y\?Y\.b:0/.test(I) && /\+yoyWord\(o\)/.test(I) && !/'vs last year '\+pc\(t\.yoy\)/.test(I) && !/yoy:l\?a\/l:0/.test(I));
t('...all offices / combined offices carry the pairs', /G\.pair\[i\]\.a\+=p\[i\]\.a; G\.pair\[i\]\.b\+=p\[i\]\.b/.test(I));
t('the grey bar says it is after write-offs, and a month’s figures give the fair comparison', /Last year \('\+\(LIVE_YEAR-1\)\+'\), after write-offs/.test(I) && /after write-offs '\+full\(/.test(I));
t('last year’s own book is read only when Home-Brace keeps one', /ix\.years\[y\]\)\) return;/.test(I) && /const lyb=lastYearBook\(\);\n\s+await startsWait\(\); await lyb;/.test(I));
{ const body=I.slice(I.indexOf('  function chart(o){'), I.indexOf('  function leaderboard(list){'));
  t('the grey bars show the same last year as the comparison (in 2027: 2026 after write-offs), all offices too', body.length>500 && !/o\.ly\[i\]/.test(body) && (body.match(/lyOf\(o,i\)/g)||[]).length>=5 && /G\.ly\[i\]\+=lyOf\(o,i\)/.test(I));
  t('...and a past year on screen never borrows it', /ly:Z\(\), lyBook:null,/.test(I)); }
t('the Monthly Report and the Dashboard count it the same way (actual + write-offs, both years, months in both)', /const net=\(x,i\)=>\(\+x\.act\[i\]\|\|0\)\+\(\+\(x\.adj\|\|\[\]\)\[i\]\|\|0\);/.test(M));
/* THE MONTH STILL GOING IN THE MONTH CHARTS (31/12/2026, Cory: "It should be green tint but dotted ... to show its not a finished month"). */
{ const cut=I.slice(I.indexOf('  const going=(o,i)=>'), I.indexOf('  function startsChart(o){')), P=I.slice(I.indexOf('  const calMonth='), I.indexOf('  const sum=(arr,idx)'));
  const run=(o,now,y)=>{ const c={LIVE_YEAR:2026, year:y||2026, MOFULL:['January','February','March','April','May','June','July','August','September','October','November','December'], Date:class{ getMonth(){ return now; } }};
    vm.createContext(c); vm.runInContext(P+cut+';this.barCls=barCls; this.goingKey=goingKey;', c); return {cls:i=>c.barCls(o,i,o.act[i],o.goal[i]), key:()=>c.goingKey(o,[9,10,11],o.act,o.goal)}; };
  const O=(act,done)=>({act:row({10:90, 11:120, 12:act}), goal:row({10:100, 11:100, 12:100}), days:row({10:20, 11:20, 12:20}), done:row({10:20, 11:20, 12:done})});
  const hit=run(O(106,19),11), low=run(O(60,12),11), full=run(O(106,20),11), none=run(O(0,0),11);
  t('the month still going, goal reached: green tint and dotted, and the key says so', hit.cls(11)==='wip over' && /sw wip over"><\/i> December so far, goal reached</.test(hit.key()));
  t('...goal not reached yet: dotted but not green, never red', low.cls(11)==='wip togo' && /December so far, goal not reached yet</.test(low.key()) && none.cls(11)==='wip togo');
  t('...the last day counted: a plain green bar, nothing extra in the key', full.cls(11)==='over' && full.key()==='');
  t('finished months stay as they were', hit.cls(9)==='under' && hit.cls(10)==='over');
  t('a closed-out year has no month still going', run(Object.assign(O(106,19),{noGoals:true}),11,2025).cls(11)==='over');
  const body=I.slice(I.indexOf('  function startsChart(o){'), I.indexOf('  function axis(max,money$){'));
  t('both charts, computer and phone, use the one rule', (body.match(/barCls\(o,i,/g)||[]).length===4 && (body.match(/goingKey\(o,L,/g)||[]).length===2 && !/'mtd'/.test(body));
  t('...and it is drawn dotted everywhere', /\.bar\.ab\.wip\{border:2px dotted/.test(I) && /\.ty\.wip\{border:1\.5px dotted/.test(I) && /\.sw\.wip\{border:2px dotted\}/.test(I)); }
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed'); process.exit(bad.length?1:0);
