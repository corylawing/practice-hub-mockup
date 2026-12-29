/* PRACTICE BEACON (28/12/2026) - the live site's window onto the leads (api-push/leads). Made-up people only.
       node test/leads.test.js
   It must: refuse anyone not signed in to the practice or not on a Home-Brace page; keep the keys to itself; send back
   COUNTS per office and never a person; never give half a month as if it were the whole. */
const path=require('path');
let F=null; try{ F=require(path.join(__dirname,'..','api-push','leads','index.js')); }catch(_){}
const ok=[],bad=[]; const t=(n,v)=>{ let r=false; try{ r=!!(typeof v==='function'?v():v); }catch(_){ r=false; } (r?ok:bad).push(n); };
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const done=()=>{ ok.forEach(n=>console.log('  PASS  '+n)); bad.forEach(n=>console.log('  FAIL  '+n)); console.log(ok.length+' passed, '+bad.length+' failed'); process.exit(bad.length?1:0); };
if(!F){ bad.push('the server piece loads'); done(); }
const T=F._t, LIVE='https://kind-hill-00da87410.3.azurestaticapps.net';
const K1='pit-made-up-one', K2='pit-made-up-two';
let env={PRACTICE_BEACON_KEY:K1, PRACTICE_BEACON_KEY_SOUTH_TOWN:K2}, now=Date.parse('2026-12-28T15:00:00Z'), calls=[], down=null;
const ST=['Web Contact','Called + VM 1','Interested','Appointment Scheduled','Cancelled Appointment','No Show','Pending','Observation','Scheduled to Start','Declined Treatment (At Consult)','Started Treatment','Not Ready for Exam (Nurture)','Not Candidate / Do Not Contact','Existing Patient'];
const stages=p=>ST.map((name,i)=>({id:p+i, name, position:i}));
const PIPES={[K1]:[{id:'pA', name:'Northtown - New Patient Opportunities', stages:stages('a')}, {id:'pB', name:'East Bay - New Patient Opportunities', stages:stages('b')}, {id:'pX', name:'Recall Campaign', stages:stages('x')}],
             [K2]:[{id:'pC', name:'New Patient Opportunities', stages:stages('c').concat({id:'c99', name:'Brand New Step', position:99})}]};
let seq=0; const card=(p, s, n, day)=>Array.from({length:n||1}, ()=>({id:'o'+(++seq), pipelineId:{a:'pA',b:'pB',x:'pX',c:'pC'}[p], pipelineStageId:p+(s==='Brand New Step'?99:ST.indexOf(s)), createdAt:(day||'2026-11-12')+'T18:00:00.000Z',
  name:'Zelda Quill', contact:{id:'z'+seq, name:'Zelda Quill', phone:'+15755550123', email:'zelda@example.com'}}));
let CARDS={[K1]:[].concat(card('a','Web Contact',3), card('a','Existing Patient',8), card('a','Pending',2), card('a','Started Treatment',1), card('a','Not Candidate / Do Not Contact',4), card('a','No Show'), card('a','Called + VM 1',120), card('x','Started Treatment',5)),
           [K2]:[].concat(card('c','Appointment Scheduled',2), card('c','Cancelled Appointment'), card('c','Observation'), card('c','Scheduled to Start'), card('c','Declined Treatment (At Consult)'), card('c','Started Treatment',2), card('c','Not Ready for Exam (Nurture)'), card('c','Brand New Step'))};
const res=(status, body)=>({ok:status<300, status, json:async()=>body});
T.setDeps({ env:()=>env, now:()=>now, verify:async idt=>{ if(idt!=='good-signin') throw new Error('not signed in'); return {}; },
  fetch:async (url, opts)=>{ const key=String(opts.headers.Authorization||'').replace('Bearer ',''), u=new URL(url); calls.push({path:u.pathname, q:u.searchParams, key, method:opts.method||'GET'});
    if(down && down(u, key)) return res(500, {message:'broken '+key});
    if(!PIPES[key]) return res(401, {message:'Invalid token '+key});
    if(u.pathname==='/contacts/search') return res(200, {contacts:[{locationId:'loc-'+key, firstName:'Zelda', lastName:'Quill'}]});
    if(u.pathname==='/opportunities/pipelines') return res(200, {pipelines:PIPES[key]});
    if(u.pathname==='/opportunities/search'){ const pg=+u.searchParams.get('page')||1, L=CARDS[key]; return res(200, {opportunities:L.slice((pg-1)*100, pg*100), meta:{total:L.length}}); }
    return res(404, {}); } });
const call=async (body, origin, method)=>{ const ctx={}; await F(ctx, {method:method||'POST', headers:{origin:origin===undefined?LIVE:origin}, body:JSON.stringify(body)}); return {status:ctx.res.status, headers:ctx.res.headers, raw:String(ctx.res.body), body:JSON.parse(ctx.res.body||'{}')}; };
const by=(r,o)=>(r.body.lists||[]).find(x=>x.office===o);

(async()=>{
  let r=await call({idt:'good-signin', ym:'2026-11'}, 'https://evil.example.com');
  t('a page that is not Home-Brace is refused', r.status===403 && !calls.length);
  r=await call({idt:'nope', ym:'2026-11'}); t('someone not signed in to the practice is refused', r.status===401 && r.body.signin===true && !calls.length);
  for(const ym of ['', '2026-13', '2026-1', 'all', null]) { r=await call({idt:'good-signin', ym}); t('a month that isn’t one ('+ym+') is refused', r.status===400 && !calls.length); }
  const keep=env; env={}; r=await call({idt:'good-signin', ym:'2026-11'}); env=keep;
  t('no keys in the site settings -> says so (503 setup), asks nothing', r.status===503 && r.body.code==='setup' && !calls.length);

  r=await call({idt:'good-signin', ym:'2026-11'}); const N=by(r,'Northtown'), E=by(r,'East Bay'), S=by(r,'South Town');
  t('one line per office list, named by the list', r.status===200 && r.body.lists.length===3 && !!N && !!E);
  t('a list with no office in its name takes it from the setting’s name (PRACTICE_BEACON_KEY_SOUTH_TOWN)', !!S);
  t('other lists (a recall campaign) are not leads', !r.body.lists.some(x=>/Recall/.test(x.office)));
  t('every card is counted, over more than one page', N && N.cards===139);
  t('existing patients are counted on their own', N && N.existing===8);
  t('booked = got an appointment or further (Pending = came for the exam - Selene 28/12); started = Started Treatment', N && N.booked===4 && N.won===1);
  t('every step from Appointment Scheduled to Started Treatment is booked; nurture and not-candidate are not', S && S.cards===10 && S.booked===8 && S.won===2);
  t('steps: every step with a count, existing patients out, adding up to the leads (Selene 29/12)', [N,E,S].every(L=>L.steps.every(x=>x.n>0 && !/existing/i.test(x.s)) && L.steps.reduce((a,x)=>a+x.n,0)===L.cards-L.existing));
  t('steps: the booked ones add up to booked', [N,E,S].every(L=>L.steps.filter(x=>x.k==='booked').reduce((a,x)=>a+x.n,0)===L.booked));
  t('steps: not a candidate, not ready and still being called are told apart; a new step is "open"', eq(N.steps.find(x=>/^Not Candidate/.test(x.s)), {s:'Not Candidate / Do Not Contact', n:4, k:'out'}) && S.steps.find(x=>/Nurture/.test(x.s)).k==='later' && N.steps.find(x=>x.s==='Called + VM 1').k==='open' && S.steps.find(x=>x.s==='Brand New Step').k==='open');
  t('an office with no cards that month is 0, not missing', E && E.cards===0 && E.booked===0 && E.won===0 && E.existing===0);
  t('a step Home-Brace doesn’t know is said, and its card is still a lead', eq(r.body.newSteps, ['Brand New Step']));
  t('NEVER A PERSON: no name, phone, email or id leaves', !/Zelda|Quill|5550123|example\.com|"o\d+"|loc-/.test(r.raw));
  t('the keys are never in an answer', r.raw.indexOf('pit-')<0);
  t('only the page that asked may read it', r.headers['Access-Control-Allow-Origin']===LIVE && r.headers['Cache-Control']==='no-store');
  const s=calls.filter(c=>c.path==='/opportunities/search');
  t('Practice Beacon is asked for that month only', s.length>0 && s.every(c=>c.q.get('date')==='11-01-2026' && c.q.get('endDate')==='11-30-2026'));
  t('it only ever reads', calls.every(c=>c.method==='GET' || c.path==='/contacts/search'));

  const n=calls.length; await call({idt:'good-signin', ym:'2026-11'}); t('kept 10 minutes: asking again asks Practice Beacon nothing', calls.length===n);
  now+=11*60e3; await call({idt:'good-signin', ym:'2026-11'}); t('then read again', calls.length>n);
  T.reset(); calls=[]; await Promise.all([1,2,3].map(()=>call({idt:'good-signin', ym:'2026-11'})));
  t('three people at once = one read', calls.filter(c=>c.path==='/opportunities/pipelines').length===2);

  T.reset(); CARDS[K1].push(...card('b','Started Treatment',3,'2026-08-05')); r=await call({idt:'good-signin', ym:'2026-11'});
  t('cards from another month are never counted, even if the date filter were ignored', by(r,'East Bay').cards===0);
  T.reset(); CARDS[K1].push(CARDS[K1][0]); r=await call({idt:'good-signin', ym:'2026-11'}); t('the same card twice counts once', by(r,'Northtown').cards===139);

  T.reset(); down=(u,k)=>k===K2; r=await call({idt:'good-signin', ym:'2026-11'});
  t('one key not working -> an error, never half the practice as if it were all of it', r.status===502 && !r.body.lists && r.raw.indexOf('pit-')<0);
  T.reset(); down=u=>u.searchParams.get('page')==='2'; r=await call({idt:'good-signin', ym:'2026-11'}); t('a page of cards missing -> an error, never a low number', r.status===502 && !r.body.lists);
  down=null; r=await call({idt:'good-signin', ym:'2026-11'}); t('a failed read isn’t remembered: the next one works', r.status===200);
  T.reset(); env={PRACTICE_BEACON_KEY:'pit-old'}; r=await call({idt:'good-signin', ym:'2026-11'}); t('a key Practice Beacon refuses -> said without its words or the key', r.status===502 && r.body.code==='auth' && r.raw.indexOf('pit-')<0);
  done();
})().catch(e=>{ bad.push('threw: '+e.message); done(); });
