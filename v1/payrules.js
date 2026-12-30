/* PAYROLL - THE RULES behind payroll.html, kept apart so node can test them (test/payrules.test.js) and Admin can use
   them to hand out folder access. 01/11/2026, Heather: "We can go live with the payroll sheet."

   Everything here is Heather's own: her main sheet's offices and companies (in its order), who sends each one, each
   office's own columns, her pay periods (every other week, Sunday to Saturday, paid the Friday after - anchored on her
   sheet: pay period #20 was paid Sept 25, 2026; Heather 03/11: "the next pay period is Nov 1st - Nov 14th"), her due day (Tuesday by 2 pm Central; Monday when a holiday falls
   LATER that week - a Monday holiday keeps Tuesday, 22/10), and her sums (holiday pay $100 after the 90-day review,
   on call $50 a weekend, mileage at the IRS rate, reimbursements kept out of Total). */
(function(global){
  'use strict';

  /* In the order of her main sheet. by = who sends it; own = the office's own columns (typed by the office). */
  const BASE_OFFICES=[
    {k:'carlsbad',  n:'Carlsbad',   co:'Farnsworth Orthodontics, PLLC (Carlsbad)', by:'TC'},
    {k:'hobbs',     n:'Hobbs',      co:'Farnsworth Orthodontics Hobbs, PLLC', by:'office manager'},
    {k:'lubbock',   n:'Lubbock',    co:'Farnsworth Family Orthodontics, PLLC (Lubbock)', by:'clinic lead', own:[{k:'phone',n:'Phone'}]},
    {k:'clovis',    n:'Clovis',     co:'David Farnsworth Orthodontics, P.C.', by:'office manager', own:[{k:'sick',n:'Sick hrs',hrs:true}]},
    {k:'sanangelo', n:'San Angelo', co:'Farnsworth Orthodontics San Angelo, PLLC', by:'office manager', own:[{k:'dibs',n:'DIBS',each:'dibs'},{k:'pog',n:'POG'}]},
    {k:'zihua',     n:'Zihua Partners', co:'Zihua Partners', by:'whoever manages payroll', self:true},   // Heather fills it in herself (03/11); no fixed name on screen (Cory 01/12)
    {k:'mansfield', n:'Mansfield',  co:'Sunflower Orthodontics PLLC', by:'office manager'},
    {k:'crucesffo', n:'Cruces FFO', co:'Farnsworth Legacy – Farnsworth Orthodontics Las Cruces LLC', by:'TC'},
    {k:'cruceslco', n:'Cruces LCO', co:'Las Cruces Orthodontics – Farnsworth Orthodontics LLC', by:'office manager'}
  ];
  /* A NEW OFFICE (17/11/2026). Cory: "If another office is added it would have to add to the entire workflow" -
     "be very careful we don't mess anything up". The 9 above never change (their keys name every file). An office
     added in Admin -> Locations shows up in Payroll -> Settings as new; whoever manages payroll adds it there with its
     company name, and from then on it is in Payroll everywhere (its sheet, the combined sheet, who sends it, its
     folder and access) - kept in the shared list 'ph_pay_offices' {add:[{k, n, co, by}]}, never dropped on its own.
     Its key is 'x' + its name in letters and digits, so it can't take one of the 9's. */
  const SAFE_NAME=/^[^"*:<>?\/\\|#%]{1,60}$/;
  const BYS=['office manager', 'TC', 'clinic lead'];
  function keyFor(n){ return 'x' + String(n).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30); }
  function cleanOffices(rec){
    rec=(rec && typeof rec==='object') ? rec : {};
    const taken=new Set(BASE_OFFICES.map(o=>o.n.toLowerCase())), keys=new Set(BASE_OFFICES.map(o=>o.k)), add=[];
    (Array.isArray(rec.add) ? rec.add : []).forEach(o=>{
      const n=String((o && o.n) || '').trim(), k=String((o && o.k) || '');
      if(!n || !SAFE_NAME.test(n) || n.trim()!==n || /^\.|\.$/.test(n) || taken.has(n.toLowerCase())) return;
      if(k!==keyFor(n) || k.length<2 || keys.has(k)) return;
      taken.add(n.toLowerCase()); keys.add(k);
      add.push({k, n, co:String(o.co || n).trim().slice(0, 120) || n, by:BYS.indexOf(o.by)>=0 ? o.by : 'office manager'});
    });
    return {add};
  }
  let OFFICES=BASE_OFFICES.slice(), OFFEXTRA=cleanOffices(null);
  function setOffices(rec){
    OFFEXTRA=cleanOffices(rec);
    OFFICES=BASE_OFFICES.concat(OFFEXTRA.add);
    if(typeof api!=='undefined'){ api.OFFICES=OFFICES; api.OFF=Object.fromEntries(OFFICES.map(o=>[o.k, o])); api.OFFEXTRA=OFFEXTRA; }
    return OFFICES;
  }
  /* Offices in Admin -> Locations that Payroll doesn't have yet (names). */
  function newOffices(locNames){
    const have=new Set(OFFICES.map(o=>o.n.toLowerCase()));
    return (locNames || []).map(n=>String(n || '').trim()).filter((n, i, a)=>n && a.indexOf(n)===i && !have.has(n.toLowerCase()));
  }
  /* The office folders a sync must look at: every office Payroll has, AND every office folder access was ever given on
     (the record) - a folder never drops out of the sync just because a list didn't have it, so nobody's access is
     taken back that way. Heather's own folder is never one of them. */
  function syncOffices(base, record, priv){
    const out=OFFICES.map(o=>o.n);
    Object.keys(record || {}).forEach(p=>{ if(p.indexOf(base + '/')===0){ const n=p.slice(base.length + 1); if(n && n!==priv && !/[\/\\]/.test(n) && out.indexOf(n)<0) out.push(n); } });
    return out;
  }
  const OFF=Object.fromEntries(OFFICES.map(o=>[o.k,o]));
  const RATES={onCall:50, holiday:100, holidayHrs:8, mile:0.76, dibs:10};      // dibs: $ each - San Angelo types a count (17/11/2026)
  /* RATES THAT CHANGE (17/11/2026). Heather: the mileage rate says "change it here" but nothing could change it. Cory:
     "build rates". A change says which pay period it starts in (from = that pay period's first day); every pay period
     before it keeps the rate it was paid at. Kept in the shared list 'ph_pay_rates' {changes:[{id, from, r:{mile:0.7},
     at, by}]} - amounts only. Applied in order of their start (the later one wins when two start together). */
  const RATE_LIMITS={onCall:[0,2000], holiday:[0,5000], holidayHrs:[0,24], mile:[0,5], dibs:[0,1000]};
  /* THE MILEAGE RATE KEEPS TENTHS OF A CENT (30/12/2026): the IRS sets rates like 76.5 cents, and 0.765 was saved as 0.77 -
     too much on every mile. The other rates are whole cents. */
  const roundRate=(k,n)=>{ const f=k==='mile' ? 1000 : 100; return Math.round(n*f+1e-6)/f; };
  const perMile=v=>{ const n=roundRate('mile', num(v)); return '$'+(Math.abs(n*100-Math.round(n*100))>1e-6 ? n.toFixed(3) : n.toFixed(2)); };
  function cleanRates(x){
    const out=[]; ((x && Array.isArray(x.changes)) ? x.changes : []).forEach(c=>{
      if(!c || typeof c!=='object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(c.from||''))) return;
      const r={}; Object.keys(RATE_LIMITS).forEach(k=>{ const v=c.r && c.r[k]; if(v===undefined || v===null || v==='') return;
        const n=Number(v); if(isFinite(n) && n>=RATE_LIMITS[k][0] && n<=RATE_LIMITS[k][1]) r[k]=roundRate(k, n); });
      if(!Object.keys(r).length) return;
      out.push({id:String(c.id||('r'+out.length)).slice(0,40), from:c.from, r, at:String(c.at||'').slice(0,40), by:String(c.by||'').slice(0,120)});
    });
    return out.slice(-200).sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);    // sort is stable: same start keeps the order made
  }
  /* THE IRS MILEAGE RATES (30/12/2026). Heather: "We will use whatever the IRS rate is for each time it changes". So the
     official ones are here with the day they start, and nobody has to type them: IR-2026-155 / Notice 2027-2, 76.5 cents
     from January 1, 2027 (76 since July 1, 2026). A pay period is paid at ONE rate, so a new one starts with the first pay
     period that begins on or after its day - never above the IRS rate for a mile driven before it. Whoever manages payroll
     can still change it (Settings); the change that starts later wins. A new year with no rate here or in Settings yet:
     their board asks for it (payroll.html mileAsk). ADD THE NEXT ONE HERE when the IRS announces it. */
  const IRS_MILE=[{from:'2026-07-01', mile:0.76}, {from:'2027-01-01', mile:0.765}];
  function ratesOn(base, changes, day){
    const out=Object.assign({}, base||RATES);
    (changes||[]).forEach(c=>{ if(c && c.from<=day) Object.assign(out, c.r); });
    return out;
  }
  /* COMMUTER PAY (30/12/2026). Heather: "This is what I use per trip to a location" - her Office to Office Mileage Chart:
     round-trip miles between two offices x the mileage rate (the same one as every other mile, RATES.mile). It's a
     REIMBURSEMENT, never in Total: Business Travel & Mileage Reimbursement Policy, "The travel pay will now be a tax-free
     reimbursement ... the standard rate off the chart with no other reimbursements" - and her own #20 sheet had it there.
     0 = the two offices are too close for commuter pay (that policy: "within 15 miles"). A pair that isn't here has no
     miles yet: nothing is paid and Home-Brace asks for them - never a guess. Lubbock-Cruces LCO is 768 (her chart had 716
     one way round; Heather 30/12/2026: "I didn't even notice that mistake, it's 768").
     SHE CHANGES IT HERSELF (Cory: "remember scalable, so she should have the ability to change this in the future"):
     Payroll -> Settings -> Commuter pay. Like a rate, a change says which pay period it starts in and every one before it
     keeps what it was paid. Shared list 'ph_pay_miles' {changes:[{id, from, m:{'clovis|hobbs':264}, at, by}]} - offices
     and miles only. An office added later is in the chart by itself, with empty boxes. These are only the STARTING miles. */
  const MILES_FROM='2026-12-27';      // #2 of 2027, the first one no office had been entered for: the ones before keep what they were
  const pairKey=(a,b)=>[String(a),String(b)].sort().join('|');
  const MILES={'clovis|hobbs':264, 'carlsbad|clovis':368, 'clovis|cruceslco':590, 'clovis|crucesffo':598, 'clovis|mansfield':874, 'clovis|sanangelo':606, 'clovis|lubbock':188,
    'carlsbad|hobbs':142, 'cruceslco|hobbs':506, 'crucesffo|hobbs':514, 'hobbs|mansfield':762, 'hobbs|sanangelo':418, 'hobbs|lubbock':206,
    'carlsbad|cruceslco':422, 'carlsbad|crucesffo':412, 'carlsbad|mansfield':888, 'carlsbad|sanangelo':520, 'carlsbad|lubbock':346,
    'crucesffo|cruceslco':0, 'cruceslco|mansfield':1334, 'cruceslco|sanangelo':892, 'crucesffo|mansfield':1326, 'crucesffo|sanangelo':884, 'crucesffo|lubbock':724, 'cruceslco|lubbock':768,
    'mansfield|sanangelo':524, 'lubbock|mansfield':690, 'lubbock|sanangelo':432};
  const MILES_MAX=9999;
  function cleanMiles(x){
    const out=[]; ((x && Array.isArray(x.changes)) ? x.changes : []).forEach(c=>{
      if(!c || typeof c!=='object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(c.from||''))) return;
      const m={}; Object.keys(c.m && typeof c.m==='object' ? c.m : {}).slice(0,2000).forEach(k=>{ const q=k.split('|'), v=c.m[k], n=Number(v);
        if(q.length!==2 || !q[0] || !q[1] || q[0]===q[1] || v===null || v==='' || !isFinite(n) || n<0 || n>MILES_MAX) return;
        m[pairKey(q[0],q[1])]=Math.round(n*10)/10; });
      if(!Object.keys(m).length) return;
      out.push({id:String(c.id||('m'+out.length)).slice(0,40), from:c.from, m, at:String(c.at||'').slice(0,40), by:String(c.by||'').slice(0,120)});
    });
    return out.slice(-400).sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);    // stable: same start keeps the order made
  }
  function milesOn(changes, day){
    const out=Object.assign({}, MILES);
    (changes||[]).forEach(c=>{ if(c && c.from<=day) Object.assign(out, c.m); });
    return out;
  }
  /* Until Heather keeps her own list in Settings. */
  /* PAID HOLIDAYS, WORKED OUT EVERY YEAR (17/11/2026). The list used to be typed in and stopped at Christmas 2027 - from
     2028 holiday pay would quietly have gone missing. Cory: "Everything we build needs to be scalable". The six paid
     holidays by their rule - New Year's Day, Memorial Day (last Monday of May), Independence Day, Labor Day (first
     Monday of September), Thanksgiving (fourth Thursday of November), Christmas. PAID ON THE ACTUAL DAY (Heather,
     17/11/2026: "We pay the Holiday no matter what day it falls on. It would be ideal for Home Brace to pay it out on
     the actual day") - July 4 is July 4 even on a Saturday, for the pay AND for the "sheets due Monday" week. (Pay
     periods run Sunday to Saturday, so the Friday-before / Monday-after dates typed in before were always in the same
     pay period anyway.) Years 2026 to two years ahead of today; no list to keep up to date. */
  function iso(dt){ return dt.toISOString().slice(0, 10); }
  function nthDay(y, m, wd, n){ const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return iso(new Date(Date.UTC(y, m - 1, 1 + ((wd - first + 7) % 7) + (n - 1) * 7))); }
  function lastDay(y, m, wd){ const last = new Date(Date.UTC(y, m, 0)); return iso(new Date(Date.UTC(y, m - 1, last.getUTCDate() - ((last.getUTCDay() - wd + 7) % 7)))); }
  function fixed(y, m, d, n){ return {d:iso(new Date(Date.UTC(y, m - 1, d))), n}; }
  function holidaysFor(y){
    return [fixed(y, 1, 1, 'New Year’s Day'), {d:lastDay(y, 5, 1), n:'Memorial Day'}, fixed(y, 7, 4, 'Independence Day'),
            {d:nthDay(y, 9, 1, 1), n:'Labor Day'}, {d:nthDay(y, 11, 4, 4), n:'Thanksgiving'}, fixed(y, 12, 25, 'Christmas')];
  }
  function holidaysThrough(toYear){ let out = []; for(let y = 2026; y <= toYear; y++) out = out.concat(holidaysFor(y)); return out.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); }
  /* HEATHER CAN CHANGE THEM (17/11/2026). Cory: "its never very scalable to just do a few years and give nobody the
     ability to modify or change things." Payroll -> Settings: take a holiday off (the practice doesn't pay it that
     year), or add a paid day (the day after Thanksgiving; a holiday moved = one taken off + one added). Kept in the
     shared list 'ph_pay_holidays' {off:[date], add:[{d, n}]} - dates and names only - so every sheet and reminder
     follows, not only Heather's. Everything else keeps coming from the rule, year after year. */
  const DAY=/^\d{4}-\d{2}-\d{2}$/;
  function cleanEdits(ed){
    ed=(ed && typeof ed==='object') ? ed : {};
    const off=[...new Set((Array.isArray(ed.off) ? ed.off : []).map(String).filter(d=>DAY.test(d)))].sort();
    const seen={}, add=(Array.isArray(ed.add) ? ed.add : []).filter(h=>h && DAY.test(String(h.d)) && !seen[h.d] && (seen[h.d]=1))
      .map(h=>({d:String(h.d), n:String(h.n||'').trim().slice(0, 60) || 'Paid holiday'})).sort((a, b)=>a.d < b.d ? -1 : 1);
    return {off, add};
  }
  function withEdits(list, ed){
    ed=cleanEdits(ed);
    const kept=list.filter(h=>ed.off.indexOf(h.d) < 0);
    return kept.concat(ed.add.filter(a=>!kept.some(h=>h.d===a.d)).map(a=>({d:a.d, n:a.n, added:true})))
      .sort((a, b)=>a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }
  let EDITS=cleanEdits(null);
  let HOLIDAYS=holidaysThrough(new Date().getFullYear() + 2);
  function setHolidayEdits(ed){
    EDITS=cleanEdits(ed);
    HOLIDAYS=withEdits(holidaysThrough(new Date().getFullYear() + 2), EDITS);
    api.HOLIDAYS=HOLIDAYS; api.EDITS=EDITS;
    return HOLIDAYS;
  }
  /* The holiday(s) in a stretch of days. Two can share a pay period (Christmas and New Year's Day, December 2028): then
     one entry for both - name "Christmas + New Year’s Day", ds = both dates - and each is paid. */
  function holIn(holidays, start, end){
    const hs = (holidays || HOLIDAYS).filter(h => h.d >= start && h.d <= end);
    return !hs.length ? null : hs.length === 1 ? hs[0] : {d:hs[0].d, n:hs.map(h => h.n).join(' + '), ds:hs.map(h => h.d)};
  }
  const holDates=hol => !hol ? [] : (hol.ds || [hol.d]);

  /* ---------- dates: 'YYYY-MM-DD' strings ---------- */
  const pad=n=>String(n).padStart(2,'0');
  const addDays=(iso,d)=>{ const t=new Date(iso+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+d); return t.toISOString().slice(0,10); };
  const dow=iso=>new Date(iso+'T12:00:00Z').getUTCDay();
  const days=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);
  const todayISO=d=>{ d=d||new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
  function workdayBefore(d){ let x=addDays(d,-1); while(dow(x)===0 || dow(x)===6) x=addDays(x,-1); return x; }

  /* ---------- pay periods ----------
     Absolute index i: i=0 is the period paid on ANCHOR (Sept 25, 2026). Each one's number is its place among the pay
     dates of its pay date's YEAR - #1 is the first Friday paid in January - so #20 of 2026 is i=0, and 2027 starts
     again at #1. Its key, 'YYYY-NN', names its files (sheet_2026-23.json). */
  const ANCHOR='2026-09-25';
  /* The first pay period on Home-Brace (Heather: go live with #24, Nov 1-14). Nothing before it is expected - no sheet,
     no reminder, no "late" - those were done the old way. */
  const FIRST='2026-24';
  const payOf=i=>addDays(ANCHOR, i*14);
  function numberOf(pay){
    // pay dates of that year before this one: step back 14 days while still in the same year
    let n=1, x=addDays(pay,-14); while(x.slice(0,4)===pay.slice(0,4)){ n++; x=addDays(x,-14); }
    return n;
  }
  function period(i, holidays){
    holidays=holidays||HOLIDAYS;      // the current list, Heather's changes included (setHolidayEdits)
    const pay=payOf(i), end=addDays(pay,-6), start=addDays(end,-13), n=numberOf(pay), year=+pay.slice(0,4);   // Sunday to Saturday
    const mon=addDays(end,2), dueHol=holidays.find(h=>h.d>mon && h.d<=addDays(end,6))||null, due=dueHol?mon:addDays(end,3);
    return {i, n, year, key:year+'-'+pad(n), start, w1end:addDays(start,6), w2start:addDays(start,7), end, pay, due, dueAt:due+'T14:00', dueHol,
            hol:holIn(holidays, start, end)};
  }
  /* The period whose sheet is being filled in: the one that ended most recently (its due day and pay day come after). */
  function currentIndex(today){ const i=Math.floor(days(addDays(ANCHOR,-6), today)/14); return days(addDays(payOf(i),-6), today)>0 ? i : i-1; }
  const indexOfKey=key=>{ const m=/^(\d{4})-(\d{2})$/.exec(String(key||'')); if(!m) return null;
    for(let i=currentIndex(m[1]+'-12-31')+1; i>-500; i--){ const p=period(i); if(p.key===key) return i; if(p.year<+m[1]) return null; } return null; };

  /* ---------- people ---------- */
  /* FULL TIME OR PART TIME (07/12/2026, Heather via Cory: "full time people become eligible for Holiday Bonus at 90 days
     and part time people become eligible at the one year mark"; Employee Handbook 5.4: $100 for each paid holiday after
     one year, full time after 90 days; 1.x: full time = more than 20 hours a week). p.emp = [{from, pt}] - from = the
     first day of the pay period the choice starts with ('' = from their first day), pt = part time. Nothing saved =
     full time, as before. Like a rate change, a pay period before the change keeps what it was paid. */
  const HOL_WAIT={full:'90 days', part:'1 year'};
  const addYears=(iso,n)=>{ const t=new Date(iso+'T00:00:00Z'); t.setUTCFullYear(t.getUTCFullYear()+n); return t.toISOString().slice(0,10); };
  function cleanEmp(list){
    const out=[]; (Array.isArray(list) ? list : []).forEach(e=>{
      if(!e || typeof e!=='object') return; const from=String(e.from||'');
      if(from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) return;
      const i=out.findIndex(x=>x.from===from), v={from, pt:!!e.pt}; if(i>=0) out[i]=v; else out.push(v); });
    return out.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0).slice(-50);
  }
  // Part time in the pay period that starts on `day`? The last choice made from that day back; none = full time.
  function ptOn(p, day){ let pt=false; cleanEmp(p && p.emp).forEach(e=>{ if(!e.from || e.from<=day) pt=e.pt; }); return pt; }
  // The same list with a choice starting at `from` (the same start replaced); unchanged when that's already the case.
  function setEmp(list, from, pt){
    const cur=cleanEmp(list); if(ptOn({emp:cur}, from || '0000-00-00')===!!pt && !cur.some(e=>e.from>(from||''))) return cur;
    return cleanEmp(cur.filter(e=>!(e.from>(from||''))).concat([{from:from||'', pt:!!pt}]));
  }
  const eligibleOn=(start,pt)=>start ? (pt ? addYears(start,1) : addDays(start,90)) : '';
  const eligible=(start,d,pt)=>!!start && eligibleOn(start,pt)<=d;

  /* ---------- the sums: one rule for every row ----------
     p = the person {start, holHrs, emp}; x = their row on the office's sheet; cols = Heather's own columns for them
     {goal, tcom, extra}; bonus = their pay-period bonus amount (Heather's Settings). */
  const num=v=>{ const n=parseFloat(v); return isFinite(n)?n:0; };
  const r2=n=>Math.round(n*100)/100;
  const cutVal=x=>(x.cut!==undefined && x.cut!=='') ? x.cut : (x.pct||'');
  const cutBy=x=>x.cutBy||'pct';
  const otOK=(x,w)=>x['ot'+w]!==undefined ? !!x['ot'+w] : !!x.ot;
  function calc(p, x, per, rates, bonus, cols){
    rates=rates||RATES; cols=cols||{}; x=x||{};
    const w1=num(x.w1), w2=num(x.w2), ot1=Math.max(0,w1-40), ot2=Math.max(0,w2-40), b=num(bonus), cut=num(cutVal(x));
    const ppb=x.bonus==='none' ? 0 : x.bonus==='partial' ? r2(Math.max(0, cutBy(x)==='usd' ? b-cut : b*(1-cut/100))) : b;
    const pt=ptOn(p, per.start), holN=holDates(per.hol).filter(d=>eligible(p.start, d, pt)).length, hol=!p.holHrs?holN*rates.holiday:0, holH=p.holHrs?holN*rates.holidayHrs:0;
    const oc=num(x.oncall)*rates.onCall, own=r2(num(x.phone)+num(x.dibs)*num(rates.dibs==null ? RATES.dibs : rates.dibs)+num(x.pog)), extra=r2(num(cols.extra)+num(x.exc)+num(x.spb));   // spb: the office's special bonus (payroll.html SPECIAL_LIVE)
    return {hours:w1+w2, reg:r2(w1+w2-ot1-ot2), ot1:r2(ot1), ot2:r2(ot2), ppb, pto:num(x.pto), sick:num(x.sick), hol, holH, oc,
            goal:num(cols.goal), tcom:num(cols.tcom), own, extra, exc:num(x.exc), reimb:r2((num(x.mkt)+num(x.oth))*rates.mile+num(x.radd)+num(x.cpay)),   // + reimbursements from Add to payroll (x.radd), out of Total (23/11/2026, Heather: reimbursements in Add to payroll)
            total:r2(ppb+num(cols.goal)+num(cols.tcom)+hol+oc+own+extra)};
  }

  /* COMMUTES IN WORDS (hc389, 30/12/2026). Heather: an office's commutes never reached her main sheet. x = a row (com =
     round trips, comTo = the office gone to) -> {n, to, short, long}, or null when there are none. The money: commutePay. */
  function commutes(x){
    const n=num(x && x.com); if(!(n>0)) return null;
    const to=String((x && x.comTo)||'').trim(), one=n===1;
    return {n, to, short:n+(one?' commute':' commutes')+(to?' · '+to:''), long:n+(one?' round trip':' round trips')+(to?' to '+to:'')};
  }
  /* WHAT A ROW'S COMMUTES PAY (see MILES). from = the key of the office whose sheet it is, miles = milesOn(...), rate = $ a
     mile, offices = OFFICES. -> null (no commutes), or {n, to, short, long, toKey, miles, rate, each, amt, why}: each = one
     round trip, amt = all of them. why = '' paid, 'close' no commuter pay between those two (0 miles), 'where' no office
     picked, 'miles' the chart has none for the two - then amt is 0 and whoever manages payroll is told. */
  function commutePay(x, from, miles, rate, offices){
    const c=commutes(x); if(!c) return null;
    const o=(offices||OFFICES).find(q=>q.n===c.to), out=Object.assign(c, {toKey:o ? o.k : '', miles:null, rate:num(rate), each:0, amt:0, why:''});
    if(!c.to || !o || o.k===from){ out.why='where'; return out; }
    const m=(miles||{})[pairKey(from, o.k)];
    if(m===undefined || m===null){ out.why='miles'; return out; }
    out.miles=num(m); if(!(out.miles>0)){ out.why='close'; return out; }
    out.each=r2(out.miles*out.rate); out.amt=r2(out.each*c.n);
    return out;
  }

  /* ---------- who may open which payroll folder (Admin hands these out: docs.js paySync) ----------
     roster: [{email, teams, name}]; roleOf(teams) -> 'write' (manages payroll: everything), 'read' (sees everything),
     '' (neither); senders: {office name: [email]} (Heather's "Who sends each office's sheet", ph_pay_senders).
     -> {want: {folder path: {email: role}}, noEmail: [name]}. Managers get the payroll folder and every office's; a
     sender gets their own office's folder only; the Heather folder is never in it (it inherits the managers). */
  function wanted(base, roster, roleOf, senders, offices){
    offices=offices||OFFICES.map(o=>o.n); senders=senders||{};
    const want={}, noEmail=[], put=(path, em, role)=>{ want[path]=want[path]||{}; if(want[path][em]!=='write') want[path][em]=role; };
    want[base]={};
    offices.forEach(o=>{ want[base+'/'+o]={}; });
    (roster||[]).forEach(person=>{
      const role=roleOf(person.teams||[]); if(!role) return;
      const em=String(person.email||'').trim().toLowerCase();
      if(!em){ noEmail.push(person.name); return; }
      put(base, em, role); offices.forEach(o=>put(base+'/'+o, em, role));
    });
    Object.keys(senders).forEach(o=>{
      if(offices.indexOf(o)<0) return;                         // an office payroll doesn't have: nothing to give
      if(OFFICES.some(x=>x.n===o && x.self)) return;           // Zihua Partners: nobody sends it, so nobody is given it
      (senders[o]||[]).forEach(e=>{ const em=String(e||'').trim().toLowerCase(); if(em) put(base+'/'+o, em, 'write'); });
    });
    return {want, noEmail};
  }

  /* Someone taken off the team list stops sending (21/11/2026, code review): their email comes off every office's list
     in 'ph_pay_senders', so the folder sync takes their office folder back. rec = that list -> {rec: a copy without
     them, from: [office names]}, or null when they weren't on it (nothing to write). Nobody else is touched. */
  function dropSender(rec, em){
    em=String(em||'').trim().toLowerCase();
    if(!em || !rec || typeof rec!=='object' || !rec.offices || typeof rec.offices!=='object') return null;
    const offices={}, from=[];
    Object.keys(rec.offices).forEach(o=>{ const l=rec.offices[o];
      if(!Array.isArray(l)){ offices[o]=l; return; }
      const kept=l.filter(e=>String(e||'').trim().toLowerCase()!==em);
      if(kept.length!==l.length) from.push(o);
      offices[o]=kept; });
    return from.length ? {rec:Object.assign({}, rec, {offices}), from} : null;
  }

  /* DOWNLOAD FOR GUSTO (11/12/2026). Cory: "give Heather the ability to download the Payroll in format for Gusto so she
     can automatically upload". The columns are Gusto's own "Import payroll data" file, in its order; one file per Gusto
     company. Heather 11/12: "ER hours equal 1 per patient seen and are regular hours"; "leave doctors out". Gusto has one
     bonus column, so it gets the row's Total (the Excel download's Total); personal_note stays empty (Gusto prints it on
     the pay stub). worker_code = the staff list's Employee ID (Cory: "are you sure we don't have employee id somewhere?"
     - the list's IDs ARE Gusto's codes); Admin -> People's Employee ID wins (rosterView empAdmin).
     NEVER A 0 (18/12/2026, a payroll user after entering payroll: "it puts "0" if there is not other value. I erased all the
     zeros and left the box blank instead and it fixed the issue"): a column with nothing in it is left blank. */
  const GUSTO_COLS=['last_name','first_name','title','worker_code','regular_hours','overtime_hours','double_overtime_hours',
    'missed_break_hours','holiday_hours','vacation_hours','sick_hours','bonus','commission','paycheck_tips','cash_tips',
    'correction_payment','reimbursement','personal_note'];
  function gustoRow(p, c, code){
    const h=v=>r2(num(v)) || '', m=h;                      // 0 (or what rounds to 0) -> an empty cell
    const v={last_name:String(p.last||'').trim(), first_name:String(p.first||'').trim(), title:'', worker_code:String(code||'').trim(),
      regular_hours:h(num(c.reg)+num(c.ers)), overtime_hours:h(num(c.ot1)+num(c.ot2)), double_overtime_hours:'', missed_break_hours:'',
      holiday_hours:h(c.holH), vacation_hours:h(c.pto), sick_hours:h(c.sick), bonus:m(c.total), commission:'', paycheck_tips:'',
      cash_tips:'', correction_payment:'', reimbursement:h(c.reimb), personal_note:''};
    return GUSTO_COLS.map(k=>v[k]);
  }
  const gustoCell=v=>{ if(typeof v!=='number' && /^[=+\-@]/.test(String(v==null?'':v))) v="'"+v;
    v=String(v==null?'':v); return /[",\r\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
  /* Gusto's own file: no BOM, CRLF, a last CRLF */
  const gustoCsv=rows=>[GUSTO_COLS].concat(rows||[]).map(r=>r.map(gustoCell).join(',')).join('\r\n')+'\r\n';
  const gLow=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
  /* every way a name is written: "first last", and "nickname last" when there is one in quotes or brackets; a leading Dr. dropped */
  function gustoNames(raw){
    raw=String(raw||''); const nick=((raw.match(/"([^"]*)"/)||raw.match(/\(([^)]*)\)/)||[])[1]||'').trim();
    const b=gLow(raw.replace(/"[^"]*"|\([^)]*\)/g,' ').replace(/^\s*dr\.?\s+/i,'')).split(' ').filter(Boolean);
    return b.length ? [b[0]+' '+b.slice(1).join(' ')].concat(nick ? [gLow(nick)+' '+b.slice(1).join(' ')] : []) : [];
  }
  const sameName=(p, r)=>{ const mine=gustoNames((p && p.first || '')+' '+(p && p.last || '')), t=gustoNames(r.name).concat(r._was ? gustoNames(r._was) : []); return mine.some(m=>t.indexOf(m)>=0); };
  /* The staff list rows that can be this payroll person: the same email, else the same name (the one from before a change too). */
  function teamRows(p, roster){
    const list=(roster||[]).filter(r=>r && typeof r==='object'), em=String(p && p.email || '').trim().toLowerCase();
    const hit=em ? list.filter(r=>String(r.email||'').trim().toLowerCase()===em) : [];
    return hit.length ? hit : list.filter(r=>sameName(p, r));
  }
  /* ADMIN -> PEOPLE AND PAYROLL ARE LINKED (30/12/2026, Heather: "when I remove someone from Home brace they do not
     automatically get removed from payroll ... if I update someone's name on the admin side, it does not update on the
     payroll side"). Payroll keeps its own list (bonus, start date, hours - private); WHO someone is comes from Admin.
     teamRow = their one row there (two could be them = nobody: never a guess). */
  const teamRow=(p, roster)=>{ const h=teamRows(p, roster); return h.length===1 ? h[0] : null; };
  /* Taken off in Admin: {on: the day ('' = from before the day was kept), row}. null = still there, or never was. */
  function leftRow(p, roster, left){
    if(teamRows(p, roster).length) return null;            // removed and added again = still here
    const h=teamRows(p, left).map(r=>({row:r, on:/^\d{4}-\d{2}-\d{2}$/.test(r._left||'') ? r._left : ''})).sort((a,b)=>b.on.localeCompare(a.on));
    return h[0] || null;
  }
  /* The name to show: Payroll's own, with what Admin changed on top. Payroll splits a name its own way ("Mary Ann" +
     "Smith") and may hold a nickname ("Ana (Annie)"): both stay as they are unless Admin changed that part. */
  function shownName(f0, l0, r){
    if(!r || !r._was) return {first:f0, last:l0};
    const W=s=>String(s||'').split(' ').filter(Boolean), low=s=>String(s||'').trim().toLowerCase(), eq=(a,b)=>a.length===b.length && a.every((w,i)=>low(w)===low(b[i]));
    const bits=raw=>{ raw=String(raw||''); const nick=((raw.match(/"([^"]*)"/)||raw.match(/\(([^)]*)\)/)||[])[1]||'').trim();
      return {nick, w:W(raw.replace(/"[^"]*"|\([^)]*\)/g,' ').replace(/^\s*dr\.?\s+/i,'').replace(/\s+/g,' '))}; };
    const was=bits(r._was), now=bits(r.name), own=bits(f0), F=own.w, L=W(l0), n=now.w; let first=own.w.join(' '), last=l0, moved=false;
    if(eq(was.w, F.concat(L)) && n.length>F.length && eq(n.slice(0,F.length), F)) last=n.slice(F.length).join(' ');          // only the last name changed
    else if(eq(was.w, F.concat(L)) && L.length && n.length>L.length && eq(n.slice(-L.length), L)){ first=n.slice(0,-L.length).join(' '); moved=true; }   // only the first
    else { if(low(n[0])!==low(was.w[0])){ first=n[0]||''; moved=true; } if(low(n.slice(1).join(' '))!==low(was.w.slice(1).join(' '))) last=n.slice(1).join(' '); }
    if(!moved && !(own.nick && low(now.nick)!==low(was.nick))) first=f0;
    else if(own.nick && now.nick) first+=/"/.test(f0) ? ' "'+now.nick+'"' : ' ('+now.nick+')';
    return {first, last};
  }
  /* The staff list row for a payroll person: by email, else by name (one match only - never a guess between two). */
  function gustoCode(p, roster){
    const hit=teamRows(p, roster);
    if(hit.length>1) return {why:'two'};
    if(!hit.length) return {why:'none'};
    const r=hit[0], code=String(typeof r.empAdmin==='string' ? r.empAdmin : (r.empId||'')).trim();
    return code ? {code, row:r} : {why:'noid', row:r};
  }
  /* "Farnsworth Orthodontics, P.C. (Clovis)" + pay day -> "farnsworth-orthodontics-p-c-clovis-timesheet-2026-12-18.csv" (Gusto's style) */
  const gustoName=(cos, pay)=>(cos||[]).map(c=>String(c||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')).filter(Boolean).join('-')+'-timesheet-'+pay+'.csv';

  const api={OFFICES, OFF, OFFEXTRA, BASE_OFFICES, BYS, keyFor, cleanOffices, setOffices, newOffices, syncOffices, OFF_KEY:'ph_pay_offices', SAFE_NAME, RATES, RATE_LIMITS, IRS_MILE, roundRate, perMile, RATE_KEY:'ph_pay_rates', cleanRates, ratesOn, MILES, MILES_FROM, MILES_MAX, MILES_KEY:'ph_pay_miles', pairKey, cleanMiles, milesOn, HOLIDAYS, EDITS, holidaysFor, holidaysThrough, holIn, holDates, cleanEdits, withEdits, setHolidayEdits, HOL_KEY:'ph_pay_holidays', ANCHOR, FIRST, addDays, dow, days, todayISO, workdayBefore, payOf, numberOf, period, currentIndex, indexOfKey,
    eligibleOn, eligible, HOL_WAIT, addYears, cleanEmp, ptOn, setEmp, num, r2, cutVal, cutBy, otOK, calc, commutes, commutePay, wanted, dropSender, GUSTO_COLS, gustoRow, gustoCsv, gustoCode, gustoName, gustoNames, teamRow, leftRow, shownName, sameName};
  global.PAYRULES=api;
  if(typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window!=='undefined' ? window : globalThis);
