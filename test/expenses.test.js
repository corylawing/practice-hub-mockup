/* CONFIRM EXPENSES (29/12/2026, mock-up) - the rules (v1/expenses.js) and the page's own source (v1/expenses.html). Made-up numbers. */
const fs=require('fs'), path=require('path'), rd=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const X=require('../v1/expenses.js');
let pass=0, fail=0; const t=(n, ok)=>{ if(ok){ pass++; console.log('  PASS  '+n); } else { fail++; console.log('  FAIL  '+n); } };
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const SET={cats:[{k:'rent',n:'Rent',see:true},{k:'sup',n:'Office supplies',see:true},{k:'ads',n:'Advertising',see:true},{k:'pay',n:'Payroll',see:false},{k:'new',n:'New one'}]};
const ONE=['North'], TWO=['River East','River West'];
const L=(id,v,a,c)=>({id,d:'2026-11-05',v,m:'',a,c,p:'Card'});

t('no answer = still to check', X.status(L(1,'A',5,'ads'), undefined, ONE)==='todo');
t('confirmed = right', X.status(L(1,'A',5,'ads'), {by:'x'}, ONE)==='right');
t('another category = changed', X.status(L(1,'A',5,'ads'), {cat:'sup'}, ONE)==='changed');
t('the same category picked again = right, not a change', X.status(L(1,'A',5,'ads'), {cat:'ads'}, ONE)==='right');
t('nobody recognizes it = unknown', X.status(L(1,'A',5,'ads'), {unk:true}, TWO)==='unknown');
t('two offices, one ledger: not done until the office is picked', X.status(L(1,'A',5,'ads'), {}, TWO)==='todo' && X.status(L(1,'A',5,'ads'), {place:TWO[0]}, TWO)==='right');
t('the CPA’s category stays unless the office changed it', X.finalCat(L(1,'A',5,'ads'), null)==='ads' && X.finalCat(L(1,'A',5,'ads'), {cat:'sup'})==='sup' && X.finalCat(L(1,'A',5,'ads'), {unk:true, cat:'sup'})==='ads');

t('a change needs a few words, a "right" doesn’t', !!X.check(L(1,'A',5,'ads'), {cat:'sup', note:' '}, ONE) && X.check(L(1,'A',5,'ads'), {cat:'sup', note:'paper'}, ONE)==='' && X.check(L(1,'A',5,'ads'), {}, ONE)==='');
t('a shared ledger needs a real office (or all)', !!X.check(L(1,'A',5,'ads'), {}, TWO) && !!X.check(L(1,'A',5,'ads'), {place:'Elsewhere'}, TWO) && X.check(L(1,'A',5,'ads'), {place:'all'}, TWO)==='');
t('"don’t recognize it" needs a word and no office', !!X.check(L(1,'A',5,'ads'), {unk:true}, TWO) && X.check(L(1,'A',5,'ads'), {unk:true, note:'never seen it'}, TWO)==='');

const prev=[L('p1','City Water',100,'rent'), L('p2','Shop',50,'ads'), L('p3','Odd Co',20,'ads'), L('p4','Open Co',20,'ads')], pa={p1:{}, p2:{cat:'sup',note:'x'}, p3:{unk:true}};
t('same company, category and about the same amount = usual', eq(X.usual(L(1,'city water ',109,'rent'), prev, pa, ONE), {}));
t('...not when the amount moved more than 10%', X.usual(L(1,'City Water',111,'rent'), prev, pa, ONE)===null);
t('...not when the CPA used the category the office had corrected', X.usual(L(1,'Shop',50,'ads'), prev, pa, ONE)===null && eq(X.usual(L(1,'Shop',50,'sup'), prev, pa, ONE), {}));
t('...not when nobody recognized or checked it last time, or a refund', X.usual(L(1,'Odd Co',20,'ads'), prev, pa, ONE)===null && X.usual(L(1,'Open Co',20,'ads'), prev, pa, ONE)===null && X.usual(L(1,'City Water',-100,'rent'), prev, pa, ONE)===null);
t('...and it brings last month’s office along', eq(X.usual(L(1,'City Water',100,'rent'), prev, {p1:{place:TWO[1]}}, TWO), {place:TWO[1]}));
t('suggests what this office picked for the company before', X.suggest(L(1,'shop',70,'ads'), [{lines:prev, ans:pa}])==='sup' && X.suggest(L(1,'shop',70,'sup'), [{lines:prev, ans:pa}])===null && X.suggest(L(1,'Odd Co',70,'ads'), [{lines:prev, ans:pa}])===null);

const lines=[L(1,'A',100.10,'rent'), L(2,'B',50.05,'ads'), L(3,'C',10.01,'ads'), L(4,'Wages',9000,'pay'), L(5,'D',7,'new'), L(6,'E',-3.5,'sup')];
const ans={1:{place:'all',at:'2',by:'Ann'}, 2:{cat:'sup',note:'paper',place:TWO[0],at:'3',by:'Bea'}, 3:{unk:true,note:'?',at:'1',by:'Ann'}};
const c=X.counts(lines, ans, TWO, SET);
t('counts: only what offices may see', c.all===4 && c.kept===2 && c.right===1 && c.changed===1 && c.unknown===1 && c.todo===1 && c.done===3 && c.amt===156.66 && c.last.by==='Bea');
t('a category nobody decided on is kept from offices', !X.seen(SET,'new') && !X.seen(SET,'pay') && !X.seen(SET,'not in the list') && X.seen(SET,'rent'));
const ch=X.changes(lines, ans, TWO, SET);
t('the CPA’s list = changed + not recognized, with the why', ch.length===2 && ch[0].from==='ads' && ch[0].to==='sup' && ch[0].note==='paper' && ch[1].unk===true && ch[1].to===null);
const b=X.byOffice(lines, ans, TWO, SET), r=k=>b.rows.find(x=>x.k===k);
t('by office: "both" is split evenly and adds back up', r('rent').per[TWO[0]]===50.05 && r('rent').per[TWO[1]]===50.05 && X.parts(L(1,'A',0.03,'ads'),{place:'all'},TWO)[TWO[0]]===2 && X.parts(L(1,'A',-0.03,'ads'),{place:'all'},TWO)[TWO[0]]===-2);
t('by office: a correction moves the money, and says what the CPA had', r('sup').per[TWO[0]]===50.05 && r('sup').total===46.55 && r('sup').was===-3.5 && r('ads').total===10.01 && r('ads').was===60.06);
t('by office: no office picked = its own column, never guessed', r('pay').none===9000 && r('sup').none===-3.5);
t('by office: the total never changes, whatever the offices move', b.total.total===b.total.was && b.total.total===9163.66 && Math.abs(b.total.per[TWO[0]]+b.total.per[TWO[1]]+b.total.none-b.total.total)<0.001);
t('an office with its own ledger gets everything', X.byOffice(lines, {}, ONE, SET).total.per.North===9163.66 && X.byOffice(lines, {}, ONE, SET).total.none===0);
t('Excel file: commas and quotes kept, nothing runs as a formula', X.csv([['a,b','say "x"','=1+1',-5]])==='\ufeff"a,b","say ""x""",\'=1+1,-5\r\n');
{ const set={cats:[{k:'a',n:'A',see:true},{k:'b',n:'B',see:true}]}, TW=['River East','River West'];
  const A=X.allOffices([{offices:['North'], lines:[{id:'1',v:'x',a:10.10,c:'a'},{id:'2',v:'y',a:5,c:'b'}], ans:{'2':{cat:'a',note:'n'}}}, {offices:TW, lines:[{id:'1',v:'x',a:3.01,c:'a'},{id:'2',v:'z',a:7,c:'b'}], ans:{'1':{place:'all'}}}], set);
  const a=A.rows.find(r=>r.k==='a'), b=A.rows.find(r=>r.k==='b');
  t('every office side by side, by its own name', eq(A.offices, ['North','River East','River West']) && a.per.North===15.10 && a.per['River East']===1.51 && a.per['River West']===1.50);
  t('...what has no office yet is shown, and it all adds up', b.none===7 && b.total===7 && A.total.total===25.11 && Math.round((A.total.per.North+A.total.per['River East']+A.total.per['River West']+A.total.none)*100)===2511); }

const V=rd('expenses.html'), U=rd('user.js');
t('sandbox only: the menu entry never shows on the live site', /\{k:'exp',[^}]*href:'expenses\.html',\s*show:\(\)=>env\(\)!=='live'\}/.test(U));
t('...and the page calls the shared menu, so the live guard shuts it', /PH\.nav\('exp'\)/.test(V));
t('it has its phone name, icon and colour like every other page', /TAB_SHORT=\{[\s\S]{0,400}exp:'Expenses'/.test(U) && /\n    exp:'<path/.test(U) && /exp:'#/.test(U));
t('no office is written into the page (Admin -> Locations)', ['Carlsbad','Clovis','Hobbs','Lubbock','San Angelo','Mansfield','Cruces'].every(o=>V.indexOf(o)<0) && /PH\.officeNames\(\)/.test(V));
t('kept in this browser only', !/PH_STORE|fetch\(|XMLHttpRequest/.test(V) && /const KEY='ph_exp_demo'/.test(V));
t('payroll, doctor pay and loans start hidden from offices', ['payroll','ptax','benefits','drpay','loan','draw'].every(k=>new RegExp("\\{k:'"+k+"',[^}]*see:false").test(V)));
t('no native month box, no dollar rules worked out in the page', !/type="month"/.test(V) && /X=window\.PH_EXP/.test(V) && /X\.byOffice\(/.test(V) && /X\.changes\(/.test(V));
t('by office, never by brand: the page shows office names, no shortened ones', !/shortNames|[\w)\]]\.brand\b/.test(V));
console.log('\n'+pass+' passed, '+fail+' failed'); if(fail) process.exit(1);
