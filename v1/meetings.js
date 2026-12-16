/* MEETINGS (18/11/2026). Cory 12/11: "connecting their Meeting Calendar which they did in home-brace to schedule so
   they can see Team Meetings and Doctor Schedule (based on permissions and everything). They should also be able to
   create a meeting from Home-Brace." 18/11: "I think it should be a permission to give to make meetings but I believe
   its office managers. Build it please".

   THE CALENDAR: the Home-Brace Microsoft 365 group's own calendar (Outlook -> Groups -> Home-Brace) - the practice's
   shared meetings calendar. Read with the signed-in person's own sign-in (DELEGATED - never an application permission,
   never a secret): GET /groups/{id}/calendarView (Calendars.ReadWrite - granted 18/11).
   A NEW MEETING (16/12/2026) is made ON the shared calendar itself (POST /groups/{id}/events - as Outlook does when Heather
   makes one in the group calendar) with ONLY the people picked invited: Microsoft sends them a normal Outlook invite and
   makes the Teams link (isOnlineMeeting). It used to be made in the organizer's own calendar with the Home-Brace GROUP
   invited too - and Microsoft copies an invite sent to the group to everyone who follows the group in Outlook (Heather
   16/12: "I scheduled an OM meeting ... two non managers message me and say they received an invite"). Times are the
   clock time where it is made + that time zone, so a REPEATING one (Heather: "make these meetings as an option to be
   reoccurring") stays at its time through daylight saving. A meeting on the shared calendar is changed / cancelled there
   (just this one, or the whole series) by whoever may make meetings; an older one made the old way still goes through its
   organizer's own copy (found by its iCalUId) - only that person can.
   The group is found by name (GROUP_NAME) with Group.ReadWrite.All (granted 17/11) and remembered on this device.

   SANDBOX / MOCK-UP: made-up meetings kept in this browser (DEMO_KEY); nothing is sent anywhere. */
(function(global){
  'use strict';
  const MEET_LIVE=true;                          // on for everyone who sees the Schedule (15/12/2026, Cory: "Viewing and scheduling"); false = off again on the live site
  const G='https://graph.microsoft.com/v1.0';
  const EXTRA=['Calendars.ReadWrite','Group.ReadWrite.All'];
  const GROUP_NAME='Home-Brace';
  const GROUP_KEY='ph_meet_group', DEMO_KEY='ph_meet_demo';
  const ls={get:k=>{ try{ return global.localStorage.getItem(k); }catch(_){ return null; } }, set:(k,v)=>{ try{ global.localStorage.setItem(k,v); }catch(_){} }};
  const live=()=>!!(global.PH && global.PH.isLive && global.PH.isLive());
  const on=()=>MEET_LIVE || !live() || ls.get('ph_meet_try')==='1';    // one live device can try it first
  const real=()=>live();
  const lc=s=>String(s==null?'':s).trim().toLowerCase();
  const wait=ms=>new Promise(r=>global.setTimeout(r, ms));

  /* ---------- Microsoft ---------- */
  function token(){ const A=global.PH_AUTH; return A && A.tokenFor ? A.tokenFor(EXTRA) : Promise.reject(new Error('Not signed in yet.')); }
  function ask(){ const A=global.PH_AUTH; return A && A.askFor ? A.askFor(EXTRA) : Promise.reject(new Error('Not signed in yet.')); }
  async function call(method, path, body){
    const t=await token(), url=/^https:/.test(path) ? path : G+path, headers={Authorization:'Bearer '+t};
    let payload; if(body!==undefined){ headers['Content-Type']='application/json'; payload=JSON.stringify(body); }
    for(let attempt=0; ; attempt++){
      const r=await global.fetch(url, {method, headers, body:payload});
      if(r.status===429 && attempt<2){ await wait(Math.min(10, Number(r.headers && r.headers.get && r.headers.get('Retry-After'))||2)*1000); continue; }
      if(r.status===204 || r.status===202) return {};
      const j=await r.json().catch(()=>({}));
      if(!r.ok){ const e=new Error((j.error && j.error.message) || ('Microsoft said '+r.status)); e.status=r.status; e.code=j.error && j.error.code; throw e; }
      return j;
    }
  }
  /* The Home-Brace group: {id, mail, name} - looked up once, then remembered on this device. */
  let groupP=null;
  function group(){
    if(groupP) return groupP;
    try{ const c=JSON.parse(ls.get(GROUP_KEY)||'null'); if(c && c.id && c.mail) return (groupP=Promise.resolve(c)); }catch(_){}
    groupP=call('GET', "/groups?$filter="+encodeURIComponent("displayName eq '"+GROUP_NAME.replace(/'/g,"''")+"'")+'&$select=id,displayName,mail,groupTypes')
      .then(j=>{ const g=(j.value||[]).find(x=>x && x.mail && (x.groupTypes||[]).indexOf('Unified')>=0) || (j.value||[]).find(x=>x && x.mail);
        if(!g) throw new Error('The Home-Brace group calendar wasn’t found in Microsoft 365.');
        const v={id:g.id, mail:lc(g.mail), name:g.displayName||GROUP_NAME}; ls.set(GROUP_KEY, JSON.stringify(v)); return v; })
      .catch(e=>{ groupP=null; throw e; });
    return groupP;
  }

  /* ---------- time zones + repeating ---------- */
  /* The clock time on this device, as Microsoft wants it with a time zone: 2027-01-05T12:30:00 */
  const two=n=>String(n).padStart(2,'0');
  function localIso(ms){ const d=new Date(ms); return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+'T'+two(d.getHours())+':'+two(d.getMinutes())+':00'; }
  /* This device's time zone: the US ones by Outlook's own names (Heather's meetings say "Central Standard Time"), any other as it is */
  const WIN={'America/Chicago':'Central Standard Time', 'America/Denver':'Mountain Standard Time', 'America/Boise':'Mountain Standard Time', 'America/Phoenix':'US Mountain Standard Time',
    'America/New_York':'Eastern Standard Time', 'America/Detroit':'Eastern Standard Time', 'America/Los_Angeles':'Pacific Standard Time', 'America/Anchorage':'Alaskan Standard Time', 'Pacific/Honolulu':'Hawaiian Standard Time'};
  function tzName(iana){ let z=iana; if(!z){ try{ z=Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(_){ z=''; } } return WIN[z] || z || 'UTC'; }
  const DAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  /* which week of its month a day is: 1-7 first ... 22-28 fourth, 29-31 last */
  function nthOf(d){ return ['first','second','third','fourth','last'][Math.min(4, Math.floor((d.getDate()-1)/7))]; }
  const isLastWeek=d=>d.getDate()+7>new Date(d.getFullYear(), d.getMonth()+1, 0).getDate();
  /* rule {every:'week'|'2weeks'|'month', nth:'first'..'last' (month), until:'YYYY-MM-DD' or none} -> Microsoft's recurrence */
  function repeatOf(rule, start, tz){
    const d=new Date(start), day=DAYS[d.getDay()], startDate=localIso(start).slice(0,10);
    const pattern=rule.every==='month' ? {type:'relativeMonthly', interval:1, daysOfWeek:[day], index:rule.nth || nthOf(d), firstDayOfWeek:'sunday'}
      : {type:'weekly', interval:rule.every==='2weeks' ? 2 : 1, daysOfWeek:[day], firstDayOfWeek:'sunday'};
    const range=rule.until ? {type:'endDate', startDate, endDate:String(rule.until).slice(0,10), recurrenceTimeZone:tz} : {type:'noEnd', startDate, recurrenceTimeZone:tz};
    return {pattern, range};
  }

  /* ---------- one meeting, as the page uses it ---------- */
  const isoDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  /* Microsoft gives times in UTC (no Prefer header); an all-day one keeps its own day. */
  function whenOf(t, allDay){
    const s=String((t && t.dateTime)||''); if(!s) return null;
    if(allDay){ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s); return m ? new Date(+m[1], +m[2]-1, +m[3]).getTime() : null; }
    const ms=Date.parse(/Z$|[+-]\d\d:\d\d$/.test(s) ? s : s+'Z');
    return isNaN(ms) ? null : ms;
  }
  function mapEvent(e, meMail, groupMail){
    if(!e || e.isCancelled) return null;
    const allDay=!!e.isAllDay, start=whenOf(e.start, allDay), end=whenOf(e.end, allDay);
    if(start===null || end===null) return null;
    const org=(e.organizer && e.organizer.emailAddress) || {};
    const join=(e.onlineMeeting && e.onlineMeeting.joinUrl) || e.onlineMeetingUrl || '';
    return {id:String(e.id||''), ical:String(e.iCalUId||''), subject:String(e.subject||'(No title)').slice(0,200), start, end, allDay,
      where:String((e.location && e.location.displayName)||'').slice(0,200), note:String(e.bodyPreview||'').slice(0,1000),
      by:{name:String(org.name||''), email:lc(org.address)}, mine:!!meMail && lc(org.address)===lc(meMail),
      group:!!groupMail && lc(org.address)===lc(groupMail), series:e.seriesMasterId ? String(e.seriesMasterId) : '',     // made on the shared calendar; its series
      join:/^https:\/\/teams\.microsoft\.com\//i.test(join) ? join : '', web:/^https:\/\//i.test(String(e.webLink||'')) ? String(e.webLink) : '',
      people:(e.attendees||[]).map(a=>({name:String((a.emailAddress && a.emailAddress.name)||''), email:lc(a.emailAddress && a.emailAddress.address),
        said:String((a.status && a.status.response)||'none'), type:String(a.type||'required')})).filter(p=>p.email)};
  }
  /* Meetings from `from` up to (not including) `to` (Dates), oldest first. */
  async function list(from, to, meMail){
    if(!real()) return demoList(from, to);
    const g=await group(); let out=[], next='/groups/'+encodeURIComponent(g.id)+'/calendarView?startDateTime='+encodeURIComponent(from.toISOString())+
      '&endDateTime='+encodeURIComponent(to.toISOString())+'&$top=200&$orderby=start/dateTime&$select=id,iCalUId,subject,start,end,isAllDay,isCancelled,location,organizer,attendees,onlineMeeting,onlineMeetingUrl,webLink,bodyPreview,type,seriesMasterId';
    for(let i=0; next && i<5; i++){ const j=await call('GET', next); out=out.concat(j.value||[]); next=j['@odata.nextLink']||''; }
    return out.map(e=>mapEvent(e, meMail, g.mail)).filter(Boolean).map(m=>Object.assign(m, {people:m.people.filter(p=>p.email!==g.mail)}));   // the group itself isn't a person
  }
  /* What a new meeting (or a change) must have. Returns the cleaned meeting or throws in plain words. */
  function check(m){
    const subject=String((m && m.subject)||'').trim().slice(0,200), where=String((m && m.where)||'').trim().slice(0,200), note=String((m && m.note)||'').trim().slice(0,4000);
    const start=+m.start, end=+m.end;
    if(!subject) throw new Error('Give the meeting a name.');
    if(!isFinite(start) || !isFinite(end)) throw new Error('Pick a day and a time.');
    if(end<=start) throw new Error('The meeting has to end after it starts.');
    if(end-start>12*3600000) throw new Error('A meeting can be up to 12 hours.');
    const seen={}, people=(m.people||[]).filter(p=>p && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lc(p.email)) && !seen[lc(p.email)] && (seen[lc(p.email)]=1)).slice(0,300)
      .map(p=>({name:String(p.name||'').slice(0,120), email:lc(p.email)}));
    let repeat=null;
    if(m.repeat && ['week','2weeks','month'].indexOf(m.repeat.every)>=0){
      const until=m.repeat.until ? String(m.repeat.until).slice(0,10) : '';
      if(until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error('Pick the day it ends.');
      if(until && until<localIso(start).slice(0,10)) throw new Error('A repeating meeting has to end after it starts.');
      repeat={every:m.repeat.every, nth:['first','second','third','fourth','last'].indexOf(m.repeat.nth)>=0 ? m.repeat.nth : '', until};
    }
    return {subject, where, note, start, end, teams:m.teams!==false, people, repeat};
  }
  function maker(){ const P=global.PH && global.PH.me && global.PH.me(), e=lc(P && (P.mail||P.userPrincipalName));
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? {name:P ? ((P.preferred||P.first||'')+' '+(P.last||'')).trim() : '', email:e} : {name:'', email:''}; }
  const utc=ms=>new Date(ms).toISOString().replace(/Z$/,'').replace(/\.\d+$/,'');
  async function create(m){
    const v=check(m);
    if(!v.people.length) throw new Error('Invite at least one person.');
    /* the one who makes it is invited too: the shared calendar is the organizer now, so this is what puts it on their own calendar */
    const mk=maker(); if(mk.email && !v.people.some(p=>p.email===mk.email)) v.people.push(mk);
    if(!real()) return demoCreate(v);
    const g=await group(), tz=tzName();
    const body={subject:v.subject, body:{contentType:'text', content:v.note}, start:{dateTime:localIso(v.start), timeZone:tz}, end:{dateTime:localIso(v.end), timeZone:tz},
      location:{displayName:v.where}, allowNewTimeProposals:true, responseRequested:true,
      attendees:v.people.map(p=>({emailAddress:{address:p.email, name:p.name||p.email}, type:'required'}))};          // never the group: its followers got copies
    if(v.teams){ body.isOnlineMeeting=true; body.onlineMeetingProvider='teamsForBusiness'; }
    if(v.repeat) body.recurrence=repeatOf(v.repeat, v.start, tz);
    return call('POST', '/groups/'+encodeURIComponent(g.id)+'/events', body);
  }
  /* The organizer's own copy of a meeting on the shared calendar (same iCalUId). */
  async function mine(ev){
    if(!ev || !ev.ical) throw new Error('That meeting can’t be found.');
    const j=await call('GET', '/me/events?$filter='+encodeURIComponent("iCalUId eq '"+String(ev.ical).replace(/'/g,"''")+"'")+'&$select=id,isOrganizer,subject');
    const e=(j.value||[]).find(x=>x && x.isOrganizer);
    if(!e) throw new Error('Only the person who made this meeting can change or cancel it.');
    return e;
  }
  /* Microsoft refusing a change on the shared calendar, in plain words (never a delete instead) */
  function plainErr(x){ return x && (x.status===400 || x.status===403) && /organi[sz]er|access is denied|not allowed|permission/i.test(x.message||'') ?
    Object.assign(new Error('Microsoft won’t let Home-Brace change this meeting. Use Open in Outlook to change or cancel it there.'), {status:x.status}) : x; }
  /* scope: 'one' = just this meeting, 'series' = every one in its series (a repeating meeting only) */
  const target=(ev, scope)=>scope==='series' && ev.series && ev.group ? ev.series : ev.id;
  async function change(ev, m, scope){
    const v=check(Object.assign({}, m, {people:[], repeat:null}));
    if(!real()) return demoChange(ev, v, scope);
    if(ev.group){
      const g=await group(), tz=tzName(), id=target(ev, scope), path='/groups/'+encodeURIComponent(g.id)+'/events/'+encodeURIComponent(id);
      const body={subject:v.subject, location:{displayName:v.where}};
      let s=v.start, e=v.end;
      if(scope==='series' && ev.series){        // (ev.group here) every one: the days stay on the repeat; only a new TIME OF DAY is sent
        if(localIso(v.start).slice(11)===localIso(ev.start).slice(11) && v.end-v.start===ev.end-ev.start) s=null;   // same time: leave every meeting's time alone
        else { const ser=await call('GET', path+'?$select=start,end'), first=new Date(whenOf(ser.start, false)), a=new Date(v.start);
          s=new Date(first.getFullYear(), first.getMonth(), first.getDate(), a.getHours(), a.getMinutes()).getTime(); e=s+(v.end-v.start); }
      }
      if(s!==null){ body.start={dateTime:localIso(s), timeZone:tz}; body.end={dateTime:localIso(e), timeZone:tz}; }
      return call('PATCH', path, body).catch(x=>{ throw plainErr(x); });
    }
    const e=await mine(ev);
    return call('PATCH', '/me/events/'+encodeURIComponent(e.id), {subject:v.subject, start:{dateTime:utc(v.start), timeZone:'UTC'}, end:{dateTime:utc(v.end), timeZone:'UTC'}, location:{displayName:v.where}});
  }
  async function cancel(ev, comment, scope){
    if(!real()) return demoCancel(ev, scope);
    if(ev.group){
      const g=await group(), base='/groups/'+encodeURIComponent(g.id)+'/events/', note={comment:String(comment||'').slice(0,1000)};
      if(scope==='series' && ev.series){
        /* "this one and every one after it": the ones already past stay on everyone's calendar - the series just ends the day before */
        const ser=await call('GET', base+encodeURIComponent(ev.series)+'?$select=start,recurrence').catch(x=>{ throw plainErr(x); });
        const first=localIso(whenOf(ser.start, false)).slice(0,10), day=localIso(ev.start).slice(0,10), R=ser.recurrence;
        if(day>first && R && R.pattern && R.range){
          const d=new Date(ev.start), before=localIso(new Date(d.getFullYear(), d.getMonth(), d.getDate()-1, 12).getTime()).slice(0,10);
          const range={type:'endDate', startDate:R.range.startDate, endDate:before, recurrenceTimeZone:R.range.recurrenceTimeZone || tzName()};
          return call('PATCH', base+encodeURIComponent(ev.series), {recurrence:{pattern:R.pattern, range}}).catch(x=>{ throw plainErr(x); });
        }
        return call('POST', base+encodeURIComponent(ev.series)+'/cancel', note).catch(x=>{ throw plainErr(x); });   // from its first one: the whole series
      }
      return call('POST', base+encodeURIComponent(ev.id)+'/cancel', note).catch(x=>{ throw plainErr(x); });
    }
    const e=await mine(ev);
    return call('POST', '/me/events/'+encodeURIComponent(e.id)+'/cancel', {comment:String(comment||'').slice(0,1000)});
  }
  /* A person with no email in Home-Brace's list: their Microsoft account by their exact name (or null). */
  async function byName(name){
    const n=String(name||'').trim(); if(!real() || n.length<3) return null;
    const j=await call('GET', '/users?$top=2&$select=displayName,mail,userPrincipalName&$filter='+encodeURIComponent("displayName eq '"+n.replace(/'/g,"''")+"'"));
    const u=(j.value||[]).filter(x=>x && !/#EXT#/i.test(x.userPrincipalName||''));
    return u.length===1 ? {name:u[0].displayName||n, email:lc(u[0].mail||u[0].userPrincipalName)} : null;
  }

  /* ---------- the mock-up: made-up meetings in this browser only ---------- */
  function demoAll(){
    try{ const a=JSON.parse(ls.get(DEMO_KEY)||'null'); if(Array.isArray(a)) return a; }catch(_){}
    const now=new Date(), at=(dd, h, m)=>{ const d=new Date(now.getFullYear(), now.getMonth(), now.getDate()+dd, h, m); return d.getTime(); };
    const nextWd=dd=>{ let d=new Date(now.getFullYear(), now.getMonth(), now.getDate()+dd); while(d.getDay()===0 || d.getDay()===6) d=new Date(d.getFullYear(), d.getMonth(), d.getDate()+1); return Math.round((d-new Date(now.getFullYear(), now.getMonth(), now.getDate()))/86400000); };
    const P=(n,e,s)=>({name:n, email:e+'@example.test', said:s||'none'});
    const a=[
      {id:'d1', ical:'d1', subject:'Office managers’ meeting', start:at(nextWd(1),8,0), end:at(nextWd(1),8,45), where:'Teams', join:'https://teams.microsoft.com/l/meetup-join/demo', by:{name:'Morgan Hale', email:'morgan.hale@example.test'},
        people:[P('Gabriela Garrison','gabriela.garrison','accepted'), P('Logan Pratt','logan.pratt','accepted'), P('Hayden Moss','hayden.moss')], note:'Monthly goals and the holiday schedule.'},
      {id:'d2', ical:'d2', subject:'Doctors’ huddle', start:at(nextWd(3),12,15), end:at(nextWd(3),12,45), where:'Clovis office', join:'', by:{name:'Morgan Hale', email:'morgan.hale@example.test'},
        people:[P('Dr. Clara Coleman','clara.coleman','accepted'), P('Dr. Thornbury','dr.thornbury','declined')], note:''},
      {id:'d3', ical:'d3', subject:'Front desk training', start:at(nextWd(8),14,0), end:at(nextWd(8),15,0), where:'Teams', join:'https://teams.microsoft.com/l/meetup-join/demo2', by:{name:'Casey Webb', email:'casey.webb@example.test'},
        people:[P('Quinn Quill','quinn.quill','accepted'), P('Avery Brooks','avery.brooks')], note:'New check-in steps.'}];
    ls.set(DEMO_KEY, JSON.stringify(a)); return a;
  }
  const demoSave=a=>ls.set(DEMO_KEY, JSON.stringify(a));
  function demoMe(){ const P=global.PH && global.PH.me && global.PH.me(); return {name:P ? ((P.preferred||P.first||'')+' '+(P.last||'')).trim() || 'You' : 'You', email:lc(P && P.mail) || 'you@example.test'}; }
  function demoList(from, to){ const me=demoMe(); return Promise.resolve(demoAll().filter(m=>m.start<+to && m.end>+from).map(m=>Object.assign({allDay:false, web:''}, m, {mine:lc(m.by.email)===me.email || !!m.yours})).sort((a,b)=>a.start-b.start)); }
  /* the days a repeating rule gives, from its first day to its end day (no end: a year of them, in the sandbox only) */
  function repeatDays(rule, start){
    const d0=new Date(start), out=[], end=rule.until ? new Date(rule.until+'T23:59:59') : new Date(d0.getFullYear()+1, d0.getMonth(), d0.getDate()-1, 23, 59);
    const at=d=>new Date(d.getFullYear(), d.getMonth(), d.getDate(), d0.getHours(), d0.getMinutes()).getTime();
    if(rule.every==='month'){
      const nth=rule.nth || nthOf(d0), wd=d0.getDay();
      for(let k=0; k<120; k++){ const y=d0.getFullYear(), mo=d0.getMonth()+k, f=new Date(y, mo, 1), first=1+((wd-f.getDay()+7)%7), dim=new Date(y, mo+1, 0).getDate();
        const day=nth==='last' ? first+7*Math.floor((dim-first)/7) : first+7*['first','second','third','fourth'].indexOf(nth), d=new Date(y, mo, day);
        if(d>end) break; if(d.getMonth()===((mo%12)+12)%12 && at(d)>=start) out.push(at(d)); }
    } else { const step=rule.every==='2weeks' ? 14 : 7; for(let k=0; k<260; k++){ const d=new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()+k*step); if(d>end) break; out.push(at(d)); } }
    return out;
  }
  let demoN=0;
  function demoCreate(v){ const me=demoMe(), a=demoAll(), id='d'+Date.now()+'x'+(++demoN), len=v.end-v.start, days=v.repeat ? repeatDays(v.repeat, v.start) : [v.start];
    days.forEach((s, i)=>{ const oid=days.length>1 ? id+'-'+i : id;
      a.push({id:oid, ical:oid, subject:v.subject, start:s, end:s+len, where:v.where, note:v.note, join:v.teams ? 'https://teams.microsoft.com/l/meetup-join/demo-'+id : '', by:me, yours:true, group:true,
        series:v.repeat ? id : '', people:v.people.map(p=>Object.assign({said:'none'}, p))}); });
    demoSave(a); return Promise.resolve({id}); }
  function demoMine(m){ return m.group || m.yours || lc(m.by.email)===demoMe().email; }
  const demoPick=(a, ev, scope)=>scope==='series' && ev.series && ev.group ? a.filter(x=>x.series===ev.series) : a.filter(x=>x.id===ev.id);
  function demoChange(ev, v, scope){ const a=demoAll(), ms=demoPick(a, ev, scope); if(!ms.length) return Promise.reject(new Error('That meeting can’t be found.'));
    if(!ms.every(demoMine)) return Promise.reject(new Error('Only the person who made this meeting can change or cancel it.'));
    const t=new Date(v.start), len=v.end-v.start, all=scope==='series' && ev.series && ev.group;
    const sameTime=all && localIso(v.start).slice(11)===localIso(ev.start).slice(11) && len===ev.end-ev.start;     // as Microsoft: a rename leaves every one's time alone
    ms.forEach(m=>{ let s=v.start, e=v.end;
      if(all){ if(sameTime){ s=m.start; e=m.end; } else { const d=new Date(m.start); s=new Date(d.getFullYear(), d.getMonth(), d.getDate(), t.getHours(), t.getMinutes()).getTime(); e=s+len; } }
      Object.assign(m, {subject:v.subject, start:s, end:e, where:v.where}); });
    demoSave(a); return Promise.resolve({}); }
  function demoCancel(ev, scope){ const a=demoAll(), ms=demoPick(a, ev, scope).filter(m=>!(scope==='series' && ev.group) || m.start>=ev.start); if(!ms.length) return Promise.reject(new Error('That meeting can’t be found.'));
    if(!ms.every(demoMine)) return Promise.reject(new Error('Only the person who made this meeting can change or cancel it.'));
    const gone=new Set(ms.map(m=>m.id)); demoSave(a.filter(x=>!gone.has(x.id))); return Promise.resolve({}); }

  global.PH_MEET={MEET_LIVE, on, real, list, create, change, cancel, byName, ask, group, EXTRA, GROUP_NAME,
    _t:{mapEvent, whenOf, check, utc, isoDay, call, localIso, tzName, repeatOf, nthOf, isLastWeek, plainErr, repeatDays}};
})(typeof window!=='undefined' ? window : globalThis);
