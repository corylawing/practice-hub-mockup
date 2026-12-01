/* DEVELOPMENT OBJECTIVES (01/12/2026). Cory: "With Tasks some (Heather) should be able to assign Development Objectives,
   which when assigned the user has it on their home and can say what have they done (so all the items they did to do it).
   Heather can add items (mini objectives within the objectives). Then people can see these things (like doctors what
   their Operations Manager Heather is assigning)". His choices (01/12): who sees = the person, whoever gave it, and anyone
   Heather allows in Teams & Access; who ticks = the person ticks the mini objectives, the giver can undo and marks the
   whole objective Achieved.

   WHO CAN DO WHAT - the "Development objectives" column of Admin -> Teams & Access (Heather's choice):
     none   = sees only their own objectives (and works on them)
     view   = also sees everyone's objectives and how they're going (Doctors, to start)
     edit   = can give objectives, and changes the ones they gave
     manage = all of that for every objective in the practice

   THE RECORD - one shared row, ph_objectives: {v:1, o:{<id>: objective}}
     objective = {id, title, why, aim:'YYYY-MM-DD'|'', by:<giver's key>, byName, at:<ISO given>, to:<person key>, toName,
                  items:[{id, t, at, by, d:<ISO ticked>|'', dBy, gone:<ISO>|''}],
                  log:[{id, at, by, byName, t, item:<item id>|''}],
                  achieved:<ISO>|'', achievedBy, closed:<ISO>|'', edited:<ISO>|''}
     One person per objective: giving the same one to three people makes three, so each has their own ticks and story.
     A person's key is the one Tasks uses (their email, else 'name:<their name>').
   NOTHING IS DELETED. A mini objective taken off is marked gone (only before it's ticked); an objective taken back is
   marked closed and can be reopened. No patient details: this is the shared list, not a locked folder.

   Rules only, no page code, so node tests can run them (test/objectives.test.js). tasks.html has the Objectives tab;
   Home shows "Your development objectives"; user.js has the permission's starting values. */
(function(global){
  'use strict';
  const KEY='ph_objectives';
  const MAX_TITLE=140, MAX_WHY=1500, MAX_ITEM=200, MAX_ITEMS=30, MAX_LOG_T=600, MAX_LOG=300, MAX_OBJ=2000;
  const RANK={none:0, view:1, add:2, edit:3, manage:4};

  const lc=s=>String(s==null?'':s).toLowerCase().trim();
  const line=(v,n)=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n);
  const text=(v,n)=>String(v==null?'':v).replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim().slice(0,n);
  const iso=s=>(typeof s==='string' && s && !isNaN(Date.parse(s))) ? s.slice(0,40) : '';
  const p2=n=>String(n).padStart(2,'0');
  function dayOf(d){ d=d instanceof Date ? d : new Date(d); return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); }
  const isDay=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && dayOf(new Date(s+'T12:00:00'))===s;
  function addMonths(day, n){ const d=new Date(day+'T12:00:00'), want=d.getMonth()+n; d.setMonth(want); if(((want%12)+12)%12!==d.getMonth()) d.setDate(0); return dayOf(d); }
  let SEQ=0;
  const newId=(now, p)=>(p||'o')+(now instanceof Date ? now : new Date()).getTime().toString(36)+(++SEQ).toString(36)+Math.random().toString(36).slice(2,6);

  /* ---------- cleaning what comes back from the shared row ---------- */
  function cleanItem(x){
    if(!x || typeof x!=='object') return null; const t=line(x.t, MAX_ITEM); if(!t) return null;
    return {id:line(x.id,40)||newId(new Date(),'i'), t, at:iso(x.at), by:lc(x.by).slice(0,160), d:iso(x.d), dBy:lc(x.dBy).slice(0,160), gone:iso(x.gone)};
  }
  function cleanLog(x){
    if(!x || typeof x!=='object') return null; const t=text(x.t, MAX_LOG_T); if(!t || !iso(x.at)) return null;
    return {id:line(x.id,40)||newId(new Date(),'l'), at:iso(x.at), by:lc(x.by).slice(0,160), byName:line(x.byName,80), t, item:line(x.item,40)};
  }
  function cleanObj(o){
    if(!o || typeof o!=='object') return null;
    const title=line(o.title, MAX_TITLE), to=lc(o.to).slice(0,160); if(!title || !to) return null;
    const items=(Array.isArray(o.items) ? o.items : []).map(cleanItem).filter(Boolean).slice(0, MAX_ITEMS*2);
    const log=(Array.isArray(o.log) ? o.log : []).map(cleanLog).filter(Boolean).slice(-MAX_LOG);
    return {id:line(o.id,40), title, why:text(o.why, MAX_WHY), aim:isDay(o.aim) ? o.aim : '', by:lc(o.by).slice(0,160), byName:line(o.byName,80),
      at:iso(o.at), to, toName:line(o.toName,80), items, log, achieved:iso(o.achieved), achievedBy:lc(o.achievedBy).slice(0,160),
      closed:iso(o.closed), edited:iso(o.edited)};
  }
  function cleanRecord(r){
    const out={v:1, o:{}}; const src=r && typeof r==='object' && r.o && typeof r.o==='object' ? r.o : {};
    Object.keys(src).slice(0, MAX_OBJ).forEach(k=>{ const o=cleanObj(Object.assign({}, src[k], {id:src[k] && src[k].id || k})); if(o && o.id) out.o[o.id]=o; });
    return out;
  }

  /* ---------- who ---------- */
  const has=(keys, k)=>!!k && (keys||[]).map(lc).indexOf(lc(k))>=0;
  const isPerson=(o, keys)=>!!o && has(keys, o.to);
  const isGiver=(o, keys)=>!!o && has(keys, o.by);
  const atLeast=(level, l)=>(RANK[level]||0)>=RANK[l];
  /* who sees an objective: the person, whoever gave it, and anyone with See or more in the column */
  const canSee=(o, keys, level)=>isPerson(o, keys) || isGiver(o, keys) || atLeast(level, 'view');
  const canGive=level=>atLeast(level, 'edit');
  /* who changes it (adds mini objectives, unticks, marks it Achieved, takes it back): the giver, or Everything */
  const canRun=(o, keys, level)=>!!o && ((isGiver(o, keys) && atLeast(level, 'edit')) || atLeast(level, 'manage'));
  /* who ticks a mini objective: the person only (the giver can take a tick back - canRun) */
  const canTick=(o, keys)=>isPerson(o, keys) && !o.closed && !o.achieved;
  /* who adds a mini objective (01/12/2026, Cory: "Mini objectives are good, but also for other person to add right"): the
     giver, and the person working on it - their own steps; who takes one off before it's ticked: the giver any, the person
     only the ones they added */
  const canAddItem=(o, keys, level)=>!!o && !o.closed && !o.achieved && (isPerson(o, keys) || canRun(o, keys, level));
  const canDropItem=(o, it, keys, level)=>!!o && !!it && !it.d && !it.gone && !o.closed && !o.achieved && (canRun(o, keys, level) || (isPerson(o, keys) && has(keys, it.by)));
  /* who writes "what I did": the person; the giver (or Everything) can add a note too - it shows with their name */
  const canWrite=(o, keys, level)=>!o.closed && (isPerson(o, keys) || canRun(o, keys, level));

  /* ---------- reading ---------- */
  const liveItems=o=>(o.items||[]).filter(x=>!x.gone);
  function progress(o){ const it=liveItems(o), done=it.filter(x=>x.d).length; return {done, total:it.length, pct:it.length ? Math.round(100*done/it.length) : (o.achieved ? 100 : 0)}; }
  /* the last thing that happened on it (a tick, a "what I did", given) */
  function lastAt(o){ let a=o.at||''; (o.log||[]).forEach(x=>{ if(x.at>a) a=x.at; }); (o.items||[]).forEach(x=>{ if(x.d>a) a=x.d; }); if(o.achieved>a) a=o.achieved; return a; }
  /* the state for a chip: achieved / closed / late (past the aim day) / soon (within 14 days) / ok / none (no aim day) */
  function state(o, today){
    if(o.closed) return 'closed'; if(o.achieved) return 'achieved'; if(!o.aim) return 'none';
    if(o.aim<today) return 'late'; const d=(new Date(o.aim+'T12:00:00')-new Date(today+'T12:00:00'))/864e5; return d<=14 ? 'soon' : 'ok';
  }
  /* what this person sees, sorted: mine (open, then achieved), gave (I gave, open), others (everyone else's I'm allowed),
     done (achieved / taken back, for "Show finished") */
  function view(rec, keys, level){
    const all=Object.values((rec && rec.o)||{}).filter(o=>canSee(o, keys, level));
    const open=o=>!o.closed && !o.achieved, byLast=(a,b)=>lastAt(b).localeCompare(lastAt(a));
    return {
      mine:all.filter(o=>isPerson(o, keys) && open(o)).sort(byLast),
      gave:all.filter(o=>!isPerson(o, keys) && isGiver(o, keys) && open(o)).sort((a,b)=>String(a.toName).localeCompare(String(b.toName)) || byLast(a,b)),
      others:all.filter(o=>!isPerson(o, keys) && !isGiver(o, keys) && open(o)).sort((a,b)=>String(a.toName).localeCompare(String(b.toName)) || byLast(a,b)),
      done:all.filter(o=>!open(o)).sort((a,b)=>String(b.achieved||b.closed).localeCompare(String(a.achieved||a.closed)))
    };
  }
  function problems(o){
    const out=[]; if(!line(o.title, MAX_TITLE)) out.push('Say what the objective is');
    if(!(o.people||[]).length) out.push('Pick who it’s for');
    if(o.aim && !isDay(o.aim)) out.push('That date isn’t a day');
    return out;
  }
  /* aim-by quick picks: in 1, 3 and 6 months */
  const quickAims=today=>[{k:'1m', n:'In 1 month', d:addMonths(today,1)}, {k:'3m', n:'In 3 months', d:addMonths(today,3)}, {k:'6m', n:'In 6 months', d:addMonths(today,6)}];

  /* ---------- changing (each takes the record, returns the new one, or undefined when nothing changed) ---------- */
  /* o = {title, why, aim, by, byName, people:[{id,name}], items:[text]} -> one objective per person */
  function create(o, now){
    now=now||new Date(); const at=now.toISOString();
    return (o.people||[]).map(p=>cleanObj({id:newId(now), title:o.title, why:o.why, aim:o.aim, by:o.by, byName:o.byName, at, to:p.id, toName:p.name,
      items:(o.items||[]).map(t=>line(t, MAX_ITEM)).filter(Boolean).slice(0, MAX_ITEMS).map(t=>({id:newId(now,'i'), t, at, by:o.by})), log:[]})).filter(Boolean);
  }
  function add(rec, objs){ rec=cleanRecord(rec); (objs||[]).forEach(o=>{ if(o && o.id) rec.o[o.id]=o; }); return rec; }
  function change(rec, id, fn){ rec=cleanRecord(rec); const o=rec.o[id]; if(!o) return undefined; const r=fn(o); if(r===false) return undefined; rec.o[id]=cleanObj(o) || o; return rec; }
  function edit(rec, id, f, now){ return change(rec, id, o=>{
    if(f.title!=null){ const t=line(f.title, MAX_TITLE); if(!t) return false; o.title=t; }
    if(f.why!=null) o.why=text(f.why, MAX_WHY); if(f.aim!=null) o.aim=isDay(f.aim) ? f.aim : '';
    o.edited=(now||new Date()).toISOString(); }); }
  function addItem(rec, id, t, by, now){ return change(rec, id, o=>{ t=line(t, MAX_ITEM); if(!t || liveItems(o).length>=MAX_ITEMS) return false;
    o.items.push({id:newId(now||new Date(),'i'), t, at:(now||new Date()).toISOString(), by:lc(by), d:'', dBy:'', gone:''}); }); }
  /* a mini objective taken off: only before it's ticked (a ticked one is part of the story) */
  function dropItem(rec, id, itemId, now){ return change(rec, id, o=>{ const it=o.items.find(x=>x.id===itemId); if(!it || it.d || it.gone) return false; it.gone=(now||new Date()).toISOString(); }); }
  /* the person ticks: the tick, and a line in "what I did" so the story shows it */
  function tick(rec, id, itemId, who, whoName, now){ return change(rec, id, o=>{
    const it=o.items.find(x=>x.id===itemId && !x.gone); if(!it || it.d) return false; const at=(now||new Date()).toISOString();
    it.d=at; it.dBy=lc(who); o.log.push({id:newId(now||new Date(),'l'), at, by:lc(who), byName:line(whoName,80), t:'Done: '+it.t, item:it.id}); }); }
  /* the giver (or the person, by mistake) takes a tick back */
  function untick(rec, id, itemId){ return change(rec, id, o=>{ const it=o.items.find(x=>x.id===itemId); if(!it || !it.d) return false; it.d=''; it.dBy=''; }); }
  function write(rec, id, t, who, whoName, now){ return change(rec, id, o=>{ t=text(t, MAX_LOG_T); if(!t) return false;
    o.log.push({id:newId(now||new Date(),'l'), at:(now||new Date()).toISOString(), by:lc(who), byName:line(whoName,80), t, item:''}); if(o.log.length>MAX_LOG) o.log=o.log.slice(-MAX_LOG); }); }
  function achieve(rec, id, who, now){ return change(rec, id, o=>{ if(o.achieved || o.closed) return false; o.achieved=(now||new Date()).toISOString(); o.achievedBy=lc(who); }); }
  function close(rec, id, now){ return change(rec, id, o=>{ if(o.closed) return false; o.closed=(now||new Date()).toISOString(); }); }
  function reopen(rec, id){ return change(rec, id, o=>{ if(!o.closed && !o.achieved) return false; o.closed=''; o.achieved=''; o.achievedBy=''; }); }

  /* ---------- telling people (the bell; and an alert on phones/computers that have them on) ---------- */
  function tell(ids, title, ic){ try{ if(ids && ids.length && global.PH && global.PH.logActivity) global.PH.logActivity({kind:'task', sec:'tasks', ic:ic||'🎯', title, to:ids}); }catch(_){} }
  function buzz(ids, msg, tag){
    const H=global.PH, em=(ids||[]).filter(k=>String(k).indexOf('@')>0);
    if(!em.length || !(H && H.isLive && H.isLive() && H.alertsReady)) return;
    H.alertsReady().then(A=>{ if(!A || !A.ON || !A.sendTo) return; return A.sendTo(em, {title:msg.title, body:msg.body, url:A.here('tasks.html#objectives'), tag}); }).catch(()=>{});
  }

  /* ---------- the sandbox's made-up objectives (people from tasks.js's sample) ---------- */
  function demo(people, now){
    now=now||new Date(); const ago=d=>new Date(now.getTime()-d*864e5), P=n=>(people||[]).find(x=>String(x.name).indexOf(n)===0);
    const id=n=>{ const p=P(n); return p ? String(p.email).toLowerCase() : ''; }, day=dayOf(now);
    const mk=(by, to, d, title, why, aimM, items, done, notes)=>{
      if(!P(by) || !P(to)) return null;
      const o=create({title, why, aim:aimM ? addMonths(day, aimM) : '', by:id(by), byName:P(by).name, people:[{id:id(to), name:P(to).name}], items}, ago(d))[0];
      (done||[]).forEach(([i, dd])=>{ const it=o.items[i]; it.d=ago(dd).toISOString(); it.dBy=o.to; o.log.push({id:newId(now,'l'), at:it.d, by:o.to, byName:P(to).name, t:'Done: '+it.t, item:it.id}); });
      (notes||[]).forEach(([t, dd, who])=>o.log.push({id:newId(now,'l'), at:ago(dd).toISOString(), by:who ? id(who) : o.to, byName:who ? P(who).name : P(to).name, t, item:''}));
      o.log.sort((a,b)=>a.at.localeCompare(b.at)); return o;
    };
    const list=[
      mk('Jordan','Maya',40,'Run the front desk on your own','So the office keeps running smoothly on the days the lead is out.',2,
        ['Shadow check-in for a week','Learn the end-of-day close-out','Handle insurance questions on the phone','Cover the desk alone for a full day'],
        [[0,33],[1,21]], [['Shadowed Avery Mon–Fri — check-in feels easy now.',32],['Did the close-out with Avery twice, then on my own Thursday.',20],['Great progress — next, the insurance calls.',19,'Jordan']]),
      mk('Jordan','Luis',25,'Raise your consult-to-start rate','Every start we lose at the consult is a family who picked another practice.',3,
        ['Sit in on 3 of Jules’s consults','Use the new financing sheet at every consult','Follow up on every pending within 48 hours'],
        [[0,14]], [['Sat in on 3 consults with Jules — wrote down how she explains payment options.',13]]),
      mk('Priya','Dana',12,'Get certified on the new scanner','',1,['Finish the online course','Do 5 scans with a trainer watching','Do 5 scans on your own'],[],[])
    ].filter(Boolean);
    return {v:1, o:Object.fromEntries(list.map(o=>[o.id, o]))};
  }

  global.PH_OBJECTIVES={KEY, MAX_TITLE, MAX_WHY, MAX_ITEM, MAX_ITEMS, MAX_LOG_T, RANK, dayOf, isDay, addMonths, cleanRecord, cleanObj,
    isPerson, isGiver, canSee, canGive, canRun, canTick, canWrite, canAddItem, canDropItem, liveItems, progress, lastAt, state, view, problems, quickAims,
    create, add, edit, addItem, dropItem, tick, untick, write, achieve, close, reopen, tell, buzz, demo};
})(typeof window!=='undefined' ? window : globalThis);
