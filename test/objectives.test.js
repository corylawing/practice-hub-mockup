/* DEVELOPMENT OBJECTIVES.
       node test/objectives.test.js
   01/12/2026. Cory: "Heather should be able to assign Development Objectives, which when assigned the user has it on their
   home and can say what have they done ... Heather can add items (mini objectives within the objectives). Then people can
   see these things (like doctors what their Operations Manager Heather is assigning)". Who sees = the person, the giver,
   and anyone allowed (See or more); the person ticks, the giver can take a tick back and marks it Achieved. */
const fs=require('fs'), path=require('path');
require(path.join(__dirname,'..','v1','objectives.js'));
const O=globalThis.PH_OBJECTIVES;
const read=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };

const H='heather@x.com', M='maya@x.com', L='luis@x.com', D='doc@x.com', now=new Date('2026-12-01T15:00:00Z');
const objs=O.create({title:'  Run the front desk   on your own ', why:'So the office runs when the lead is out', aim:'2027-02-01', by:H, byName:'Heather Beal',
  people:[{id:M, name:'Maya Chen'}, {id:L, name:'Luis Ortega'}], items:['Shadow check-in', '', 'Learn the close-out']}, now);
t('one objective per person (each their own ticks and story); words tidied; empty mini objectives dropped',
  objs.length===2 && objs[0].to===M && objs[1].to===L && objs[0].title==='Run the front desk on your own' && objs[0].items.length===2 && objs[0].id!==objs[1].id);
let rec=O.add(null, objs); const mo=objs[0].id, lo=objs[1].id;

/* who sees */
const v=(keys, level)=>O.view(rec, keys, level);
t('the person sees their own; the giver sees the ones they gave; staff never see someone else’s',
  v([M],'none').mine.length===1 && v([M],'none').others.length===0 && v([H],'edit').gave.length===2 && v(['sam@x.com'],'none').mine.length+v(['sam@x.com'],'none').others.length===0);
t('See (Doctors, to start) sees everyone’s; Everything too', v([D],'view').others.length===2 && v(['p@x.com'],'manage').others.length===2);
t('only Can give / Everything give one', !O.canGive('none') && !O.canGive('view') && O.canGive('edit') && O.canGive('manage'));
t('the giver (Can give) or Everything runs it; See and the person don’t',
  O.canRun(rec.o[mo], [H], 'edit') && O.canRun(rec.o[mo], ['p@x.com'], 'manage') && !O.canRun(rec.o[mo], [D], 'view') && !O.canRun(rec.o[mo], [M], 'none'));

/* the person ticks; the story shows it */
const i0=rec.o[mo].items[0].id, i1=rec.o[mo].items[1].id;
t('only the person ticks', O.canTick(rec.o[mo], [M]) && !O.canTick(rec.o[mo], [H]) && !O.canTick(rec.o[mo], [D]));
rec=O.tick(rec, mo, i0, M, 'Maya Chen', now);
t('a tick: done, when, and a line in "what I did"', !!rec.o[mo].items[0].d && rec.o[mo].log.length===1 && rec.o[mo].log[0].item===i0 && /^Done: Shadow check-in/.test(rec.o[mo].log[0].t));
t('progress counts it (1 of 2)', O.progress(rec.o[mo]).done===1 && O.progress(rec.o[mo]).total===2 && O.progress(rec.o[mo]).pct===50);
t('ticking it again changes nothing', O.tick(rec, mo, i0, M, 'Maya', now)===undefined);
rec=O.write(rec, mo, 'Did the close-out with Avery twice', M, 'Maya Chen', now);
t('"what I did" is kept with who and when', rec.o[mo].log.length===2 && rec.o[mo].log[1].by===M && rec.o[mo].log[1].t==='Did the close-out with Avery twice');
t('empty words aren’t kept', O.write(rec, mo, '   ', M, 'Maya', now)===undefined);
/* the giver */
rec=O.addItem(rec, mo, 'Cover the desk alone for a day', H, now);
t('the giver adds a mini objective', O.liveItems(rec.o[mo]).length===3);
const i2=rec.o[mo].items[2].id;
rec=O.dropItem(rec, mo, i2, now);
t('...and can take one off before it’s ticked - marked gone, never deleted', O.liveItems(rec.o[mo]).length===2 && rec.o[mo].items.length===3 && !!rec.o[mo].items[2].gone);
t('a ticked one can’t be taken off (it’s part of the story)', O.dropItem(rec, mo, i0, now)===undefined);
rec=O.untick(rec, mo, i0);
t('the giver can take a tick back (the story keeps what was said)', !rec.o[mo].items[0].d && rec.o[mo].log.length===2);
rec=O.achieve(rec, mo, H, now);
t('marked Achieved: off the open lists, into "achieved", ticks stop', !!rec.o[mo].achieved && O.view(rec,[M],'none').mine.length===0 && O.view(rec,[M],'none').done.length===1 && !O.canTick(rec.o[mo],[M]));
rec=O.reopen(rec, mo);
t('reopened: back on the list', !rec.o[mo].achieved && O.view(rec,[M],'none').mine.length===1);
rec=O.close(rec, lo, now);
t('taken back: closed (kept), off Luis’s list, can be reopened', !!rec.o[lo].closed && O.view(rec,[L],'none').mine.length===0 && O.reopen(rec, lo).o[lo].closed==='');

/* the person adds their own steps (Cory: "Mini objectives are good, but also for other person to add right") */
{ let r2=O.add(null, O.create({title:'Lead the huddle', by:H, byName:'Heather', people:[{id:M, name:'Maya'}], items:['Watch two']}, now)); const id2=Object.keys(r2.o)[0];
  t('the person can add a mini objective, the giver too; someone who only sees (Doctors) can’t',
    O.canAddItem(r2.o[id2], [M], 'none') && O.canAddItem(r2.o[id2], [H], 'edit') && !O.canAddItem(r2.o[id2], [D], 'view'));
  r2=O.addItem(r2, id2, 'Write the agenda the night before', M, now); const mine=r2.o[id2].items[1], gave=r2.o[id2].items[0];
  t('...it’s kept as theirs; they can take off their own (before ticking) but not the giver’s; the giver can take off any',
    mine.by===M && O.canDropItem(r2.o[id2], mine, [M], 'none') && !O.canDropItem(r2.o[id2], gave, [M], 'none') && O.canDropItem(r2.o[id2], mine, [H], 'edit'));
  t('Tasks: the person gets "Add your own step", marked "added by you" / "added by Maya"; the giver hears about it',
    /'Add your own step — Enter to add'/.test(read('tasks.html')) && /added by '\+\(mine \? 'you' : esc\(nm\)\)/.test(read('tasks.html')) && /' added a step to “'/.test(read('tasks.html'))); }

/* states and the shared row */
t('states: past the aim date / soon (14 days) / ok / none',
  O.state({aim:'2026-11-30'}, '2026-12-01')==='late' && O.state({aim:'2026-12-10'}, '2026-12-01')==='soon' && O.state({aim:'2027-03-01'}, '2026-12-01')==='ok' && O.state({aim:''}, '2026-12-01')==='none');
t('aim quick picks: 1, 3, 6 months (31 Jan + 1 month = 28 Feb)', O.quickAims('2026-12-01').map(x=>x.d).join()==='2027-01-01,2027-03-01,2027-06-01' && O.addMonths('2027-01-31',1)==='2027-02-28');
const dirty=O.cleanRecord({o:{x:{id:'x', title:'<b>t</b>', to:'A@B.com', items:[{t:'ok'},{t:''},7], log:[{t:'hi'},{t:'yo', at:'2026-12-01T00:00:00Z'}], aim:'2026-02-30', extra:1}, y:{title:'no person'}}});
t('the shared row is cleaned: no person = dropped, bad dates and empty lines gone, keys lower-case',
  Object.keys(dirty.o).join()==='x' && dirty.o.x.to==='a@b.com' && dirty.o.x.items.length===1 && dirty.o.x.log.length===1 && dirty.o.x.aim==='' && dirty.o.x.extra===undefined);
t('problems: a title and a person', O.problems({title:'', people:[]}).length===2 && !O.problems({title:'x', people:[{id:M}]}).length);
const dm=O.demo([{name:'Jordan Reyes', email:'jordan.reyes@example.com'},{name:'Maya Chen', email:'maya.chen@example.com'},{name:'Luis Ortega', email:'luis.ortega@example.com'},{name:'Priya Nair', email:'priya.nair@example.com'},{name:'Dana Brooks', email:'dana.brooks@example.com'}], now);
t('the sandbox has made-up objectives (one half done, with a note from the giver)', Object.keys(dm.o).length===3 && Object.values(dm.o).some(o=>o.log.some(x=>x.by!==o.to)));

/* the pages */
const T=read('tasks.html'), HM=read('home.html'), U=read('user.js'), A=read('admin.html');
t('Tasks: an Objectives tab for everyone; ＋ New objective only for Can give; #objectives and #obj-<id> open it',
  /tab\('obj','🎯 Objectives', ov\.mine\.length/.test(T) && /el\('giveBtn'\)\.hidden=TAB==='obj' && !O\.canGive\(WHO\.olevel\)/.test(T) && /if\(\/objectives\|obj-\/\.test\(h\)\)\{ TAB='obj';/.test(T) && /<script src="objectives\.js\?v=hc\d+"><\/script>/.test(T));
t('Tasks: each objective - mini objectives (person ticks, giver Undo / Remove / Add), what they did, Mark achieved / Change / Take back (asks first)',
  /data-act="'\+\(it\.d\?'ountick':'otick'\)\+'"/.test(T) && /data-act="odrop"/.test(T) && /data-oenter="oadditem"/.test(T) && /data-act="olog"/.test(T) &&
  /data-act="oachieve">🎉 Mark achieved/.test(T) && /Take this objective back\? It comes off/.test(T));
t('Tasks: the giver is told of progress, the person of changes (bell); a new one alerts them',
  /O\.tell\(toGiver\(n\)/.test(T) && /O\.tell\(toPerson\(o\), 'New mini objective/.test(T) && /O\.buzz\(ids, \{title:'🎯 New development objective'/.test(T));
t('Tasks: the sheet - For (names; several = each their own copy), Objective, Why, Mini objectives (Enter adds), Aim by (1/3/6 months or a date), who can see it',
  /<h2 id="oshTitle">'\+\(edit \? 'Change this objective' : 'New development objective'\)/.test(T) && /id="o_new"/.test(T) && /data-oaim=/.test(T) &&
  /can see it\. 🔒 No patient details\./.test(T) && /Each gets their own copy to work on/.test(T));
t('Home: "Your development objectives" - progress, the next two to tick, "What did you do?" right there; hidden when none',
  /🎯 Your development objectives <span class="cnt">/.test(HM) && /data-otick=/.test(HM) && /placeholder="What did you do\? Add it here"/.test(HM) && /if\(!mine\.length\)\{ host\.hidden=true; return; \}/.test(HM) && /<div id="objs" hidden><\/div>/.test(HM));
t('Teams & Access: a Development objectives column (Their own / See all / Can give / Everything); Admin Everything, Doctors + Executive + Leadership See to start',
  /\{k:'objectives',n:'Development objectives',s:'Objectives',ic:'🎯'\}/.test(A) && /objectives:\['none','view','edit','manage'\]/.test(A) && /objectives:\{none:'Their own',view:'See all',edit:'Can give',manage:'Everything'\}/.test(A) &&
  /set\('Doctors',\{objectives:'view'/.test(A) && /tasks:'manage',objectives:'manage'[,}]/.test(U) && /'doctors':[^\n]*objectives:'view'\}/.test(U) && /if\(c\.objectives===undefined && DEPT_CAN\[d\] && DEPT_CAN\[d\]\.objectives\)/.test(U));

if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
ok.forEach(s=>console.log('  PASS  '+s));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
