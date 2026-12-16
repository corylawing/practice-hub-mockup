/* MEETINGS (18/11/2026; on in production 15/12/2026 - meetings.js MEET_LIVE).
       node test/meetings.test.js
   Cory: "connecting their Meeting Calendar ... so they can see Team Meetings and Doctor Schedule", "it should be a
   permission to give to make meetings but I believe its office managers", "It needs to be really easy to switch from
   doctor schedule to meeting schedule ... They cannot live on each other". Runs meetings.js against a pretend
   Microsoft (no network). Made-up people only. */
const fs=require('fs'), path=require('path'), vm=require('vm');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const R=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const SRC=R('meetings.js'), SCH=R('schedule.html'), USER=R('user.js'), ADM=R('admin.html');
const fnOf=(src,name)=>{ const i=src.indexOf('function '+name+'('); if(i<0) return ''; let d=0, j=src.indexOf('{', i);
  for(let k=j;k<src.length;k++){ if(src[k]==='{') d++; else if(src[k]==='}'){ d--; if(!d) return src.slice(i, k+1); } } return ''; };
const D='example.test';
function load(live, mine){
  const calls=[], LS={};
  const w={ localStorage:{getItem:k=>k in LS?LS[k]:null, setItem:(k,v)=>{LS[k]=String(v);}}, console, Promise, JSON, Date, Math, encodeURIComponent, decodeURIComponent, setTimeout:f=>{ f(); return 0; } };
  w.window=w; w.PH={isLive:()=>live, me:()=>({first:'Priya', last:'Tatum', mail:'priya.tatum@'+D})};
  w.PH_AUTH={tokenFor:x=>{ calls.push({scopes:x}); return Promise.resolve('TOK'); }};
  w.fetch=async (url, o)=>{ o=o||{}; const c={url, method:o.method||'GET', body:o.body ? JSON.parse(o.body) : null}; calls.push(c);
    let body={};
    if(/\/groups\?\$filter=/.test(url)) body={value:[{id:'g1', displayName:'Home-Brace', mail:'Home-Brace@'+D, groupTypes:['Unified']}]};
    else if(/\/me\/events\?\$filter=/.test(url)) body={value:mine ? [{id:'my 1', isOrganizer:true}] : []};
    else if(/calendarView/.test(url)) body={value:[
      {id:'e1', iCalUId:'i1', subject:'OM meeting', start:{dateTime:'2026-11-19T15:00:00.0000000', timeZone:'UTC'}, end:{dateTime:'2026-11-19T15:45:00.0000000', timeZone:'UTC'}, isAllDay:false,
        location:{displayName:'Teams'}, organizer:{emailAddress:{name:'Priya Tatum', address:'Priya.Tatum@'+D}}, onlineMeeting:{joinUrl:'https://teams.microsoft.com/l/meetup-join/x'}, webLink:'https://outlook.office365.com/x',
        attendees:[{emailAddress:{name:'Quinn Quill', address:'quinn.quill@'+D}, status:{response:'accepted'}}, {emailAddress:{name:'Home-Brace', address:'home-brace@'+D}, status:{response:'none'}}]},
      {id:'e2', subject:'Gone', isCancelled:true, start:{dateTime:'2026-11-20T15:00:00'}, end:{dateTime:'2026-11-20T16:00:00'}},
      {id:'e3', subject:'<img src=x onerror=alert(1)>', isAllDay:true, start:{dateTime:'2026-11-21T00:00:00.0000000', timeZone:'UTC'}, end:{dateTime:'2026-11-22T00:00:00.0000000', timeZone:'UTC'},
        onlineMeeting:{joinUrl:'javascript:alert(1)'}, webLink:'http://evil.test', organizer:{emailAddress:{address:'other@'+D}}}]};
    else if(/\/users\?/.test(url)) body={value:[{displayName:'Jordan Ellis', mail:'Jordan.Ellis@'+D, userPrincipalName:'jordan.ellis@'+D}]};
    else if(o.method==='POST' && /\/me\/events$/.test(url)) body={id:'new1'};
    else if(o.method==='POST' && /\/groups\/g1\/events$/.test(url)) body={id:'gnew1'};
    else if(o.method==='GET' && /\/groups\/g1\/events\/ser%201\?/.test(url)) body={id:'ser 1', start:{dateTime:'2027-01-05T18:30:00.0000000', timeZone:'UTC'}, end:{dateTime:'2027-01-05T19:00:00.0000000', timeZone:'UTC'},
      recurrence:{pattern:{type:'relativeMonthly', interval:1, daysOfWeek:['tuesday'], index:'first', firstDayOfWeek:'sunday'}, range:{type:'noEnd', startDate:'2027-01-05', endDate:'0001-01-01', recurrenceTimeZone:'Central Standard Time', numberOfOccurrences:0}}};
    return {ok:true, status:(o.method==='PATCH'||/\/cancel$/.test(url)) ? 202 : 200, headers:{get:()=>null}, json:async ()=>body};
  };
  vm.createContext(w); vm.runInContext(SRC, w);
  return {M:w.PH_MEET, calls, LS};
}
const fails=async f=>{ try{ await f(); return ''; }catch(e){ return e.message; } };

(async ()=>{
  let {M, calls, LS}=load(true, true);
  t('on in production and in the sandbox, for everyone', M.on()===true && load(false).M.on()===true);
  const list=await M.list(new Date('2026-11-01T00:00:00Z'), new Date('2026-12-01T00:00:00Z'), 'priya.tatum@'+D);
  t('reads the Home-Brace group’s calendar (found by name, remembered on this device) with the person’s own sign-in - Calendars + Group permissions, nothing else',
    /\/groups\?\$filter=displayName%20eq%20'Home-Brace'/.test(calls.find(c=>c.url && /groups\?/.test(c.url)).url) && /\/groups\/g1\/calendarView\?startDateTime=2026-11-01T00%3A00%3A00\.000Z&endDateTime=2026-12-01/.test(calls.find(c=>c.url && /calendarView/.test(c.url)).url) &&
    JSON.parse(LS.ph_meet_group).id==='g1' && calls.filter(c=>c.scopes).every(c=>c.scopes.join()==='Calendars.ReadWrite,Group.ReadWrite.All'));
  const m1=list.find(m=>m.id==='e1'), m3=list.find(m=>m.id==='e3');
  t('a meeting made on the shared calendar is known as one (and a repeating one by its series)', M._t.mapEvent({id:'o', subject:'S', start:{dateTime:'2027-01-05T18:30:00'}, end:{dateTime:'2027-01-05T19:00:00'},
    organizer:{emailAddress:{name:'Home-Brace', address:'home-brace@'+D}}, type:'occurrence', seriesMasterId:'ser 1'}, 'x@'+D, 'home-brace@'+D).group===true &&
    M._t.mapEvent({id:'o', subject:'S', start:{dateTime:'2027-01-05T18:30:00'}, end:{dateTime:'2027-01-05T19:00:00'}, organizer:{emailAddress:{address:'home-brace@'+D}}, seriesMasterId:'ser 1'}, '', 'home-brace@'+D).series==='ser 1' &&
    m1.group===false && /seriesMasterId/.test(calls.find(c=>c.url && /calendarView/.test(c.url)).url));
  t('a meeting: UTC times read right, cancelled ones left out, mine known, who’s going, the group itself isn’t listed as a person',
    list.length===2 && m1.start===Date.parse('2026-11-19T15:00:00Z') && m1.end-m1.start===45*60000 && m1.mine===true && m1.people.length===1 && m1.people[0].said==='accepted' && m1.where==='Teams');
  t('…an all-day one keeps its own day; only a real Teams link or an https Outlook link is ever used (anything else is dropped)', m3.allDay && new Date(m3.start).getDate()===21 &&
    m3.join==='' && m3.web==='' && m1.join==='https://teams.microsoft.com/l/meetup-join/x' && m3.mine===false);
  t('the page shows a title only as text (escaped)', /escH\(m\.subject\)/.test(fnOf(SCH,'meetLine')) && /escH\(m\.subject\)/.test(fnOf(SCH,'meetShow')) && /escH\(m\.join\)/.test(fnOf(SCH,'meetShow')));
  calls.length=0;
  const s=Date.parse('2026-11-19T15:00:00Z');
  t('a new meeting needs a name, a time that ends after it starts (12 h at most) and someone invited', /name/.test(await fails(()=>M.create({subject:' ', start:s, end:s+1}))) &&
    /end after/.test(await fails(()=>M.create({subject:'X', start:s, end:s}))) && /12 hours/.test(await fails(()=>M.create({subject:'X', start:s, end:s+13*3600000, people:[{email:'a@'+D}]}))) &&
    /Invite at least one/.test(await fails(()=>M.create({subject:'X', start:s, end:s+60000, people:[{email:'not an email'}]}))) && calls.filter(c=>c.method==='POST').length===0);
  await M.create({subject:'OM meeting', where:'Teams', note:'Goals', start:s, end:s+45*60000, people:[{name:'Quinn Quill', email:'Quinn.Quill@'+D}, {name:'dup', email:'quinn.quill@'+D}]});
  const cpost=calls.find(c=>c.method==='POST'), b=cpost.body, L=M._t.localIso, TZ=M._t.tzName();
  /* 16/12/2026 (Heather: "I scheduled an OM meeting ... two non managers ... received an invite"): inviting the Home-Brace group
     made Microsoft copy the invite to everyone who follows the group in Outlook. Now it is made ON the shared calendar itself
     (as Outlook does when Heather makes one there) and only the people picked are invited. */
  t('a new meeting is made ON the shared Home-Brace calendar and invites ONLY the people picked - never the group (its followers got copies), a Teams link, Microsoft sends the invites',
    /\/groups\/g1\/events$/.test(cpost.url) && b.attendees.length===2 && b.attendees[0].emailAddress.address==='quinn.quill@'+D && b.attendees[0].type==='required' &&
    !b.attendees.some(a=>/home-brace@/i.test(a.emailAddress.address)) && b.isOnlineMeeting===true && b.onlineMeetingProvider==='teamsForBusiness' && !calls.some(c=>c.method==='POST' && /\/me\/events$/.test(c.url)));
  t('…the one who makes it is invited too (the shared calendar is the organizer now, so this puts it on their own calendar) - once, even if they picked themselves',
    b.attendees[1].emailAddress.address==='priya.tatum@'+D && b.attendees[1].type==='required' && b.attendees[1].emailAddress.name==='Priya Tatum' &&
    await (async()=>{ calls.length=0; await M.create({subject:'X', start:s, end:s+60000, people:[{email:'Priya.Tatum@'+D}, {email:'quinn.quill@'+D}]}); const a=calls.find(c=>c.method==='POST').body.attendees; return a.length===2 && a.filter(x=>x.emailAddress.address==='priya.tatum@'+D).length===1; })());
  t('…its times are the clock time where it was made, with that time zone (so a repeating one stays at 12:30 through daylight saving)',
    b.start.dateTime===L(s) && b.end.dateTime===L(s+45*60000) && b.start.timeZone===TZ && b.end.timeZone===TZ && !b.recurrence);
  t('…time zones: the US ones by Outlook’s own names (as Heather’s meetings have), any other as it is',
    M._t.tzName('America/Chicago')==='Central Standard Time' && M._t.tzName('America/Denver')==='Mountain Standard Time' && M._t.tzName('America/Phoenix')==='US Mountain Standard Time' &&
    M._t.tzName('Europe/Paris')==='Europe/Paris');
  /* REPEATING (16/12/2026, Heather: "Can you make these meetings as an option to be reoccurring on here?"; Cory: "build repeating").
     The practice's own: every month on the first / second / third / fourth Tuesday, for a year or with no end. */
  const tue=new Date(2027,0,5,12,30).getTime(), R=(rule)=>M._t.repeatOf(rule, tue, 'Central Standard Time');
  const r1=R({every:'month', nth:'first', until:'2028-01-05'}), r2=R({every:'week'}), r3=R({every:'2weeks', until:'2027-06-29'}), r4=R({every:'month', nth:'last'});
  t('repeating: every month on the first Tuesday until a day (the practice’s own kind), every week, every 2 weeks, the last Tuesday, no end',
    r1.pattern.type==='relativeMonthly' && r1.pattern.index==='first' && r1.pattern.daysOfWeek.join()==='tuesday' && r1.pattern.interval===1 && r1.range.type==='endDate' && r1.range.startDate==='2027-01-05' &&
    r1.range.endDate==='2028-01-05' && r1.range.recurrenceTimeZone==='Central Standard Time' &&
    r2.pattern.type==='weekly' && r2.pattern.interval===1 && r2.pattern.daysOfWeek.join()==='tuesday' && r2.range.type==='noEnd' && r3.pattern.interval===2 && r3.range.endDate==='2027-06-29' &&
    r4.pattern.index==='last');
  t('…which week of the month a day is: the 5th = first, the 19th = third, the 22nd = fourth, the 29th = last (and the 22nd is also the last when no 29th)',
    M._t.nthOf(new Date(2027,0,5))==='first' && M._t.nthOf(new Date(2027,0,19))==='third' && M._t.nthOf(new Date(2026,11,22))==='fourth' && M._t.nthOf(new Date(2026,11,29))==='last' &&
    M._t.isLastWeek(new Date(2027,1,23)) && !M._t.isLastWeek(new Date(2027,0,19)));
  calls.length=0;
  await M.create({subject:'TC meeting', start:tue, end:tue+30*60000, people:[{name:'Quinn Quill', email:'quinn.quill@'+D}], repeat:{every:'month', nth:'third', until:'2028-01-19'}});
  const rb=calls.find(c=>c.method==='POST').body;
  t('…a repeating meeting is sent with its rule, once - Microsoft puts every one on the calendar and sends one invite for the series',
    calls.filter(c=>c.method==='POST').length===1 && rb.recurrence && rb.recurrence.pattern.index==='third' && rb.recurrence.range.endDate==='2028-01-19');
  t('…it can’t end before it starts', /end after/.test(await fails(()=>M.create({subject:'X', start:tue, end:tue+60000, people:[{email:'a@'+D}], repeat:{every:'week', until:'2027-01-01'}}))));
  calls.length=0;
  await M.change(m1, {subject:'OM meeting', where:'Clovis', start:s+3600000, end:s+2*3600000});
  await M.cancel(m1, 'Moving it');
  t('changing / cancelling goes through the organizer’s own copy (found by iCalUId), so everyone invited gets the update', /\/me\/events\?\$filter=iCalUId%20eq%20'i1'/.test(calls.find(c=>/iCalUId/.test(c.url||'')).url) &&
    calls.some(c=>c.method==='PATCH' && /\/me\/events\/my%201$/.test(c.url) && c.body.location.displayName==='Clovis') && calls.some(c=>c.method==='POST' && /\/me\/events\/my%201\/cancel$/.test(c.url) && c.body.comment==='Moving it'));
  t('…and only the one who made it can (Microsoft has no organizer copy for anyone else)', /Only the person who made this meeting/.test(await fails(()=>load(true, false).M.cancel(m1, ''))));
  /* a meeting ON the shared calendar (made by Home-Brace from now on, or in Outlook's group calendar like Heather's): whoever may
     make meetings can change or cancel it, just this one or the whole series; everyone invited is told by Microsoft */
  const gm={id:'occ 1', ical:'x', group:true, series:'ser 1', start:tue, end:tue+30*60000};
  calls.length=0;
  await M.cancel(gm, 'Holiday', 'one'); await M.cancel(gm, 'Done', 'series');
  await M.change(gm, {subject:'OM', where:'', start:tue+3600000, end:tue+5400000}, 'one');
  await M.change(gm, {subject:'OM meeting', where:'Teams', start:new Date(2027,1,2,13,0).getTime(), end:new Date(2027,1,2,13,45).getTime()}, 'series');
  const pser=calls.filter(c=>c.method==='PATCH' && /\/groups\/g1\/events\/ser%201$/.test(c.url))[0];
  t('a meeting on the shared calendar: cancel just this one or the whole series (on the calendar itself, no organizer copy needed)',
    calls.some(c=>c.method==='POST' && /\/groups\/g1\/events\/occ%201\/cancel$/.test(c.url) && c.body.comment==='Holiday') && calls.some(c=>c.method==='POST' && /\/groups\/g1\/events\/ser%201\/cancel$/.test(c.url)) &&
    !calls.some(c=>/\/me\/events/.test(c.url||'')));
  t('…change just this one (its own day and time) or the whole series: name, place and the time of day for every one, the days stay on the repeat',
    calls.some(c=>c.method==='PATCH' && /\/groups\/g1\/events\/occ%201$/.test(c.url) && c.body.start.dateTime===L(tue+3600000)) && pser && pser.body.subject==='OM meeting' &&
    pser.body.start.dateTime.slice(0,10)===L(Date.parse('2027-01-05T18:30:00Z')).slice(0,10) && pser.body.start.dateTime.slice(11,16)==='13:00' && pser.body.end.dateTime.slice(11,16)==='13:45' && pser.body.start.timeZone===TZ);
  calls.length=0;
  const gm3={id:'occ 3', ical:'x3', group:true, series:'ser 1', start:new Date(2027,2,2,12,30).getTime(), end:new Date(2027,2,2,13,0).getTime()};
  await M.cancel(gm3, 'Ending it', 'series');
  const pend=calls.find(c=>c.method==='PATCH' && /\/groups\/g1\/events\/ser%201$/.test(c.url));
  t('…cancelling "this one and every one after it" from a later meeting ENDS the series the day before - the earlier ones stay on everyone’s calendar (nothing in the past is removed)',
    pend && pend.body.recurrence.range.type==='endDate' && pend.body.recurrence.range.endDate==='2027-03-01' && pend.body.recurrence.range.startDate==='2027-01-05' &&
    pend.body.recurrence.pattern.index==='first' && Object.keys(pend.body).join()==='recurrence' && !calls.some(c=>/\/cancel$/.test(c.url||'')));
  calls.length=0;
  await M.change(gm, {subject:'OM renamed', where:'Clovis', start:new Date(2027,2,9,12,30).getTime(), end:new Date(2027,2,9,13,0).getTime()}, 'series');
  const pser2=calls.find(c=>c.method==='PATCH');
  t('…a series renamed or moved to another place at the same time of day leaves every meeting’s time alone (Microsoft would drop any one changed on its own)',
    pser2 && pser2.body.subject==='OM renamed' && pser2.body.location.displayName==='Clovis' && !pser2.body.start && !pser2.body.end && !calls.some(c=>c.method==='GET' && /ser%201\?/.test(c.url)));
  calls.length=0;
  const old={id:'o9', ical:'i9', mine:true, group:false, series:'ser 9', start:tue, end:tue+1800000};
  await M.cancel(old, '', 'series');
  t('…a meeting made the old way (by a person) is always just that one, through its maker’s copy - "every one" never reaches a series from there',
    calls.some(c=>/iCalUId%20eq%20'i9'/.test(c.url||'')) && calls.some(c=>c.method==='POST' && /\/me\/events\/my%201\/cancel$/.test(c.url)) && !calls.some(c=>/ser%209/.test(c.url||'')));
  t('…if Microsoft won’t let Home-Brace cancel or change one on the shared calendar, it says so plainly and points to Outlook - nothing is deleted instead',
    /Open in Outlook/.test(M._t.plainErr(Object.assign(new Error('You need to be an organizer to cancel a meeting.'), {status:400}))) &&
    !/organizer/.test(M._t.plainErr(Object.assign(new Error('You need to be an organizer to cancel a meeting.'), {status:400}))) &&
    M._t.plainErr(new Error('Failed to fetch')).message==='Failed to fetch' && !/'DELETE'/.test(SRC));
  /* the sandbox: made-up meetings in this browser only - repeating works there too */
  const S=load(false), sm=S.M, w0=new Date(2027,0,5,9,0).getTime();
  await sm.create({subject:'Weekly huddle', start:w0, end:w0+1800000, people:[{name:'Quinn Quill', email:'quinn.quill@'+D}], repeat:{every:'week', until:'2027-02-02'}});
  const span=[new Date(2027,0,1), new Date(2027,2,1)];
  let hud=(await sm.list(span[0], span[1])).filter(m=>m.subject==='Weekly huddle');
  t('sandbox: a weekly meeting until 2 Feb shows on each of its 5 Tuesdays, all one series', hud.length===5 && hud.every(m=>m.series && m.series===hud[0].series && new Date(m.start).getDay()===2 && new Date(m.start).getHours()===9) &&
    new Date(hud[4].start).getDate()===2 && new Date(hud[4].start).getMonth()===1);
  await sm.create({subject:'Monthly OM', start:new Date(2027,0,19,12,30).getTime(), end:new Date(2027,0,19,13,0).getTime(), people:[{email:'quinn.quill@'+D}], repeat:{every:'month', nth:'third'}});
  const om=(await sm.list(new Date(2027,0,1), new Date(2027,5,1))).filter(m=>m.subject==='Monthly OM');
  t('…every month on the third Tuesday: 19 Jan, 16 Feb, 16 Mar, 20 Apr, 18 May (no end = a year of them in the sandbox)', om.map(m=>new Date(m.start).getDate()).join()==='19,16,16,20,18' && om.every(m=>new Date(m.start).getDay()===2));
  await sm.cancel(hud[1], '', 'one'); hud=(await sm.list(span[0], span[1])).filter(m=>m.subject==='Weekly huddle');
  t('…cancel just this one: the others stay', hud.length===4);
  await sm.change(hud[0], {subject:'Weekly huddle (new)', where:'Clovis', start:new Date(2027,0,5,10,0).getTime(), end:new Date(2027,0,5,10,30).getTime()}, 'series');
  hud=(await sm.list(span[0], span[1])).filter(m=>/Weekly huddle/.test(m.subject));
  t('…change every one: each keeps its own day, takes the new name, place and time', hud.length===4 && hud.every(m=>m.subject==='Weekly huddle (new)' && m.where==='Clovis' && new Date(m.start).getHours()===10 && new Date(m.start).getDay()===2));
  await sm.change(hud[3], {subject:'Weekly huddle (new)', where:'Clovis', start:new Date(2027,1,2,15,0).getTime(), end:new Date(2027,1,2,15,30).getTime()}, 'one');
  hud=(await sm.list(span[0], span[1])).filter(m=>/Weekly huddle/.test(m.subject));
  await sm.change(hud[0], {subject:'Huddle', where:'Clovis', start:hud[0].start, end:hud[0].end}, 'series');
  hud=(await sm.list(span[0], span[1])).filter(m=>/Huddle/.test(m.subject));
  t('…renaming every one keeps one moved on its own at its own time', hud.length===4 && hud.every(m=>m.subject==='Huddle') && new Date(hud[3].start).getHours()===15 && new Date(hud[0].start).getHours()===10);
  t('…meetings made in the sandbox are on the shared calendar, like the real ones', hud.every(m=>m.group===true));
  await sm.cancel(hud[2], '', 'series');
  hud=(await sm.list(span[0], span[1])).filter(m=>/Huddle/.test(m.subject));
  t('…cancel this one and every one after: the earlier ones stay, the other meetings untouched', hud.length===2 && new Date(hud[1].start).getDate()===19 && om.length===5 &&
    (await sm.list(new Date(2027,0,1), new Date(2027,5,1))).filter(m=>m.subject==='Monthly OM').length===5);
  const u=await M.byName('Jordan Ellis');
  t('someone with no email in Home-Brace’s list is found in Microsoft by their exact name (guests never)', u && u.email==='jordan.ellis@'+D);

  /* ---- the Schedule page ---- */
  t('Doctor schedule | Meetings: one switch at the top, two separate calendars - meetings never on the doctor board (Cory: "They cannot live on each other")',
    /<div class="modeseg" id="modeseg" role="tablist"/.test(SCH) && /onclick="PS\.mode\('docs'\)"/.test(SCH) && /onclick="PS\.mode\('meet'\)"/.test(SCH) &&
    /MODE==='meet' \? \(view==='week'\?renderMeetWeek\(\):renderMeetMonth\(\)\) : \(view==='week'\?renderWeek\(\):renderMonth\(\)\)/.test(SCH) && !/meetChips/.test(fnOf(SCH,'renderMonth')) && !/mtg/.test(fnOf(SCH,'renderWeek')) &&
    /body\.mode-meet #filters, body\.mode-meet #status, body\.mode-meet \.keyrow, body\.mode-meet #counters/.test(SCH));
  t('…remembered on this device; a link with #meetings opens Meetings; the switch only shows where meetings are on', /localStorage\.setItem\('ph_sched_mode', MODE\)/.test(SCH) && /#meetings/.test(SCH) && /seg\.hidden=!meetOn\(\)/.test(fnOf(SCH,'renderMode')));
  t('Meetings view: a 7-day month (and week) of meetings, ＋ Meeting on a day, an empty month says so; on a phone only the days that have meetings',
    /grid-template-columns:repeat\(7,minmax\(0,1fr\)\)/.test(SCH) && /PS\.newMeet\(\\''\+iso\(d\)\+'\\'\)/.test(fnOf(SCH,'renderMeetMonth')) && /No meetings /.test(fnOf(SCH,'emptyNote')) && /\.mmday\.out,\.mmday\.none\{display:none\}/.test(SCH));
  t('＋ New meeting only for whoever may make meetings; people, a whole office or a team in one searchable list', /nm\.style\.display=MODE==='meet' && meetOn\(\) && canMeet\(\)/.test(fnOf(SCH,'renderMode')) &&
    /if\(!meetOn\(\) \|\| !canMeet\(\)\) return;/.test(fnOf(SCH,'newMeet')) && /<select id="mwho" multiple data-pick/.test(fnOf(SCH,'newMeet')) && /value="o:'/.test(fnOf(SCH,'newMeet')) && /value="t:'/.test(fnOf(SCH,'newMeet')));
  t('…the meeting’s card: when, where, who made it, who’s going, Join the Teams meeting, Open in Outlook; cancelling asks first',
    /Join the Teams meeting/.test(fnOf(SCH,'meetShow')) && /Open in Outlook/.test(fnOf(SCH,'meetShow')) && /Everyone invited gets a cancellation/.test(fnOf(SCH,'meetCancelAsk')));
  t('New meeting: "Repeats" (doesn’t / every week / every 2 weeks / every month on the first-…-last weekday of the day picked) and an end day (a year on) or no end',
    /id="mrep"/.test(fnOf(SCH,'newMeet')) && /Doesn’t repeat/.test(SCH) && /Every 2 weeks on /.test(SCH) && /Every month on the /.test(SCH) && /id="muntil"/.test(fnOf(SCH,'newMeet')) && /No end date/.test(fnOf(SCH,'newMeet')) &&
    /function repOpts\(/.test(SCH) && /repeat:/.test(fnOf(SCH,'meetSave')) && !/type="month"/.test(SCH));
  t('…a repeating meeting: Change and Cancel ask "Just this one" or "Every one in the series"; Change and Cancel for a meeting on the shared calendar to whoever may make meetings',
    /const mineCan=\(m\.mine \|\| m\.group\) && canMeet\(\);/.test(fnOf(SCH,'meetShow')) && /Just this one/.test(SCH) && /Every one in the series/.test(SCH) && /PH_MEET\.cancel\(m, \(el\('mcmt'\)\|\|\{\}\)\.value\|\|'', scope\)/.test(SCH) &&
    /PH_MEET\.change\(MCUR, m, scope\)/.test(SCH) && /🔁/.test(fnOf(SCH,'meetShow')));
  t('…the choice only shows for a repeating meeting ON the shared calendar; Cancel offers "This one and every one after it" (never the past ones); Ends on / No end date are hidden when it doesn’t repeat; a blank end day asks',
    /const scopeBox=\(m, what\)=>m && m\.series && m\.group \?/.test(SCH) && /This one and every one after it/.test(SCH) && /\.mform \[hidden\]\{display:none!important\}/.test(SCH) &&
    /Pick the day it ends, or tick No end date\./.test(fnOf(SCH,'repPicked')));
  t('…Change only for a meeting inside one day (an all-day or several-day one is changed in Outlook); Cancel as before',
    /const canChange=mineCan && !m\.allDay && iso\(new Date\(m\.start\)\)===iso\(new Date\(m\.end-1\)\);/.test(fnOf(SCH,'meetShow')) && /canChange\?'<button class="sbtn ghost" onclick="PS\.meetChange\(\)">Change<\/button>'/.test(fnOf(SCH,'meetShow')));
  t('someone whose account can’t open the shared calendar reads that in plain words, not Microsoft’s error', (()=>{ const f=new Function('return '+(/const MEET_NO=(\/.*?\/i);/.exec(SCH)||[,'null'])[1])();
    return !!f && ['403 Access is denied. Check credentials and try again.','Insufficient privileges to complete the operation.','The Home-Brace group calendar wasn’t found in Microsoft 365.'].every(x=>f.test(x)) && !f.test('Failed to fetch') && /Your account can’t open the shared Home-Brace calendar/.test(fnOf(SCH,'meetNote')); })());
  t('THE PERMISSION: Teams & Access has "Meetings: Can make"; only Admin to start (15/12/2026, Cory: "Viewing and scheduling I just don’t know who") - Heather adds teams there; a saved grid that predates it uses those starting values',
    /\{k:'meetings',n:'Meetings \(make meetings\)',s:'Meetings',ic:'🗓️'\}/.test(ADM) && /meetings:\['none','edit'\]/.test(ADM) && !/set\('[^']*',\{[^)]*meetings:/.test(ADM) &&
    !/'office managers':[^\n]*meetings/.test(USER) && /'admin':[^\n]*meetings:'edit'[,}]/.test(USER) && !/'staff':[^\n]*meetings/.test(USER) &&
    /if\(c\.meetings===undefined && DEPT_CAN\[d\] && DEPT_CAN\[d\]\.meetings\) c=Object\.assign\(\{\}, c, \{meetings:DEPT_CAN\[d\]\.meetings\}\);/.test(USER));

  console.log(ok.map(s=>'  PASS  '+s).join('\n'));
  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})().catch(e=>{ console.log('CRASH', e && e.stack); process.exit(1); });
