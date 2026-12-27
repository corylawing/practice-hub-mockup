/* TC CONSULT TRACKER - the sheet's formulas, checked.
       node test/tc.test.js

   12/10/2026. Selene's TC Consult Tracker workbook becomes a Home-Brace page. Every count
   and rate on the page must mean what the same cell means in her sheet, so each block
   below names the cell it reproduces. The three deliberate differences (TC.WHAT_CHANGED)
   are checked too, so nobody "fixes" them back by accident. Made-up patients only. */
const TC=require('../v1/tc.js');
const ok=[], bad=[];
function t(name, cond){ (cond?ok:bad).push(name); }
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const TODAY='2026-10-20';

/* ---------- Column Z, "Action needed" ---------- */
{
  const A=r=>TC.action(Object.assign({date:'2026-10-01'}, r), TODAY);
  t('Z: no consult date -> nothing', TC.action({outcome:'Pending'}, TODAY)==='');
  t('Z: recall ready and not closed -> Recall ready', A({outcome:'Observation', recallReady:'Yes', obsReview:'2026-12-01'})==='Recall ready');
  t('Z: recall ready but scheduled to start -> still Recall ready (the sheet only stops on closed)',
    A({outcome:'Observation', recallReady:'Yes', fuStatus:'Scheduled to start'})==='Recall ready');
  t('Z: observation, no review date -> Set observation review date', A({outcome:'Observation'})==='Set observation review date');
  t('Z: observation review today -> due', A({outcome:'Observation', obsReview:TODAY})==='Observation review due');
  t('Z: observation review passed -> due', A({outcome:'Observation', obsReview:'2026-10-02'})==='Observation review due');
  t('Z: observation review later -> future', A({outcome:'Observation', obsReview:'2026-10-21'})==='Observation - future review');
  t('Z: CHANGE - observation patient who started leaves the list', A({outcome:'Observation', obsReview:'2026-10-02', fuStatus:'Closed - started'})==='');
  t('Z: CHANGE - recall-ready observation patient who started leaves the list', A({outcome:'Observation', recallReady:'Yes', fuStatus:'Closed - started'})==='');
  t('Z: pending, no date -> Set pending follow-up date', A({outcome:'Pending'})==='Set pending follow-up date');
  t('Z: pending, status Open, date today -> due', A({outcome:'Pending', fuStatus:'Open', nextFU:TODAY})==='Pending follow-up due');
  t('Z: pending, contacted, date later -> future', A({outcome:'Pending', fuStatus:'Contacted - waiting', nextFU:'2026-10-27'})==='Pending - future follow-up');
  t('Z: pending, scheduled to start -> off the list', A({outcome:'Pending', fuStatus:'Scheduled to start', nextFU:'2026-10-02'})==='');
  t('Z: pending, closed - declined -> off the list', A({outcome:'Pending', fuStatus:'Closed - declined'})==='');
  t('Z: no show, open -> No-show follow-up', A({outcome:'No Show'})==='No-show follow-up');
  t('Z: no show, contacted -> still No-show follow-up', A({outcome:'No Show', fuStatus:'Contacted - waiting'})==='No-show follow-up');
  t('Z: no show, rebooked -> off the list', A({outcome:'No Show', fuStatus:'Rebooked'})==='');
  /* 15/12/2026, Selene: "once a follow up call is made and we were not able to get a hold of patient can we set another follow up at
     that point?" - it was there for everyone but a no-show. */
  t('Z: CHANGE - no show with a later date -> coming up later, not due', A({outcome:'No Show', fuStatus:'Contacted - waiting', nextFU:'2026-10-27'})==='No-show - future follow-up');
  t('Z: no show, that day (or after) -> due again', A({outcome:'No Show', fuStatus:'Contacted - waiting', nextFU:TODAY})==='No-show follow-up' && A({outcome:'No Show', nextFU:'2026-10-02'})==='No-show follow-up');
  t('Z: no show, rebooked or not coming -> off the list whatever the date', A({outcome:'No Show', fuStatus:'Rebooked', nextFU:'2026-10-27'})==='' && A({outcome:'No Show', fuStatus:'Closed - declined', nextFU:'2026-10-02'})==='');
  t('a no-show given a later date isn\u2019t due, isn\u2019t "needs a date", and has its own place in the order', TC.DUE.indexOf('No-show - future follow-up')<0 && TC.NEEDS_DATE.indexOf('No-show - future follow-up')<0 && TC.ACTIONS.indexOf('No-show - future follow-up')>TC.ACTIONS.indexOf('Set observation review date'));
  { const r=TC.DO.called({date:'2026-10-01', outcome:'No Show', fuStatus:'Open', fuDone:'No'}, TODAY, '2026-10-23');
    t('Called with a next date: waiting until then, still open, and due on the day', r.fuStatus==='Contacted - waiting' && r.fuDone==='No' && r.lastContact===TODAY && TC.action(r, TODAY)==='No-show - future follow-up' && TC.action(r, '2026-10-23')==='No-show follow-up');
    const n=TC.DO.called({date:'2026-10-01', outcome:'No Show', fuStatus:'Open'}, TODAY, '');
    t('Called with no date: stays in Due now, as before', TC.action(n, TODAY)==='No-show follow-up');
    t('Open work still counts every open no-show, a later date or not', TC.openWork([r, n, {id:'q', date:'2026-10-02', outcome:'No Show', fuStatus:'Rebooked'}], TODAY).noShow===2); }
  { const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8'), dlg=H.slice(H.indexOf("if(d.what==='called'){"), H.indexOf("} else if(d.what==='setDate'){")), form=H.slice(H.indexOf("} else if(r.outcome==='No Show'){"), H.indexOf("} else if(r.outcome==='Cancelled'){"));
    t('the Called box asks a no-show\u2019s next follow-up with the same quick dates as everyone else', !/r\.outcome==='No Show'\) h\+='<div class="small muted">They stay/.test(dlg) && /Next follow-up<\/div>'\+quickDates\([^;]*'nextFU', base, fuDates\(base\)\)/.test(dlg) && /Leave it blank and they stay in Due now/.test(dlg));
    t('...the consult itself shows it and can change it', /Next follow-up/.test(form) && /quickDates\('nextFU'/.test(form) && /ro\?/.test(form));
    t('...and the card: the buttons stay, its date shows', /a==='No-show follow-up' \|\| a==='No-show - future follow-up'/.test(H) && /\['Pending','No Show',TC\.SCHED_START/.test(H));
    t('...said in "Different from the old spreadsheet"', TC.WHAT_CHANGED.some(x=>/no-show/i.test(x) && /next follow-up date/.test(x))); }
  t('Z: started / refused / rescheduled / no outcome -> nothing',
    ['Started','Refused Treatment','Rescheduled / Cancelled',''].every(o=>A({outcome:o})===''));
  t('AA: days waiting = consult to start', TC.daysWaiting({date:'2026-10-01', startDate:'2026-10-15'}, TODAY)===14);
  t('AA: days waiting = consult to today while not started', TC.daysWaiting({date:'2026-10-01'}, TODAY)===19);
}

/* ---------- One month: Dashboard B6-B16 / F15-F20, Monthly Totals row ---------- */
const C=[
  {id:'r1', date:'2026-10-05', outcome:'Started', sameDay:'Yes', rpi:'Yes', rpiDate:'2026-10-05'},
  {id:'r2', date:'2026-10-06', outcome:'Started', sameDay:'No', rpi:'Yes', rpiDate:'2026-11-02'},     // sold in November
  {id:'r3', date:'2026-10-07', outcome:'Pending', fuStatus:'Open', fuDone:'No', nextFU:'2026-10-19', sameDay:'No'},
  {id:'r4', date:'2026-10-08', outcome:'Pending', fuStatus:'Closed - started', fuDone:'Yes', startDate:'2026-10-15', sameDay:'No'},
  {id:'r5', date:'2026-10-09', outcome:'Observation', fuStatus:'Open', fuDone:'No', obsReview:'2027-01-09', sameDay:'No'},
  {id:'r6', date:'2026-10-10', outcome:'No Show', fuStatus:'Open', fuDone:'No'},
  {id:'r7', date:'2026-10-11', outcome:'No Show', fuStatus:'Rebooked', fuDone:'Yes'},
  {id:'r8', date:'2026-10-12', outcome:'Refused Treatment', sameDay:'No'},
  {id:'r9', date:'2026-10-13', outcome:'Rescheduled / Cancelled'},
  {id:'r10', date:'2026-10-14', outcome:''},                                                         // past, no outcome
  {id:'r11', date:'2026-10-25', outcome:''},                                                         // not happened yet
  {id:'r12', date:'2026-09-30', outcome:'Started', sameDay:'Yes', rpi:'Yes', rpiDate:'2026-10-01'},   // September consult, October sale
  {id:'r13', date:'2026-10-15', outcome:'Started', sameDay:'Yes', deleted:true},                     // deleted - never counted
  {id:'r14', date:'2026-10-16', outcome:'Started', sameDay:'Yes', moved:true}                         // moved away - never counted here
];
{
  const m=TC.monthStats(C, '2026-10', 88, TODAY);
  t('B6 slots passed through', m.slots===88);
  t('B7 consults scheduled = every consult dated in the month', m.scheduled===11);
  t('B8 capacity scheduled = scheduled / slots', m.capacity===11/88);
  t('B9 completed = started + pending + observation + refused', m.completed===6);
  t('C9 completed rate = completed / scheduled', m.completedRate===6/11);
  t('B10-B15 outcome counts', m.started===2 && m.pending===2 && m.observation===1 && m.noShow===2 && m.refused===1 && m.rescheduled===1);
  t('C10-C14 rates use completed, C13/C15 use scheduled',
    m.startedRate===2/6 && m.pendingRate===2/6 && m.observationRate===1/6 && m.refusedRate===1/6 && m.noShowRate===2/11 && m.rescheduledRate===1/11);
  t('B16 RIP counts by SALE date (a September consult sold in October counts; an October consult sold in November does not)', m.rpi===2);
  t('F15 case acceptance = started / completed', m.acceptance===2/6);
  t('F19 same-day contracts = U Yes in the month', m.sameDay===1);
  t('F16 same-day rate = same-day / completed', m.sameDayRate===1/6);
  t('F20 follow-ups completed = V Yes in the month', m.fuYes===2);
  t('F18 follow-up completion = Yes / (Yes + No)', m.fuRate===2/5);
  t('F11 CHANGE - missing outcome counts only earlier days (not today, not ahead)', m.missing===1 &&
    TC.monthStats([{date:TODAY, outcome:''}], '2026-10', 0, TODAY).missing===0);
  t('B8 with no slots is blank, not a division by zero', TC.monthStats(C, '2026-10', 0, TODAY).capacity===null);
  t('An empty month gives blanks for every rate', (s=>s.acceptance===null && s.fuRate===null && s.scheduled===0)(TC.monthStats(C, '2026-03', 0, TODAY)));
  const n=TC.monthStats(C, '2026-11', 0, TODAY);
  t('November gets the November RIP sale', n.rpi===1 && n.scheduled===0);
}

/* ---------- Open work: Dashboard F6-F12 ---------- */
{
  const w=TC.openWork(C, TODAY);
  t('F6 open pending = pending not closed (any month)', w.openPending===1);
  t('F7 CHANGE - current observation leaves out started/declined', w.observation===1 &&
    TC.openWork(C.concat([{id:'x', date:'2026-08-01', outcome:'Observation', fuStatus:'Closed - started'}]), TODAY).observation===1);
  t('F10 no-show follow-up', w.noShow===1);
  t('F8 / F9', w.recallReady===0 && w.observationDue===0);
  t('F12 all open follow-ups = every consult with an action', w.allOpen===3);
}

/* ---------- Daily view (Dashboard A23:K54) and Monthly Totals ---------- */
{
  const slots=d=>(d==='2026-10-05'?9:0);
  const days=TC.dailyView(C, '2026-10', slots, TODAY);
  t('Daily view has every day of the month', days.length===31 && days[0].date==='2026-10-01' && days[30].date==='2026-10-31');
  const d5=days[4];
  t('Daily view row: scheduled, slots, capacity, started, RIP, same-day', d5.scheduled===1 && d5.slots===9 && d5.capacity===1/9 && d5.started===1 && d5.rpi===1 && d5.sameDay===1);
  t('Daily view: RIP on its SALE day', days[0].rpi===1 && days[0].scheduled===0);
  t('Daily view: follow-ups due = consults that day with an action', days[6].fuDue===1 && days[9].fuDue===1 && days[10].fuDue===0);
  const y=TC.yearTotals(C, 2026, ym=>ym==='2026-10'?88:0, TODAY);
  t('Monthly Totals: twelve months', y.rows.length===12 && y.rows[9].ym==='2026-10');
  t('Monthly Totals October row = the month view', eq(y.rows[9], TC.monthStats(C, '2026-10', 88, TODAY)));
  t('Year total sums the months', y.total.scheduled===12 && y.total.started===3 && y.total.rpi===3 && y.total.slots===88);
  t('Year rates come from the sums', y.total.acceptance===3/7 && y.total.fuRate===2/5);
  /* 21/11/2026, code review: the Year row printed "undefined" under Sched. start */
  const ys=TC.yearTotals([{id:'a', date:'2026-10-02', outcome:TC.SCHED_START, nextFU:'2026-10-20'}, {id:'b', date:'2026-11-03', outcome:TC.SCHED_START},
    {id:'c', date:'2026-10-04', outcome:'Cancelled'}], 2026, ()=>0, TODAY);
  t('Year total sums Scheduled to start and Cancelled too', ys.total.schedStart===2 && ys.total.cancelled===1);
  const HM=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8'), mr=(/const MR=[^\n]*/.exec(HM)||[''])[0];
  const used=[...new Set((mr.match(/\br\.([a-zA-Z]+)/g)||[]).map(x=>x.slice(2)))];
  t('every number a Monthly totals row prints is there for the Year row too (no "undefined")', used.length>15 && used.every(k=>y.total[k]!==undefined));
  t('Monthly totals work out the patients once for the year, the same numbers as month by month',
    y.rows.every((r,i)=>JSON.stringify(r.conversion)===JSON.stringify(TC.monthStats(C, '2026-'+String(i+1).padStart(2,'0'), 0, TODAY).conversion)));
}

/* ---------- What the page fills in for the TC ---------- */
{
  const p=TC.setOutcome({}, 'Pending');
  t('Pending -> follow-up needed (V No), status Open, no same-day contract', p.fuDone==='No' && p.fuStatus==='Open' && p.sameDay==='No');
  t('No Show -> follow-up needed, same-day not asked', (r=>r.fuDone==='No' && r.sameDay==='')(TC.setOutcome({}, 'No Show')));
  t('Observation -> follow-up needed', TC.setOutcome({}, 'Observation').fuDone==='No');
  t('Started -> same-day left for the TC to answer, no follow-up', (r=>r.sameDay==='' && !r.fuDone)(TC.setOutcome({}, 'Started')));
  t('Refused -> same-day No, no follow-up', (r=>r.sameDay==='No' && !r.fuDone)(TC.setOutcome({}, 'Refused Treatment')));
  const fix=TC.setOutcome(TC.setOutcome({}, 'Pending'), 'Started');
  t('Corrected Pending -> Started drops only what Pending set up', fix.fuDone==='' && fix.fuStatus==='' && fix.sameDay==='');
  t('An answered same-day survives re-saving Started', TC.setOutcome({outcome:'Started', sameDay:'Yes'}, 'Started').sameDay==='Yes');
  t('A typed "follow-up complete" is not overwritten', TC.setOutcome({fuDone:'Yes'}, 'Pending').fuDone==='Yes');

  const D=TC.DO;
  const c=D.called({outcome:'Pending', fuStatus:'Open'}, TODAY, '2026-10-27');
  t('Called: last contact today, Contacted - waiting, next follow-up set', c.lastContact===TODAY && c.fuStatus==='Contacted - waiting' && c.nextFU==='2026-10-27');
  t('Called an observation patient: the date is the next review', D.called({outcome:'Observation'}, TODAY, '2027-04-20').obsReview==='2027-04-20');
  const s=D.started({outcome:'Pending', fuDone:'No'}, TODAY, '2026-10-22', 'Yes');
  t('Started: Closed - started, start date, V Yes + date, RIP sold that day',
    s.fuStatus==='Closed - started' && s.startDate==='2026-10-22' && s.fuDone==='Yes' && s.fuDoneDate===TODAY && s.rpi==='Yes' && s.rpiDate===TODAY);
  t('Started keeps the consult-day outcome (the month’s results do not change)', s.outcome==='Pending');
  t('Scheduled to start: status + V Yes', (r=>r.fuStatus==='Scheduled to start' && r.fuDone==='Yes')(D.scheduled({}, TODAY)));
  t('Declined: Closed - declined + V Yes', (r=>r.fuStatus==='Closed - declined' && r.fuDone==='Yes')(D.declined({}, TODAY)));
  t('Rebooked: status Rebooked + V Yes', (r=>r.fuStatus==='Rebooked' && r.fuDone==='Yes')(D.rebooked({outcome:'No Show'}, TODAY)));
  t('V Yes keeps its first completion date', D.declined({fuDone:'Yes', fuDoneDate:'2026-10-02'}, TODAY).fuDoneDate==='2026-10-02');
  t('Reviewed: next review set, still observation', (r=>r.obsReview==='2027-04-20' && r.outcome==='Observation' && r.lastContact===TODAY)(D.reviewed({outcome:'Observation'}, TODAY, '2027-04-20')));
  t('Ready: recall ready + date', (r=>r.recallReady==='Yes' && r.recallDate===TODAY)(D.ready({}, TODAY)));
  t('Set date: pending -> next follow-up, observation -> review', D.setDate({outcome:'Pending'}, '2026-10-30').nextFU==='2026-10-30' && D.setDate({outcome:'Observation'}, '2027-01-01').obsReview==='2027-01-01');
}

/* ---------- The call list ---------- */
{
  const L=TC.callList([
    {id:'f', date:'2026-10-01', outcome:'Pending', nextFU:'2026-11-01'},
    {id:'s', date:'2026-10-02', outcome:'Pending'},
    {id:'d2', date:'2026-10-03', outcome:'Pending', nextFU:'2026-10-18'},
    {id:'d1', date:'2026-10-04', outcome:'Pending', nextFU:'2026-10-10'},
    {id:'n', date:'2026-10-05', outcome:'No Show'},
    {id:'x', date:'2026-10-06', outcome:'Started'},
    {id:'z', date:'2026-10-06', outcome:'Pending', nextFU:'2026-10-01', deleted:true}
  ], TODAY).map(x=>x.r.id);
  t('Call list: due first (oldest due date first), then no-shows, then needs-a-date, then later', eq(L, ['d1','d2','n','s','f']));
}

/* ---------- Consult slots (Daily Capacity) ---------- */
{
  const hours=[1,null,1,null,1];                 // Mon, Wed, Fri
  const sched={'2026-10-14':{'Hobbs':{closed:true}}};
  const open=TC.openFrom('Hobbs', hours, sched);
  t('Open: a weekday with hours', open('2026-10-12')===true);                // Monday
  t('Closed: a weekday without hours', open('2026-10-13')===false);          // Tuesday
  t('Closed: the weekend', open('2026-10-17')===false && open('2026-10-18')===false);
  t('Closed: marked Closed on the Schedule', open('2026-10-14')===false);
  t('Other offices are not closed by Hobbs’ day', TC.openFrom('Clovis', hours, sched)('2026-10-14')===true);
  const rec={usual:9, days:{'2026-10-12':8, '2026-10-13':10, '2026-10-16':0}};
  t('Usual number on an open day', TC.slotsOn(rec, '2026-10-19', open)===9);
  t('A day the TC changed wins', TC.slotsOn(rec, '2026-10-12', open)===8);
  t('A changed number works even on a usually-closed day', TC.slotsOn(rec, '2026-10-13', open)===10);
  t('0 closes a day', TC.slotsOn(rec, '2026-10-16', open)===0);
  t('Closed days get nothing', TC.slotsOn(rec, '2026-10-14', open)===0);
  // October 2026 has 13 Mon/Wed/Fri; the 14th is closed on the Schedule -> 12 x 9 = 108;
  // then the 12th is 8 (-1), the 16th is 0 (-9) and Tuesday the 13th gets 10 (+10).
  t('Month total', TC.slotsInMonth(rec, '2026-10', open)===12*9 - 1 - 9 + 10);
  t('No usual number set: no slots', TC.slotsInMonth({}, '2026-10', open)===0);
  // The usual number has a history: changing it never rewrites days already counted.
  const h={hist:[{from:'2026-10-05', n:9}, {from:'2026-10-21', n:10}], days:{'2026-11-02':8}};
  t('Before the usual number was set: no slots', TC.slotsOn(h, '2026-10-02', open)===0);
  t('The number in force that day', TC.slotsOn(h, '2026-10-12', open)===9 && TC.slotsOn(h, '2026-10-21', open)===10);
  t('A month not here yet gets no usual number (the sheet was filled at the start of each month)',
    TC.slotsOn(h, '2026-11-04', open, '2026-10-31')===0 && TC.slotsInMonth(h, '2026-12', open, '2026-10-31')===0);
  t('...but a day set by hand in that month counts', TC.slotsOn(h, '2026-11-02', open, '2026-10-31')===8);
  const u=TC.setUsual({}, 9, '2026-10-12');
  t('First usual number covers this whole month', eq(u.hist, [{from:'2026-10-01', n:9}]) && u.usual===9);
  TC.setUsual(u, 10, '2026-10-20');
  t('A later change starts today', eq(u.hist, [{from:'2026-10-01', n:9}, {from:'2026-10-20', n:10}]));
  TC.setUsual(u, 8, '2026-10-20');
  t('Two changes in one day: the second replaces the first', eq(u.hist, [{from:'2026-10-01', n:9}, {from:'2026-10-20', n:8}]) && u.usual===8);
  t('Old records with only a usual number still work', TC.usualOn({usual:9}, '2026-01-05')===9);
  t('Last day of a month', TC.lastDayOf('2026-02')==='2026-02-28' && TC.lastDayOf('2028-02')==='2028-02-29');
}

/* ---------- Consult slots only on DOCTOR days (11/12/2026) ----------
   Selene: "Carlsbad works 11 days 8 slots each day wouldn't that be 88 slots not 160?" - the slots went to every day
   the office was open, Yellow Dot days (open, no doctor) included: 20 x 8 = 160. Now the same rule as production
   days (proddays.js): a day gets slots when the Schedule has a doctor there. A day the Schedule hasn't filled in yet
   keeps the usual number; a day changed by hand still wins. Made-up month, Carlsbad's December 2026 shape. */
{
  const sched={}, put=(d,c)=>{ sched[d]={Carlsbad:c, Hobbs:{ps:[1]}}; };
  ['01','02','07','10','15','22','28','29','31'].forEach(d=>put('2026-12-'+d, {ydot:true}));            // 9 Yellow Dot days
  ['04','24','25'].forEach(d=>put('2026-12-'+d, {closed:true}));                                       // 3 closed
  ['03','08','09','11','14','16','17','18','21','23','30'].forEach((d,i)=>put('2026-12-'+d, i%2?{ps:[0,2]}:{p:1}));   // 11 doctor days
  const hours=[1,1,1,1,1], rec={usual:8};
  t('slotDayFrom exists (consult slots follow the doctor days)', typeof TC.slotDayFrom==='function');
  const sd=TC.slotDayFrom ? TC.slotDayFrom('Carlsbad', hours, sched) : ()=>true;
  t('Selene’s Carlsbad: 11 doctor days x 8 = 88 slots, not 160', TC.slotsInMonth(rec, '2026-12', sd)===88);
  t('...a Yellow Dot day (no doctor) gets no slots', sd('2026-12-07')===false && TC.slotsOn(rec, '2026-12-07', sd)===0);
  t('...a doctor day gets the usual number (one doctor or two)', TC.slotsOn(rec, '2026-12-03', sd)===8 && TC.slotsOn(rec, '2026-12-08', sd)===8);
  t('...a Closed day and the weekend still get none', sd('2026-12-24')===false && sd('2026-12-05')===false);
  t('...the office being open is still told apart (consults on a Yellow Dot day show, the day isn’t "closed")', TC.openFrom('Carlsbad', hours, sched)('2026-12-07')===true);
  const s2={'2026-12-03':{Carlsbad:{event:'Virtual Promo Day'}}, '2026-12-08':{Carlsbad:{event:'Lunch & learn', ps:[1]}}};
  const sd2=TC.slotDayFrom ? TC.slotDayFrom('Carlsbad', hours, s2) : ()=>true;
  t('A day with only a special event (no doctor) gets none; an event WITH a doctor gets the usual', sd2('2026-12-03')===false && sd2('2026-12-08')===true);
  t('A day the Schedule hasn’t filled in yet keeps the usual number', sd2('2026-12-09')===true && TC.slotsOn(rec, '2026-12-09', sd2)===8);
  const sd3=TC.slotDayFrom ? TC.slotDayFrom('Carlsbad', hours, null) : ()=>false;
  t('The Schedule didn’t read: every open weekday, as before (never a month of zero slots by mistake)', sd3('2026-12-07')===true && sd3('2026-12-05')===false);
  t('A Yellow Dot day the TC set by hand still counts', TC.slotsOn({usual:8, days:{'2026-12-07':6}}, '2026-12-07', sd)===6);
  t('Follows any office by name - Hobbs’ doctor that day isn’t Carlsbad’s', TC.slotDayFrom && TC.slotDayFrom('Hobbs', hours, sched)('2026-12-07')===true);
  const HT=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8');
  t('the page counts slots on doctor days everywhere (Today, Numbers, By office, Slots tab, a day’s dialog)',
    /const slotsOn=d=>inView\(\)\.reduce\(\(a,o\)=>a\+TC\.slotsOn\(SLOTS\[o\]\|\|\{\}, d, slotDayFn\(o\)/.test(HT) &&
    /const slotsMonth=ym=>inView\(\)\.reduce\(\(a,o\)=>a\+TC\.slotsInMonth\(SLOTS\[o\]\|\|\{\}, ym, slotDayFn\(o\)/.test(HT) &&
    !/TC\.slots(On|InMonth)\([^)]*isOpenFn/.test(HT));
  t('the Slots tab says it in words: doctor days get the number, Yellow Dot days say "No doctor"',
    /Every day the Schedule has a doctor at/.test(HT) && /No doctor/.test(HT) && !/Usual slots on an open day/.test(HT));
  t('the change is listed for Selene (WHAT_CHANGED)', TC.WHAT_CHANGED.some(s=>/doctor/i.test(s) && /Yellow Dot/.test(s)));
}

/* ---------- Where it is kept ---------- */
{
  t('One record per office per month', TC.logKey('San Angelo', '2026-10')==='ph_tclog_san-angelo_2026-10');
  t('Slots per office', TC.slotsKey('Cruces LCO')==='ph_tcslots_cruces-lco');
  t('The log prefix matches only logs', TC.logKey('Hobbs','2026-10').indexOf(TC.LOG_PREFIX)===0 &&
    TC.slotsKey('Hobbs').indexOf(TC.LOG_PREFIX)!==0 && TC.LISTS_KEY.indexOf(TC.LOG_PREFIX)!==0);
  const got=TC.consultsFrom({
    'ph_tclog_hobbs_2026-09':{consults:{a:{date:'2026-09-30', name:'A', moved:true, upd:'2026-10-02T10:00'}, b:{date:'2026-09-02', upd:'1'}}},
    'ph_tclog_hobbs_2026-10':{consults:{a:{date:'2026-10-01', name:'A', upd:'2026-10-02T10:00'}}},
    'ph_tclog_hobbs_2026-08':{consults:{b:{date:'2026-09-02', name:'newer', upd:'2'}}}
  });
  const a=got.find(x=>x.id==='a'), b=got.find(x=>x.id==='b');
  t('A moved consult shows once, at its new date (a moved marker never hides it)', a && !a.moved && a.date==='2026-10-01' && got.filter(x=>x.id==='a').length===1);
  t('The newest copy of a consult wins', b && b.name==='newer');
}

/* ---------- The download: the sheet's own columns ---------- */
{
  const lines=TC.csv([{date:'2026-10-07', name:'Doe, Jane', outcome:'Pending', nextFU:'2026-10-19', chart:'C1'}], TODAY).split('\r\n');
  const head=lines[0].split(',');
  t('Download has the Consult Log’s 28 columns in order, then Medicaid / Private pay, then the call log (Selene 18/11) - her columns never move', head.length===30 && head[0]==='Consult date' && head[24]==='Month' && head[27]==='Patient / chart ID' && head[28]==='Medicaid / Private pay' && head[29]==='Call log');
  t('A comma in a name is quoted', lines[1].indexOf('"Doe, Jane"')>0);
  t('Calculated columns are filled', lines[1].indexOf('2026-10,Pending follow-up due,13,C1,Private pay')>0);
}

/* ---------- The lists match the sheet ---------- */
{
  t('Outcomes = the sheet’s six + Selene’s Pre-TX Hold, Submitted to Medicaid, Pending – Scheduled to Start, Medicaid Approved, Medicaid Denied and Cancelled (18/11)', eq(TC.OUTCOMES, ['Started','Pending','Pending – Scheduled to Start','Pre-TX Hold','Submitted to Medicaid','Medicaid Approved','Medicaid Denied','Observation','No Show','Refused Treatment','Rescheduled / Cancelled','Cancelled']));
  t('Follow-up statuses = the sheet’s five + Rebooked', eq(TC.FU_STATUSES.slice(0,5), ['Open','Contacted - waiting','Scheduled to start','Closed - started','Closed - declined']) && TC.FU_STATUSES[5]==='Rebooked');
  t('Lead sources = the sheet’s plus "Sibling" (Selene, 11/11); consult types = the sheet’s plus "Observation" (Selene, 27/12), "Other" still last',
    TC.DEFAULT_LISTS.leads.length===9 && TC.DEFAULT_LISTS.leads.indexOf('Sibling')>=0 &&
    TC.DEFAULT_LISTS.types.join('|')==='Braces|Invisalign|Both|Phase I|Phase II|Observation|Other');
  // The type is a label: the same consults give the same numbers whatever the type says.
  const mk=type=>['Pending','Started','Observation'].map((outcome,i)=>({id:'t'+i, office:'Hobbs', date:'2026-10-0'+(i+1), name:'P'+i, chart:'c'+i, outcome, type, startDate:outcome==='Started'?'2026-10-02':''}));
  t('Consult type "Observation" changes no number: conversion and what the call list says are the same as for Braces',
    eq(TC.conversion(mk('Observation'),'2026-10').total.consults, 2) &&
    eq(TC.conversion(mk('Observation'),'2026-10').total, TC.conversion(mk('Braces'),'2026-10').total) &&
    eq(mk('Observation').map(r=>TC.action(r,'2026-10-20')), mk('Braces').map(r=>TC.action(r,'2026-10-20'))));
  /* Selene, 11/11/2026: "Could we exclude Medicaid Conversion while still tracking their status?" */
  {
    const H=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8');
    t('Medicaid: no Medicaid conversion rate shown anywhere', !/Conversion · Medicaid|Conversion rate · Medicaid|Conv\. Medicaid|pct\(M\.rate\)|pct\(c\.Medicaid\.rate\)|conversion\.Medicaid\.rate/.test(H));
    t('Medicaid: the conversion counts next to the rate are private pay too (they add up)', !/'\+(c|cv|r\.conversion|x\.s\.conversion)\.total\.(consults|starts)\+'/.test(H));
    t('Medicaid: still tracked - exams and starts as counts, and every status in the results', /Medicaid exams \/ starts \(tracked, not in the rate\)/.test(H) &&
      /R\('Submitted to Medicaid'/.test(H) && /R\('Medicaid approved'/.test(H) && /R\('Medicaid denied'/.test(H) && /Waiting on Medicaid/.test(H));
    const c=TC.conversion([{id:'a', office:'Hobbs', date:'2026-10-02', name:'Ann', chart:'1', outcome:'Started', payer:'Medicaid'},
                           {id:'b', office:'Hobbs', date:'2026-10-03', name:'Bo', chart:'2', outcome:'Pending'}], '2026-10');
    t('Medicaid: worked out separately, so private pay conversion ignores a Medicaid start', c['Private pay'].consults===1 && c['Private pay'].starts===0 && c.Medicaid.starts===1);
  }
  t('"Needs dental work" / "Needs records" moved from Pending to Pre-TX Hold; "Medicaid denied" added to Pending',
    TC.DEFAULT_LISTS.reasons.indexOf('Needs dental work')<0 && TC.DEFAULT_LISTS.reasons.indexOf('Needs records')<0 &&
    TC.DEFAULT_LISTS.holdReasons.indexOf('Needs dental work')>=0 && TC.DEFAULT_LISTS.reasons.indexOf('Medicaid denied')>=0);
  t('Every deliberate difference is written down for Selene', TC.WHAT_CHANGED.length===5);
}

/* ---------- Selene, 01/11: "Pending – Scheduled to Start" - exam done, start booked, contract not signed ---------- */
{
  const S=TC.SCHED_START, A=r=>TC.action(Object.assign({date:'2026-10-01'}, r), TODAY);
  t('Scheduled to start: her words exactly', S==='Pending – Scheduled to Start');
  t('Scheduled to start: no date / due on the start appointment / before it', A({outcome:S})==='Set start appointment date' &&
    A({outcome:S, nextFU:TODAY})==='Start appointment due' && A({outcome:S, nextFU:'2026-12-30'})==='Start appointment - future');
  t('Scheduled to start: on the call list as due, and as needing a date', TC.DUE.indexOf('Start appointment due')>=0 && TC.NEEDS_DATE.indexOf('Set start appointment date')>=0);
  t('Scheduled to start: an exam that needs follow-up, contract not signed', (r=>r.fuDone==='No' && r.fuStatus==='Open' && r.sameDay==='No')(TC.setOutcome({}, S)));
  t('Scheduled to start: off the call list once started or declined', ['Closed - started','Closed - declined'].every(st=>A({outcome:S, fuStatus:st, nextFU:'2026-10-02'})===''));
  const recs=[{id:'a', date:'2026-10-05', outcome:S, nextFU:'2026-10-20', chart:'111', office:'Carlsbad'},
              {id:'b', date:'2026-10-06', outcome:'Pending', chart:'222', office:'Carlsbad'},
              {id:'c', date:'2026-10-07', outcome:'Started', chart:'333', office:'Carlsbad'}];
  const m=TC.monthStats(recs, '2026-10', 0, TODAY);
  t('Scheduled to start: a completed consult, counted on its own line', m.completed===3 && m.schedStart===1 && m.pending===1 && Math.abs(m.schedStartRate-1/3)<1e-9);
  t('Scheduled to start: a consult for conversion, not a start until treatment begins', m.conversion.total.consults===3 && m.conversion.total.starts===1);
  const started=TC.DO.started(JSON.parse(JSON.stringify(recs[0])), '2026-10-20', '2026-10-20');
  const m2=TC.monthStats([started, recs[1], recs[2]], '2026-10', 0, TODAY);
  t('Scheduled to start: marked Started on the day -> a start, the exam still counted once', m2.conversion.total.consults===3 && m2.conversion.total.starts===2 && m2.schedStart===1);
  t('Scheduled to start: in Open work until started', TC.openWork(recs, TODAY).schedStart===1 && TC.openWork([started], TODAY).schedStart===0);
}

/* ---------- Selene, 16/10: Pre-TX Hold, Submitted to Medicaid, Medicaid by office ---------- */
{
  const A=r=>TC.action(Object.assign({date:'2026-10-01'}, r), TODAY);
  t('Pre-TX Hold: no date / due / later, like Pending', A({outcome:'Pre-TX Hold'})==='Set pre-TX hold date' &&
    A({outcome:'Pre-TX Hold', nextFU:TODAY})==='Pre-TX hold due' && A({outcome:'Pre-TX Hold', nextFU:'2026-10-30'})==='Pre-TX hold - future');
  t('Submitted to Medicaid: no date / due / waiting', A({outcome:'Submitted to Medicaid'})==='Set Medicaid check date' &&
    A({outcome:'Submitted to Medicaid', nextFU:'2026-10-02'})==='Medicaid decision due' && A({outcome:'Submitted to Medicaid', nextFU:'2026-11-02'})==='Waiting on Medicaid');
  t('...and both leave the list once scheduled, started or declined', ['Scheduled to start','Closed - started','Closed - declined']
    .every(st=>A({outcome:'Pre-TX Hold', fuStatus:st, nextFU:'2026-10-02'})==='' && A({outcome:'Submitted to Medicaid', fuStatus:st, nextFU:'2026-10-02'})===''));
  t('Both are exams that need follow-up, with no same-day contract', ['Pre-TX Hold','Submitted to Medicaid'].every(o=>(r=>r.fuDone==='No' && r.fuStatus==='Open' && r.sameDay==='No')(TC.setOutcome({}, o))));
  t('Both count as completed consults', TC.monthStats([{id:'h', date:'2026-10-05', outcome:'Pre-TX Hold'},{id:'m', date:'2026-10-06', outcome:'Submitted to Medicaid'}], '2026-10', 0, TODAY).completed===2);
  /* 04/11, Selene: a Medicaid Denied outcome, and Medicaid Approved (Started = a Medicaid start). */
  const d=TC.DO.denied({outcome:'Submitted to Medicaid', payer:'Medicaid', fuStatus:'Open', fuDone:'No'}, TODAY);
  t('Medicaid denied: outcome Medicaid Denied, still Medicaid, on the call list in 2 days', d.outcome==='Medicaid Denied' && d.payer==='Medicaid' &&
    d.medicaidDenied===TODAY && d.nextFU==='2026-10-22' && d.fuDone==='No' && d.fuStatus==='Open');
  t('...the call list asks: will they go private pay? (no date / due / later)', A({outcome:'Medicaid Denied'})==='Set private pay follow-up date' &&
    A({outcome:'Medicaid Denied', nextFU:TODAY})==='Private pay decision due' && A({outcome:'Medicaid Denied', nextFU:'2026-10-30'})==='Private pay - future follow-up');
  const pp=TC.DO.privatePay(Object.assign({}, d), '2026-10-23');
  t('Going private pay: payment type and outcome change for them - Pending, Medicaid denied, denial date kept', pp.payer==='Private pay' && pp.outcome==='Pending' &&
    pp.reason==='Medicaid denied' && pp.medicaidDenied===TODAY && pp.nextFU==='2026-10-25' && A(pp)==='Pending - future follow-up');
  const ds=TC.DO.started(Object.assign({}, d), '2026-10-24', '2026-10-24');
  t('Started straight from Medicaid Denied = a private-pay start', ds.payer==='Private pay' && ds.outcome==='Pending' && ds.fuStatus==='Closed - started' && TC.startOf(ds)==='2026-10-24');
  const dd=TC.DO.declined(Object.assign({}, d), '2026-10-24');
  t('Not going ahead: closed, stays a Medicaid denial with no start', dd.outcome==='Medicaid Denied' && dd.payer==='Medicaid' && dd.fuStatus==='Closed - declined' && A(dd)==='');
  const ap=TC.DO.approved({outcome:'Submitted to Medicaid', payer:'Medicaid'}, TODAY);
  t('Medicaid approved: outcome Medicaid Approved, scheduled to start, follow-up done', ap.outcome==='Medicaid Approved' && ap.medicaidApproved===TODAY && ap.fuStatus==='Scheduled to start' && ap.fuDone==='Yes');
  const as=TC.DO.started(Object.assign({}, ap), '2026-10-28', '2026-10-28');
  t('...Started then counts as a MEDICAID start - no separate "Medicaid Start"', as.payer==='Medicaid' && as.outcome==='Medicaid Approved' &&
    TC.conversion([Object.assign({id:'ap', office:'Hobbs', date:'2026-10-02', name:'Ann'}, as)], '2026-10').Medicaid.starts===1);
  t('Medicaid Approved set on the form, with no start appointment yet = "Set start appointment date"', A({outcome:'Medicaid Approved', fuStatus:'Open'})==='Set start appointment date');
  t('Picking Approved / Denied on the form dates the decision', !!TC.setOutcome({}, 'Medicaid Approved').medicaidApproved && !!TC.setOutcome({}, 'Medicaid Denied').medicaidDenied &&
    TC.setOutcome({medicaidDenied:'2026-10-01'}, 'Medicaid Denied').medicaidDenied==='2026-10-01');
  t('Both are completed consults that need follow-up', ['Medicaid Approved','Medicaid Denied'].every(o=>TC.COMPLETED.indexOf(o)>=0 && TC.NEEDS_FU.indexOf(o)>=0));
  const ms=TC.monthStats([{id:'1', date:'2026-10-05', outcome:'Medicaid Approved', payer:'Medicaid'},{id:'2', date:'2026-10-06', outcome:'Medicaid Denied', payer:'Medicaid'},
    {id:'3', date:'2026-10-07', outcome:'Pending', payer:'Private pay', reason:'Medicaid denied', medicaidDenied:'2026-10-20'}], '2026-10', 0, TODAY);
  t('The month: approved, denied, and denied-gone-private-pay counted', ms.completed===3 && ms.medApproved===1 && ms.medDenied===1 && ms.wentPrivate===1 && ms.pending===1);
  const ow=TC.openWork([{id:'1', date:'2026-10-05', outcome:'Medicaid Approved', fuStatus:'Scheduled to start'},{id:'2', date:'2026-10-06', outcome:'Medicaid Denied', fuStatus:'Open'}], TODAY);
  t('Open work: approved and not started, denied and deciding', ow.approvedWaiting===1 && ow.deniedDeciding===1);
  const old=TC.consultsFrom({k:{consults:{x:{outcome:'Submitted to Medicaid', medicaidApproved:'2026-10-01', fuStatus:'Scheduled to start', upd:'a'},
    y:{outcome:'Submitted to Medicaid', upd:'a'}}}});
  t('Approved before this outcome existed: SHOWN as Medicaid Approved; still waiting ones unchanged', old.find(r=>r.id==='x').outcome==='Medicaid Approved' && old.find(r=>r.id==='y').outcome==='Submitted to Medicaid');
  t('Medicaid offices start as every New Mexico office but FFO Las Cruces', eq(TC.DEFAULT_MEDICAID, ['Carlsbad','Clovis','Hobbs','Cruces LCO']) &&
    TC.takesMedicaid(null,'Hobbs') && !TC.takesMedicaid(null,'Cruces FFO') && !TC.takesMedicaid(null,'Lubbock'));
  t('...and are a setting', TC.takesMedicaid({medicaid:['Cruces FFO']},'Cruces FFO') && !TC.takesMedicaid({medicaid:['Cruces FFO']},'Hobbs'));
  t('No payer recorded = private pay', TC.payerOf({})==='Private pay' && TC.payerOf({payer:'Medicaid'})==='Medicaid');
}

/* ---------- The conversion rule, with the example sent to Selene (16/10) ---------- */
{
  const P=(id, name, chart, date, extra)=>Object.assign({id, name, chart, office:'Hobbs', date, tc:'TC A'}, extra||{});
  const base=[
    P('ava','Ava','C1','2026-10-02',{outcome:'Started', sameDay:'Yes'}),
    P('ben','Ben','C2','2026-10-05',{outcome:'Pending', fuStatus:'Closed - started', startDate:'2026-11-03'}),
    P('cara','Cara','C3','2026-10-09',{outcome:'Observation', fuStatus:'Closed - started', startDate:'2027-03-08'}),
    P('dan','Dan','C4','2026-10-12',{outcome:'Refused Treatment'}),
    P('eve','Eve','C5','2026-10-20',{outcome:'Pre-TX Hold', fuStatus:'Closed - started', startDate:'2026-10-28'}),
    P('finn1','Finn','C6','2026-10-22',{outcome:'No Show', fuStatus:'Rebooked'}),
    P('finn2','Finn','C6','2026-10-29',{outcome:'Pending'}),
    P('gia','Gia','C7','2026-09-20',{outcome:'Pending', fuStatus:'Closed - started', startDate:'2026-10-10'}),
    P('hal','Hal','C8','2026-10-06',{outcome:'Submitted to Medicaid', payer:'Medicaid'})
  ];
  const oct=TC.conversion(base, '2026-10');
  t('Example, October private pay: 3 starts (Ava, Eve, Gia) / 5 consults (Ava, Ben, Dan, Eve, Finn) = 60%',
    oct['Private pay'].starts===3 && oct['Private pay'].consults===5 && oct['Private pay'].rate===0.6);
  t('...Hal counts as a Medicaid consult while he is Medicaid', oct.Medicaid.consults===1 && oct.Medicaid.starts===0);
  t('...Cara (observation) is not a consult; Finn’s no-show is not an exam - he counts once',
    TC.patients(base).find(p=>p.key==='Hobbs|c:c3').counts===false && TC.patients(base).find(p=>p.key==='Hobbs|c:c6').exam.id==='finn2');
  t('...Gia’s September exam stays in September; her start counts in October', TC.conversion(base,'2026-09')['Private pay'].consults===1 && oct['Private pay'].starts===3);
  const halDenied=base.map(r=>r.id==='hal' ? TC.DO.privatePay(TC.DO.denied(Object.assign({}, r), '2026-10-30'), '2026-10-31') : r);
  halDenied.find(r=>r.id==='hal').fuStatus='Closed - started'; halDenied.find(r=>r.id==='hal').startDate='2026-11-12';
  const oct2=TC.conversion(halDenied, '2026-10'), nov=TC.conversion(halDenied, '2026-11');
  t('Hal denied -> private pay: his ONE October exam moves to private pay (3/6 = 50%), never a second exam',
    oct2['Private pay'].consults===6 && oct2['Private pay'].rate===0.5 && oct2.Medicaid.consults===0 && oct2.total.consults===6);
  t('November: Ben and Hal start as private pay, with no November exams of theirs', nov['Private pay'].starts===2 && nov['Private pay'].consults===0 && nov['Private pay'].rate===null);
  t('March: Cara’s start counts, with no exam added', TC.conversion(base,'2027-03')['Private pay'].starts===1 && TC.conversion(base,'2027-03')['Private pay'].consults===0);
  t('A month can go over 100%', TC.conversion([P('a','A','X1','2026-09-01',{outcome:'Pending', fuStatus:'Closed - started', startDate:'2026-10-02'}),
    P('b','B','X2','2026-09-02',{outcome:'Pending', fuStatus:'Closed - started', startDate:'2026-10-03'}), P('c','C','X3','2026-10-04',{outcome:'Started'})], '2026-10').total.rate===3);
  const back=[P('v1','Vic','X9','2026-10-01',{outcome:'Pending'}), P('v2','Vic','X9','2026-10-15',{outcome:'Started', startDate:'2026-10-15'})];
  t('A return visit is not a second consult; the start counts once', TC.conversion(back,'2026-10').total.consults===1 && TC.conversion(back,'2026-10').total.starts===1);
  t('...and the form can say so', (TC.earlierExam(back, back[1])||{}).id==='v1' && TC.earlierExam(back, back[0])===null);
  const two=[P('t1','Wes','X8','2026-10-01',{outcome:'Pending', tc:'TC A'}), P('t2','Wes','X8','2026-10-20',{outcome:'Started', tc:'TC B'})];
  const ka=TC.conversion(two,'2026-10',r=>r.tc==='TC A').total, kb=TC.conversion(two,'2026-10',r=>r.tc==='TC B').total;
  t('Shared patient: consult to the TC who examined, start to the TC who started them', ka.consults===1 && ka.starts===0 && kb.consults===0 && kb.starts===1);
  t('Patients are their chart # at that office; else name + birth date; else the record alone',
    TC.patientKey({office:'Hobbs', chart:' C7 '})==='Hobbs|c:c7' && TC.patientKey({office:'Hobbs', chart:'C7'})!==TC.patientKey({office:'Clovis', chart:'C7'}) &&
    TC.patientKey({office:'Hobbs', name:'Ava  Garcia', dob:'2014-02-03'})==='Hobbs|n:ava garcia|2014-02-03' && TC.patientKey({id:'z', office:'Hobbs', name:'Ava'})==='id:z');
  t('Started at the consult with no start date: starts on the consult day', TC.startOf({outcome:'Started', date:'2026-10-02'})==='2026-10-02' && TC.startOf({outcome:'Pending', date:'2026-10-02'})==='');
  const yt=TC.yearTotals(halDenied, 2026, ()=>0, TODAY);
  t('Monthly Totals: conversion per month and for the year', yt.rows[9].conversion['Private pay'].rate===0.5 &&
    yt.total.conversion['Private pay'].consults===7 && yt.total.conversion['Private pay'].starts===5);
  t('The month view carries the conversion', TC.monthStats(halDenied, '2026-10', 0, TODAY).conversion['Private pay'].rate===0.5);
}

/* ---------- Not on the live site until the practice says go ---------- */
{
  const fs=require('fs'), path=require('path');
  const admin=fs.readFileSync(path.join(__dirname,'..','v1','admin.html'),'utf8');
  const i=admin.indexOf("{k:'tc',n:'TC Tracker");
  t('Admin\u2019s Teams & Access shows no TC Tracker column on the live site until it is switched on',
    i>0 && admin.lastIndexOf('PH.tcOn && !PH.tcOn()', i)>admin.lastIndexOf('const TOOLS=[', i));
}

/* ---------- Sandbox demo ---------- */
{
  const mk=()=>TC.demo({today:TODAY, from:'2026-09-01', seed:7,
    offices:[{n:'Hobbs', isOpen:TC.openFrom('Hobbs',[1,null,1,null,1],{})}, {n:'Clovis', isOpen:TC.openFrom('Clovis',[1,1,1,1,1],{})}],
    tcFor:o=>({name:'TC '+o, mail:''})});
  const a=mk(), b=mk();
  t('Demo is the same every time', eq(a, b) && a.length>100);
  t('Demo consults are on open days, up to today', a.every(r=>r.date>='2026-09-01' && r.date<=TODAY && TC.parse(r.date).getDay()%6!==0));
  t('Demo: only today’s consults may still be waiting for an outcome', a.filter(r=>!r.outcome).every(r=>r.date===TODAY));
  t('Demo: every started consult answered same-day', a.filter(r=>r.outcome==='Started').every(r=>r.sameDay==='Yes'||r.sameDay==='No'));
  t('Demo phone numbers are the never-real 555-01xx', a.every(r=>/^\(575\) 555-01\d\d$/.test(r.phone)));
  const s=TC.monthStats(a, '2026-09', 500, TODAY);
  t('Demo month has a believable acceptance rate', s.acceptance>0.2 && s.acceptance<0.7);
}

/* ---------- Notes: talk to type (17/10) ---------- */
{
  const w1=TC.talkText([{t:'mom wants to think about it',final:true},{t:' call back Tuesday',final:true},{t:' worried about',final:false}]);
  t('Talk: Chrome-style pieces join into one line, still-talking words kept apart', w1.fin==='mom wants to think about it call back Tuesday' && w1.int==='worried about');
  const w2=TC.talkText([{t:'Mom wants',final:true},{t:'Mom wants to think about it',final:true},{t:'Mom wants to think about it call',final:false}]);
  t('Talk: Safari-style repeats are kept once, never twice', w2.fin==='Mom wants to think about it' && w2.int==='call');
  t('Talk: nothing said, nothing added', JSON.stringify(TC.talkText([]))==='{"fin":"","int":""}' && TC.talkText([{t:'  ',final:true}]).fin==='');
  t('Talk: into empty Notes - a capital to start', TC.joinTalk('', 'mom wants to think about it')==='Mom wants to think about it');
  t('Talk: after a full stop - a space and a capital', TC.joinTalk('Called mom.', 'she will call back')==='Called mom. She will call back');
  t('Talk: mid-sentence - just a space', TC.joinTalk('Called mom', 'and dad')==='Called mom and dad');
  t('Talk: after a new line - a capital, no extra space', TC.joinTalk('Line one\n', 'next')==='Line one\nNext');
  t('Talk: what was typed before is never changed', TC.joinTalk('  Typed  text ', 'more').indexOf('  Typed  text ')===0);
  t('Talk: silence leaves Notes as it was', TC.joinTalk('Keep me', '   ')==='Keep me' && TC.joinTalk(null, null)==='');
  t('Talk: a blocked microphone says how to allow it', /microphone is blocked/i.test(TC.talkError('not-allowed')));
  t('Talk: every other problem gets a plain sentence', ['service-not-allowed','no-speech','audio-capture','network','language-not-supported','???',''].every(c=>/\w/.test(TC.talkError(c)) && !/undefined/.test(TC.talkError(c))));
}

/* SELENE 18/11/2026: "Cancelled" as an outcome; a notes log on the call list (each outreach attempt) */
{
  const HT=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8');
  t('Cancelled is its own outcome; "Rescheduled / Cancelled" stays as it is (no saved consult changes)', TC.OUTCOMES.indexOf('Cancelled')>=0 && TC.OUTCOMES.indexOf('Rescheduled / Cancelled')>=0);
  t('Cancelled is not a completed consult and not on the call list', TC.COMPLETED.indexOf('Cancelled')<0 && TC.NEEDS_FU.indexOf('Cancelled')<0 &&
    TC.action({id:'x', date:'2026-10-10', outcome:'Cancelled'}, '2026-10-20')===TC.action({id:'y', date:'2026-10-10', outcome:'Rescheduled / Cancelled'}, '2026-10-20'));
  const M=TC.monthStats([{id:'a', date:'2026-10-02', outcome:'Cancelled'}, {id:'b', date:'2026-10-03', outcome:'Rescheduled / Cancelled'}, {id:'c', date:'2026-10-04', outcome:'Started'}, {id:'d', date:'2026-10-05', outcome:'Cancelled'}], '2026-10', 10, '2026-10-20');
  t('the month counts Cancelled on its own line (of everyone booked), separate from Rescheduled', M.cancelled===2 && M.rescheduled===1 && M.completed===1 && M.scheduled===4 && /R\('Cancelled', m\.cancelled, m\.cancelledRate\)/.test(HT));
  t('the outcome picker shows Cancelled, with its own colour and a line on what it means', /o==='Cancelled'\?'Cancelled'/.test(HT) && /\.oc-Cancelled\{/.test(HT) && /Cancelled, with no new date/.test(HT));
  const r={id:'z', calls:[{at:'2026-11-17T15:00:00Z', by:'Selene', what:'📞 Called', note:'Left a voicemail', next:'2026-11-20'}, 'junk', {}]};
  TC.addCall(r, {at:'2026-11-18T10:00:00Z', by:'Selene', what:'📝 Note', note:'Mom will call back after payday', next:''});
  t('the call log keeps every attempt, newest last, junk dropped - never overwritten', r.calls.length===2 && r.calls[0].note==='Left a voicemail' && r.calls[1].what==='📝 Note');
  t('a call line: day, who, what, the note, the next date', TC.callLine(r.calls[0])==='17 Nov · Selene · 📞 Called: Left a voicemail (next 2026-11-20)');
  t('…the day is the practice\u2019s own day when it was saved (not world time)', TC.callLine({at:'2026-11-19T02:00:00Z', day:'2026-11-18', what:'📞 Called'})==='18 Nov · 📞 Called' && /day:t, by:myName\(\)/.test(HT));
  const many={id:'m'}; for(let i=0;i<230;i++) TC.addCall(many, {at:'2026-11-18', what:'📞 Called', note:'n'+i});
  t('at most 200 lines kept on one consult', many.calls.length===200 && many.calls[199].note==='n229');
  const csvOut=TC.csv([{id:'c1', date:'2026-11-10', name:'A Patient', outcome:'Pending', calls:r.calls}], '2026-11-20');
  t('the download carries the call log in its own last column', /17 Nov · Selene · 📞 Called: Left a voicemail \(next 2026-11-20\) \| 18 Nov · Selene · 📝 Note: Mom will call back after payday/.test(csvOut));
  t('the call list: "📝 Note" on every card, the latest note shown small, the rest one tap away', /B\('note','📝 Note','ghost'\)/.test(HT) && /callRow\(calls\[calls\.length-1\]\)/.test(HT) && /▸ All '\+calls\.length\+' notes/.test(HT));
  /* the cleaner card (Cory 19/11, "Perfect") */
  t('cleaner card: every action still one click on one row - the likely next step filled, the "no" pushed right', /i===0 \? 'main' : 'ghost'/.test(HT) && /B\(no\[0\], no\[1\], 'danger push'\)/.test(HT) && /\.fu \.btns \.push\{margin-left:auto\}/.test(HT));
  t('cleaner card: the repeated outcome badge is gone; every fact on one line; days waiting top right; the note one line, tap for all', !/ocBadge\(r\.outcome\)/.test(HT.slice(HT.indexOf('function fuCard'), HT.indexOf('function viewCalls'))) && /class="wait"/.test(HT) && /data-act="clamp"/.test(HT) && /if\(act==='clamp'\)\{ b\.classList\.toggle\('open'\); return; \}/.test(HT));
  t('every call-list action can take a note about the call - with the same 🎤 Talk, beside the box', /h\+=noteField\('callNote'/.test(HT) && /textarea id="f-'\+f\+'" data-talkbox/.test(HT) && /DLG\.rec\[t\.f\|\|'notes'\]=txt;/.test(HT));
  t('saving a call adds its line; "Add a note" alone changes nothing else and needs words', /TC\.addCall\(r, \{at:new Date\(\)\.toISOString\(\), day:t, by:myName\(\)\|\|myMail\(\), what:W/.test(HT) && /d\.err='Write or say the note first\.'/.test(HT));
  t('Save while talking waits for the last words', /if\(act==='fu-save'\)\{ if\(TALK\)\{ const d0=DLG; talkFinish\(\)\.then/.test(HT));
  t('the consult itself shows its whole call log under Notes', /function notesField\(\)\{ return noteField\('notes', 'Notes'\)\+callLogHTML\(DLG\.rec\); \}/.test(HT));
}

/* SELENE'S TARGETS (30/11/2026, via Heather) - made-up records only */
{ const recs=[
    {id:'1',office:'A',date:'2026-11-03',outcome:'Started',payer:'Private pay',sameDay:'Yes',startDate:'2026-11-03',tc:'X',rpi:'Yes',rpiDate:'2026-11-03',chart:'1'},
    {id:'2',office:'A',date:'2026-11-04',outcome:'Pending',payer:'Private pay',tc:'X',chart:'2',nextFU:'2026-11-20',calls:[{day:'2026-11-09',what:'📞 Called',next:'2026-11-20',at:'x'}]},
    {id:'3',office:'A',date:'2026-11-05',outcome:'No Show',payer:'Private pay',tc:'X',chart:'3'},
    {id:'4',office:'A',date:'2026-11-06',outcome:'Rescheduled / Cancelled',payer:'Private pay',tc:'X',chart:'4'},
    {id:'5',office:'A',date:'2026-11-07',outcome:'Observation',payer:'Private pay',tc:'X',chart:'5'},
    {id:'6',office:'A',date:'2026-11-08',outcome:'Pending',payer:'Medicaid',tc:'X',chart:'6'},
    {id:'7',office:'A',date:'2026-10-02',outcome:'Pending',payer:'Private pay',tc:'X',chart:'7',startDate:'2026-11-20',fuStatus:'Closed - started'}];
  const T=TC.targets(recs,'2026-11',10,'2026-11-30');
  t('slot fill: booked consults (a rescheduled one frees its slot) / available slots', T.slotFill.a===5 && T.slotFill.b===10 && T.slotFill.tone==='red');
  t('private-pay conversion: this month\u2019s private-pay exams (no Medicaid, no observation, no no-show) that started within 30 days', T.ppConv.b===2 && T.ppConv.a===1);
  t('...an October exam starting in November is not November\u2019s conversion (49 days later it isn\u2019t October\u2019s either)', TC.targets(recs,'2026-10',10,'2026-11-30').ppConv.a===0);
  t('same-day: eligible completed consults (private pay, not observation) that signed that day', T.sameDay.b===2 && T.sameDay.a===1);
  t('no-show: consults due by today, cancellations / reschedules left out', T.noShow.b===5 && T.noShow.a===1 && T.noShow.tone==='red');
  t('follow-up: due by today and done by its own due date - the call that SET a date doesn\u2019t complete it', T.fuOnTime.b===1 && T.fuOnTime.a===0);
  const R2=recs.map(r=>r.id==='2' ? Object.assign({}, r, {calls:r.calls.concat([{day:'2026-11-18',what:'📞 Called',next:'',at:'y'}])}) : r);
  t('...a call logged before the due date makes it on time; a note alone would not', TC.targets(R2,'2026-11',10,'2026-11-30').fuOnTime.a===1 &&
    TC.targets(recs.map(r=>r.id==='2' ? Object.assign({}, r, {calls:r.calls.concat([{day:'2026-11-18',what:'📝 Note',note:'x',at:'z'}])}) : r),'2026-11',10,'2026-11-30').fuOnTime.a===0);
  t('RIP per start: sales by sale date / every start by start date', T.ripPerStart.a===1 && T.ripPerStart.b===2 && T.ripPerStart.tone==='green');
  t('Selene\u2019s lines: green / yellow / red, compared as the whole percent shown', TC.targetTone('slotFill',0.846)==='green' && TC.targetTone('slotFill',0.70)==='yellow' && TC.targetTone('slotFill',0.694)==='red' &&
    TC.targetTone('noShow',0.08)==='green' && TC.targetTone('noShow',0.12)==='yellow' && TC.targetTone('noShow',0.126)==='red' && TC.targetTone('ppConv',null)==='');
  const HT=require('fs').readFileSync(require('path').join(__dirname,'..','v1','tc.html'),'utf8');
  t('the screen: six tiles with the colour AND the word, and how each is counted', /Are we on target\?/.test(HT) && /tchip '\+\(x\.tone\|\|'none'\)/.test(HT) && /How each number is counted/.test(HT));
  t('Numbers as pictures: each section has its chart and the table folded under "Show ..."', /function tTrend\(/.test(HT) && /function mixBar\(/.test(HT) && /function yearChart\(/.test(HT) && (HT.match(/<details class="more"><summary>Show /g)||[]).length>=4);
  t('a TC is a person: old consults saved under a mailbox\u2019s role name show, group and filter as the person behind its email', /const tcOf=r=>/.test(HT) && /ROLE_NAME=n=>/.test(HT) && !/r\.tc===tcFilter/.test(HT) && !/EVERY\.map\(r=>r\.tc\)/.test(HT));
  t('...and their photo where they have one (the shared dropdown shows it too)', /function tcFace\(/.test(HT) && /data-photo|attr\('photo'/.test(HT) && /phpk-av/.test(require('fs').readFileSync(require('path').join(__dirname,'..','v1','user.js'),'utf8'))); }
console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
