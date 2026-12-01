/* HOME -> YOUR DAY (26/11/2026): who sees what, the Schedule's day, consult counts, payroll and the month's pace
   (v1/yourday.js _pure). Made-up people and numbers only. Run: node test/yourday.test.js */
const fs=require('fs'), path=require('path'), vm=require('vm');
let pass=0, fail=0;
const t=(name, ok)=>{ if(ok) pass++; else { fail++; console.log('  FAIL  '+name); } };
const ctx={console}; ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','v1','yourday.js'),'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','v1','tc.js'),'utf8'), ctx);
const Y=ctx.PH_DAY._pure, TC=ctx.TC, TODAY='2026-11-26';

/* who is who */
t('a doctor by team', Y.roleOf({teams:['Doctors']})==='doctor');
t('a doctor by name, even an admin', Y.roleOf({name:'Dr. Clara Coleman', admin:true})==='doctor');
t('leadership: admins and anyone seeing every office', Y.roleOf({admin:true, teams:['Admin']})==='lead' && Y.roleOf({all:true, teams:['Leadership']})==='lead');
t('office manager by team or role', Y.roleOf({teams:['Office Managers']})==='om' && Y.roleOf({role:'OM/Clinic Lead'})==='om');
t('TC by team', Y.roleOf({teams:['TCs']})==='tc');
t('everyone else is staff', Y.roleOf({teams:['Staff'], role:'Clinical Asst'})==='staff');

/* the Schedule's day */
const docs=[{n:'Dr. Clara Coleman'},{n:'Dr. Jay Bramwell'},{n:'Dr. Old', left:'2026-01-01'}];
const sched={'2026-11-26':{Hobbs:{ps:[0], s:480, e:1020}, Clovis:{closed:true}, Lubbock:{ydot:true}, Carlsbad:{ps:[1], s:480, e:780, event:'Team lunch'}},
             '2026-11-27':{Carlsbad:{ps:[0]}}};
const offs=['Carlsbad','Clovis','Hobbs','Lubbock','Mansfield'];
t('an office open with its doctor and hours', (d=>d.open && d.docs[0]==='Dr. Clara Coleman' && d.s===480)(Y.officeDay(sched, docs, 'Hobbs', TODAY)));
t('a closed office', (d=>!d.open && d.closed)(Y.officeDay(sched, docs, 'Clovis', TODAY)));
t('a Yellow Dot day is open with no doctor', (d=>d.open && d.ydot && !d.docs.length)(Y.officeDay(sched, docs, 'Lubbock', TODAY)));
t('nothing on the Schedule = null (never shown as closed)', Y.officeDay(sched, docs, 'Mansfield', TODAY)===null);
t('where a doctor is today (Dr. on the list, not in the name)', JSON.stringify(Y.doctorAt(sched, docs, offs, 'Clara Coleman', TODAY).map(x=>x.office))==='["Hobbs"]');
t('...and tomorrow', Y.doctorAt(sched, docs, offs, 'Dr. Clara Coleman', '2026-11-27')[0].office==='Carlsbad');
t('a doctor not on the Schedule today: nowhere', Y.doctorAt(sched, docs, offs, 'Dr. Jay Bramwell', '2026-11-27').length===0);
t('the doctor list with last names only ("Dr. Coleman") still finds Dr. Clara Coleman', (()=>{ const d2=[{n:'Dr. Coleman'},{n:'Dr. Bramwell'}], s2={'2026-11-26':{Hobbs:{ps:[0]}}}; return Y.doctorAt(s2, d2, offs, 'Dr. Clara Coleman', TODAY)[0].office==='Hobbs'; })());
t('a doctor who has left the list is never matched', Y.doctorAt({'2026-11-26':{Hobbs:{ps:[2]}}}, docs, offs, 'Old', TODAY).length===0);
t('someone not on the doctor list: nowhere', Y.doctorAt(sched, docs, offs, 'Pat Nobody', TODAY).length===0);

/* consults: today's at the office, and the calls due */
const cons=[{office:'Hobbs', date:TODAY, outcome:''},{office:'Hobbs', date:TODAY, outcome:'', deleted:true},{office:'Hobbs', date:'2026-11-20', outcome:'Pending', nextFU:'2026-11-25'},
            {office:'Clovis', date:TODAY},{office:'Hobbs', date:'2026-11-21', outcome:'Started', fuStatus:'Closed - started'}];
const C=Y.consultCounts(cons, ['Hobbs'], TODAY, TC);
t('consults today at the office (deleted ones and other offices left out)', C.today===1);
t('calls due: a pending follow-up past its date', C.calls>=1);
t('every office (leadership): all of today\'s', Y.consultCounts(cons, null, TODAY, TC).today===2);

/* the month against goal */
const prod={Hobbs:{act:[...Array(10).fill(0), 81000, 0], goal:[...Array(10).fill(0), 100000, 0], days:[...Array(10).fill(0), 20, 0], done:[...Array(10).fill(0), 16, 0]},
            Clovis:{act:[...Array(10).fill(0), 50000, 0], goal:[...Array(10).fill(0), 50000, 0], days:[...Array(10).fill(0), 10, 0], done:[...Array(10).fill(0), 10, 0]}};
const P1=Y.monthPace(prod, ['Hobbs'], 10);
t('% of the month\'s goal', Math.abs(P1.pct-0.81)<1e-9);
t('pace: the goal for the days worked (16 of 20) = 80,000 -> 1,000 ahead', Math.abs(P1.vpace-1000)<1e-9);
t('several offices summed', Math.abs(Y.monthPace(prod, ['Hobbs','Clovis'], 10).pct-131000/150000)<1e-9);
t('no goal: nothing shown', Y.monthPace(prod, ['Hobbs'], 2)===null && Y.monthPace(prod, ['Nowhere'], 10)===null);
/* the 1st of the month: no days worked yet = not behind (01/12/2026: the card said "$1.03M behind pace" on 1 December) */
{ const first={Hobbs:{act:[0], goal:[1030000], days:[21], done:[0]}}, P0=Y.monthPace(first, ['Hobbs'], 0);
  t('no days worked yet: nothing behind, "Month just started"', P0.vpace===0 && P0.started===false &&
    Y.boxes({today:TODAY, role:'lead', show:['prod'], prod:Object.assign({month:'December'}, P0)})[0].pill.t==='Month just started');
  const nodays={Hobbs:{act:[5000], goal:[100000], days:[0], done:[0]}};
  t('working days not known: no pace pill at all (never a made-up "behind")', Y.monthPace(nodays, ['Hobbs'], 0).vpace===null &&
    !Y.boxes({today:TODAY, role:'lead', show:['prod'], prod:Object.assign({month:'December'}, Y.monthPace(nodays, ['Hobbs'], 0))})[0].pill); }

/* payroll */
const R={FIRST:'', OFFICES:[{k:'hobbs', n:'Hobbs'},{k:'clovis', n:'Clovis'},{k:'xpartners', n:'Partners', self:true}],
  currentIndex:()=>25, period:()=>({key:'2026-25', n:25, due:'2026-12-01'})};
const st={p:{'2026-25':{sent:{hobbs:'2026-11-26T15:00:00Z'}}}};
const mine=Y.payBox(R, st, TODAY, ['clovis'], 'send');
t('a sender: their own sheet, not sent yet, due Tuesday', mine.kind==='mine' && !mine.sent && mine.office==='Clovis' && mine.dueDay==='Tuesday' && !mine.late);
t('a sender whose sheet is in: sent', Y.payBox(R, st, TODAY, ['hobbs'], 'send').sent===true);
const all=Y.payBox(R, st, TODAY, null, 'manage');
t('whoever runs payroll: sheets in of the offices that send one (not the one she fills in herself)', all.sent===1 && all.total===2 && all.waiting.join()==='Clovis');
t('late once the due day has passed', Y.payBox(R, st, '2026-12-02', ['clovis'], 'send').late===true);
t('no payroll role: no box', Y.payBox(R, st, TODAY, null, '')===null);
/* the real list, as Payroll writes it: by office NAME (01/12/2026 - the card said "0 of 8 sent" when 4 were in) */
{ const live={p:{'2026-25':{sent:{'Hobbs':'2026-11-30T15:00:00Z', 'Partners':'2026-11-30T16:00:00Z'}}}};
  const a=Y.payBox(R, live, TODAY, null, 'manage');
  t('Payroll’s own list (by office name): Hobbs counts as sent; the office she fills in herself never counts', a.sent===1 && a.total===2 && a.waiting.join()==='Clovis');
  t('a sender (the sender list holds office names): Hobbs sent, Clovis not, with the office named',
    (m=>m.sent===true && m.office==='Hobbs')(Y.payBox(R, live, TODAY, ['Hobbs'], 'send')) && (m=>m.sent===false && m.office==='Clovis')(Y.payBox(R, live, TODAY, ['Clovis'], 'send'))); }
t('the status list didn\'t read: no box (never a false "0 sent")', Y.payBox(R, null, TODAY, null, 'manage')===null);

/* the boxes */
const B=Y.boxes({today:TODAY, role:'doctor', office:'', where:[{office:'Hobbs', s:480, e:1020}], tomorrow:{label:'Tomorrow', offices:['Carlsbad']}, consults:{today:6, calls:null}, consultsAt:'Hobbs', prod:{office:'Hobbs', month:'November', pct:0.81, vpace:-8400}});
t('doctor: where, consults, the month - in that order', B.map(b=>b.k).join()==='where,consults,prod');
t('doctor: where says today and tomorrow', B[0].big==='Hobbs' && /Tomorrow: Carlsbad/.test(B[0].sub));
t('behind pace says by how much', B[2].pill.t==='$8,400 behind pace' && B[2].pill.tone==='warn');
t('every box opens the page behind it', B.every(b=>/\.html$/.test(b.href)));
t('a box only when its numbers are there (nothing read = no box, never a false zero)', Y.boxes({today:TODAY, role:'om', office:'Hobbs'}).length===0);
/* Heather 30/11: "which offices have a doctor, not which offices are open" */
const DT=Y.doctorsToday(sched, docs, offs, TODAY);
t('which offices have a doctor today: Hobbs and Carlsbad (a closed office, a Yellow Dot day and nothing on the Schedule have none)',
  JSON.stringify(DT.with.map(x=>x.o).sort())==='["Carlsbad","Hobbs"]' && DT.without.indexOf('Clovis')>=0 && DT.without.indexOf('Lubbock')>=0 && DT.total===offs.length && DT.with.length+DT.without.length===offs.length);
const L=Y.boxes({today:TODAY, role:'lead', docsToday:{total:8, with:[{o:'Hobbs', docs:['Dr. Coleman']},{o:'Carlsbad', docs:['Dr. Reyes','Dr. Lin']}], without:['Clovis']}, pay:all});
t('leadership: which offices have a doctor (not how many are open) and WHICH doctor, one chip per office; and payroll',
  L[0].label==='Doctors today' && L[0].big==='2 of 8 offices' && L[0].wide && JSON.stringify(L[0].list)==='[{"t":"Hobbs","s":"Dr. Coleman"},{"t":"Carlsbad","s":"Dr. Reyes + Dr. Lin"}]' &&
  L[0].foot==='No doctor: Clovis' && !/open/.test(L[0].big+L[0].sub) && L[1].big==='1 of 2 sent');
t('…drawn as a strip: the count on the left, a chip per office with its doctor, then who has none',
  (h=>/class="yd-b dark wide"/.test(h) && /<span class="yd-wl"><span class="k">🩺 Doctors today<\/span><span class="v">2 of 8 offices<\/span><\/span>/.test(h) &&
    /<span class="yd-chip"><b>Hobbs<\/b>Dr\. Coleman<\/span><span class="yd-chip"><b>Carlsbad<\/b>Dr\. Reyes \+ Dr\. Lin<\/span><span class="yd-foot">No doctor: Clovis<\/span>/.test(h))(Y.boxHTML(L[0])));
t('…every office, or none', Y.boxes({today:TODAY, role:'lead', docsToday:{total:2, with:[{o:'A', docs:['Dr. X']},{o:'B', docs:['Dr. Y']}], without:[]}})[0].big==='All 2 offices' &&
  Y.boxes({today:TODAY, role:'lead', docsToday:{total:8, with:[], without:[]}})[0].big==='No doctors');
const S=Y.boxes({today:TODAY, role:'staff', office:'Hobbs', day:{open:true, docs:['Dr. Coleman'], s:480, e:1020}, week:[{day:'Monday', open:true},{day:'Tuesday', open:false}]});
t('staff: their office today and the week', S.map(b=>b.k).join()==='where,week' && S[0].big==='Open' && S[1].big==='1 day open');
const src=fs.readFileSync(path.join(__dirname,'..','v1','yourday.js'),'utf8');
t('the sandbox shows made-up numbers, never the practice\'s', /if\(!live\(\)\)\{ paint\(sample\(/.test(src));
t('only counts are kept on the device (consults, the month)', /kept\('c_'/.test(src) && !/sessionStorage\.setItem\([^)]*consultsFrom/.test(src));
const home=fs.readFileSync(path.join(__dirname,'..','v1','home.html'),'utf8');
t('Home: the card is there and the app tiles are gone (Cory: they repeat the menu)', /id="yourday"/.test(home) && !/id="tiles"/.test(home));

/* PER TEAM (30/11/2026, Heather: "doctors see a certain line up of things and Leadership sees something else") */
{ const D=ctx.PH_DAY, keys=D.CATALOG.map(c=>c.k).join();
  t('the boxes Admin picks from, in one fixed order', keys==='where,consults,pay,prod,monthly,week');
  t('a team not set yet gets a line-up by its name', D.suggested('Doctors').join()==='where,consults,prod,week' && D.suggested('Leadership Team').join()==='where,consults,pay,prod,monthly' &&
    D.suggested('Office Managers').join()==='where,consults,pay,prod,monthly' && D.suggested('TCs').join()==='where,consults,pay' && D.suggested('Marketing Team').join()==='where,week');
  const cfg={v:1, teams:{'Doctors':['prod','where'], 'Leadership Team':['monthly']}};
  t('a team Admin set sees exactly its ticks, in the fixed order (names match without case)', Y.lineup(['doctors'], cfg, 'doctor').join()==='where,prod');
  t('someone in two teams sees both teams\u2019 boxes', Y.lineup(['Leadership Team','Office Managers'], cfg, 'lead').join()==='where,consults,pay,prod,monthly');
  t('a team ticked to nothing sees no card', Y.lineup(['Staff'], {teams:{Staff:[]}}, 'staff').length===0);
  t('no teams at all: the role\u2019s line-up', Y.lineup([], cfg, 'tc').join()==='where,consults,pay');
  t('a saved setting is cleaned: unknown boxes and junk dropped', JSON.stringify(Y.cleanCfg({teams:{'TCs':['consults','hack','where'], '':['where'], X:'no'}}))==='{"v":1,"teams":{"TCs":["where","consults"]}}');
  const full={today:TODAY, role:'om', office:'Carlsbad', day:{open:true, closed:false, ydot:false, docs:[], s:480, e:1020, event:''}, consults:{today:4, calls:3}, consultsAt:'Carlsbad',
    prod:{office:'Carlsbad', month:'November', pct:0.8, vpace:-100}, week:[{day:'Monday', open:true}], monthly:{kind:'mine', month:'October', office:'Carlsbad', s:'sent', dueDay:'Wed, Nov 5'}};
  t('the card shows only the line-up\u2019s boxes', Y.boxes(Object.assign({show:['prod','monthly']}, full)).map(b=>b.k).join()==='prod,monthly');
  t('...and a box without its numbers stays away (never a made-up zero)', Y.boxes(Object.assign({show:['pay','prod']}, full)).map(b=>b.k).join()==='prod');
  t('a doctor\u2019s week = where they work each day', (b=>b && b.big==='2 days' && /Mon Carlsbad/.test(b.sub))(Y.boxes({today:TODAY, role:'doctor', show:['week'], week:[{day:'Monday', offices:['Carlsbad']}, {day:'Tuesday', offices:[]}, {day:'Wednesday', offices:['Hobbs']}]})[0]));
  /* the Monthly Report box (monthly.js rules) */
  const fsx=require('fs'); const c2={console}; c2.globalThis=c2; vm.createContext(c2); vm.runInContext(fsx.readFileSync(path.join(__dirname,'..','v1','monthly.js'),'utf8'), c2); const M=c2.PH_MONTHLY;
  const rec={o:{Carlsbad:{'10':{v:{gp:1}, sent:{at:'2026-11-03', by:'x'}}}, Hobbs:{'10':{v:{gp:1}}}, Mansfield:{'07':{v:{gp:1}, sent:{at:'x', by:'x'}}, '10':{v:{gp:1}, final:{at:'x', by:'x'}}}, Lubbock:{}}};
  const all=Y.monthlyBox(M, rec, M.cleanSettings(null), ['Carlsbad','Hobbs','Mansfield','Lubbock'], true, '2026-11-30');
  t('leadership: last month\u2019s reports in, and who is still to send', all.kind==='all' && all.month==='October' && all.sent===2 && all.total===4 && all.waiting.join()==='Hobbs,Lubbock' && all.late===true);
  const mine=Y.monthlyBox(M, rec, M.cleanSettings(null), ['Hobbs'], false, '2026-11-30');
  t('an office manager: their own report (late once the due day is gone)', mine.kind==='mine' && mine.office==='Hobbs' && mine.s==='late');
  t('...due before the due day', Y.monthlyBox(M, {o:{Hobbs:{'09':{v:{gp:1}}}}}, M.cleanSettings(null), ['Hobbs'], false, '2026-11-03').s==='');
  t('the card reads the report only when the line-up has it, and the setting first', /if\(who\.can\.monthly && has\('monthly'\)\)/.test(src) && /readCfg\(\)\.then\(cfg=>/.test(src));
  const A=fs.readFileSync(path.join(__dirname,'..','v1','admin.html'),'utf8');
  t('Admin: a Your day tab, every team from Admin\u2019s own list, a tick saves one team only', /data-t="day"/.test(A) && /const C=PH_DAY\.CATALOG, teams=TEAMS\.slice\(\)/.test(A) &&
    /PH_STORE\.update\(PH_DAY\.CFG_KEY, remote=>/.test(A) && /if\(list\) m\.teams\[t\]=list; return m;/.test(A));
  t('Admin: a preview of what a team sees', /PH_DAY\.preview\(document\.getElementById\('ydprev'\)/.test(A) && /Preview: made-up numbers/.test(src));
}
console.log(pass+' passed, '+fail+' failed'); if(fail) process.exit(1);
