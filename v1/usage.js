/* ADMIN -> USAGE: the adoption dashboard (10/11/2026). Cory: the practice asked "to put in ADMIN so dashboard to see usage
   of Home-Brace (non admins). Who is logging in per different period. Basic an adoption dashboard" - "Make it a real
   adoption dashboard. Not too much but very clear with a few tiles".
   Reads every person's visit record (ph_use_<email>, written by user.js useTick: who, which section, which day) and
   lays it against the team list: four tiles (adoption, using it today, work days used, never signed in), people per day,
   by office, the sections used, and everyone in a table. Admins are left out unless "Include admins" is ticked.
   Counting starts the day this went live - there was nothing recorded before. Loaded on demand (PH.usageReady). */
(function(global){
  'use strict';
  const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const pad=n=>String(n).padStart(2,'0');
  const isoDay=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const parseDay=s=>{ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'')); return m ? new Date(+m[1], +m[2]-1, +m[3]) : null; };
  const addDays=(s,n)=>{ const d=parseDay(s); d.setDate(d.getDate()+n); return isoDay(d); };

  /* ---------- the sums (pure - test/usage.test.js) ---------- */
  /* WORK DAYS ONLY (22/12/2026). Cory: "Our usage in the app is wrong it counts 7 days when a practice is 5 work days not
     weekends." Days used, the periods and the chart are Monday to Friday, minus the practice's paid holidays (Payroll's
     own list, Heather's changes included). A weekend visit still makes someone a user of Home-Brace and of the apps they
     opened; it is only never a work day. */
  const isWork=(d, closed)=>{ const g=parseDay(d).getDay(); return g>0 && g<6 && (closed||[]).indexOf(d)<0; };
  const workBack=(today, n, closed)=>{ let d=today, left=n; for(let i=0;i<400;i++){ if(isWork(d, closed) && --left===0) break; d=addDays(d,-1); } return d; };
  const PERIODS=[['today','Today'],['7d','5 work days'],['30d','20 work days'],['month','This month'],['last','Last month']];
  function period(kind, today, closed){
    const t=parseDay(today);
    if(kind==='today') return {from:today, to:today};
    if(kind==='7d') return {from:workBack(today, 5, closed), to:today};
    if(kind==='month') return {from:today.slice(0,8)+'01', to:today};
    if(kind==='last'){ const f=new Date(t.getFullYear(), t.getMonth()-1, 1), l=new Date(t.getFullYear(), t.getMonth(), 0); return {from:isoDay(f), to:isoDay(l)}; }
    return {from:workBack(today, 20, closed), to:today};                                 // 20 work days = 4 working weeks
  }
  function daysIn(from, to){ const out=[]; for(let d=from; d<=to; d=addDays(d,1)) out.push(d); return out; }
  const normName=n=>String(n||'').replace(/"[^"]*"|\([^)]*\)/g,'').trim().toLowerCase().replace(/\s+/g,' ');
  const keyOf=r=>{ if(!r) return ''; const m=String(r.email||'').trim().toLowerCase(); if(m) return m;
    const e=String(r.empId||'').trim().toLowerCase(); if(e) return 'emp:'+e; const n=normName(r.name); return n ? 'name:'+n : ''; };
  const isAdminTeams=teams=>(teams||[]).some(t=>/^admin$/i.test(String(t).trim()));
  /* Everyone on the team list, each with their visit record if they have one. `raw` is the list as loaded (rosterRows),
     `view` the same rows with Admin's changes (rosterView, same order); a record is matched by the key sign-in found
     them under, then by email, then by name. Visits from people not on the list come back as extras. */
  function people(raw, view, records){
    view=view||raw||[]; raw=raw||view;
    const recs=(records||[]).filter(r=>r && typeof r==='object' && (r.off || (r.d && typeof r.d==='object')));
    const byKey={}, byMail={}, byName={};
    recs.forEach(r=>{ if(r.rk) byKey[String(r.rk).toLowerCase()]=r; if(r.email) byMail[String(r.email).toLowerCase()]=r; const n=normName(r.name); if(n) byName[n]=r; });
    const used=new Set();
    const list=view.filter(v=>v && !(v.status && /inactive|terminated|former|left/i.test(v.status))).map((v,i)=>{
      const w=raw[view.indexOf(v)]||v;
      const rec=byKey[keyOf(w)] || byKey[keyOf(v)] || (v.email && byMail[String(v.email).toLowerCase()]) || byName[normName(v.name)] || null;
      if(rec) used.add(rec);
      return {name:v.name||'', email:String(v.email||'').toLowerCase(), offices:v.offices||[], teams:v.teams||[], access:v.access||null, admin:isAdminTeams(v.teams) || !!(v.access && v.access.admin==='manage') || !!(rec && rec.admin), rec, listed:true};
    });
    recs.filter(r=>!used.has(r)).forEach(r=>list.push({name:r.name||r.email, email:r.email||'', offices:[], teams:[], admin:!!r.admin, rec:r, listed:false}));
    return list.filter(x=>!(x.rec && x.rec.off));                     // asked not to be tracked: never in any number
  }
  /* One period: the tiles, people per day, by office, by section, and each person's line. */
  /* COUNTING STARTS THE DAY IT WENT LIVE (12/11/2026). Cory, of "30 days" drawn as 27 empty days and 3 bars: "Probably
     don't need to show the months before this was live". A period now starts no earlier than the first visit Home-Brace
     ever counted (anyone's): the chart, Days used ("of 3", not "of 30"), the office and section counts all start there.
     A period wholly before it is empty (and Admin doesn't offer it - see paint). */
  const dayOf=iso=>{ const d=new Date(iso); return isNaN(d) ? String(iso||'').slice(0,10) : isoDay(d); };
  function countedFrom(list){ const f=(list||[]).map(x=>x.rec && x.rec.first).filter(Boolean).sort()[0]; return f ? dayOf(f) : ''; }
  function summary(list, opts){
    const today=opts.today, closed=opts.closed||[], p0=period(opts.kind, today, closed), inc=opts.includeAdmins, since=countedFrom(list);
    const p={from:(since && since>p0.from) ? since : p0.from, to:p0.to}, days=p.from<=p.to ? daysIn(p.from, p.to) : [],
      work=opts.kind==='today' ? days : days.filter(d=>isWork(d, closed));                 // Today is today, even on a Saturday
    const ppl=list.filter(x=>inc || !x.admin);
    const cameOn=(x, ds)=>!x.rec ? 0 : ds.filter(d=>x.rec.d[d] && x.rec.d[d].n>0).length;
    const rows=ppl.map(x=>Object.assign({}, x, {days:cameOn(x, work), last:x.rec ? x.rec.last||'' : '', state:cameOn(x, days) ? 'using' : x.rec ? 'quiet' : 'never'}));
    /* NEVER SIGNED IN = NOT COUNTED (26/11/2026). Cory: "You shouldn't count people who have never logged in, even if they
       have access." Adoption, office bars and days are out of the people who have signed in at least once; the ones who
       never have are their own tile and list, outside every percentage. */
    const everyone=rows.filter(x=>x.listed), listed=everyone.filter(x=>x.rec), active=listed.filter(x=>x.state==='using');
    const chartFrom=workBack(today, 5, closed), chartDays=opts.kind==='today' ? daysIn((since && since>chartFrom) ? since : chartFrom, today).filter(d=>d===today || isWork(d, closed)) : work;
    const perDay=chartDays.map(d=>({d, n:rows.filter(x=>x.rec && x.rec.d[d] && x.rec.d[d].n>0).length}));
    const offices=[...new Set([].concat(opts.offices||[], ...listed.map(x=>x.offices)))].filter(Boolean);
    const byOffice=offices.map(o=>{ const at=listed.filter(x=>x.offices.indexOf(o)>=0); return {o, total:at.length, active:at.filter(x=>x.state==='using').length}; })
      .filter(r=>r.total).sort((a,b)=>(b.active/b.total)-(a.active/a.total) || b.total-a.total);
    const secs={};
    rows.forEach(x=>{ if(!x.rec) return; const seen=new Set(); days.forEach(d=>{ const e=x.rec.d[d]; if(e && e.p) Object.keys(e.p).forEach(k=>seen.add(k)); }); seen.forEach(k=>{ secs[k]=(secs[k]||0)+1; }); });
    const bySection=Object.keys(secs).map(k=>({k, n:secs[k]})).sort((a,b)=>b.n-a.n);
    const firstEver=list.map(x=>x.rec && x.rec.first).filter(Boolean).sort()[0]||'';
    return {from:p.from, to:p.to, days:work.length, rows, perDay, byOffice, bySection, firstEver, since, before:!days.length,
      total:listed.length, active:active.length, adoption:listed.length ? active.length/listed.length : null,
      today:listed.filter(x=>x.rec && x.rec.d[today] && x.rec.d[today].n>0).length,
      avgDays:active.length && work.length ? active.reduce((a,x)=>a+x.days,0)/active.length : null,
      never:everyone.filter(x=>!x.rec).length, days_:days};
  }

  /* ---------- reading every record ---------- */
  function load(){
    const S=global.PH_STORE; if(!S) return Promise.resolve([]);
    if(global.PH && PH.isLive && PH.isLive()) return S.getAll('ph_use_').then(o=>Object.keys(o||{}).map(k=>o[k]));
    const keys=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k && k.indexOf('ph_use_')===0) keys.push(k); } }catch(_){}
    return Promise.all(keys.map(k=>S.get(k).catch(()=>null)));
  }

  /* The practice's paid holidays, the same list Payroll pays from (its rules + Heather's changes). No list = weekends only. */
  let HOL_ED=null;
  const loadClosed=()=>{ const S=global.PH_STORE; return S ? Promise.resolve(S.get('ph_pay_holidays')).then(x=>{ HOL_ED=x; }, ()=>{}) : Promise.resolve(); };
  function closedDays(today){
    const R=global.PAYRULES; if(!R || !R.holidaysFor || !R.withEdits) return [];
    const y=+today.slice(0,4); try{ return R.withEdits([].concat(R.holidaysFor(y-1), R.holidaysFor(y)), HOL_ED).map(h=>h.d); }catch(_){ return []; }
  }

  /* ---------- looks ---------- */
  let CSS=false;
  function styles(){
    if(CSS) return; CSS=true;
    const s=document.createElement('style');
    s.textContent=`
    .use-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px}
    .use-top .chip{border:1px solid var(--line,#E4E8EE);background:#fff;border-radius:99px;padding:6px 13px;font:inherit;font-size:13px;font-weight:700;color:var(--soft,#56627A);cursor:pointer}
    .use-top .chip.on{background:var(--navy,#0F2A4A);border-color:var(--navy,#0F2A4A);color:#fff}
    .use-top label{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--soft,#56627A);cursor:pointer}
    .use-since{font-size:12.5px;color:var(--soft,#56627A);margin:-6px 0 14px}
    .use-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}
    @media (max-width:520px){ .use-tile{padding:13px 14px} .use-tile .v{font-size:28px} }
    .use-tile{background:#fff;border:1px solid var(--line,#E4E8EE);border-radius:var(--radius,14px);box-shadow:var(--shadow,none);padding:16px 18px}
    .use-tile .k{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--soft,#56627A)}
    .use-tile .v{font-size:34px;font-weight:800;color:var(--navy,#0F2A4A);line-height:1.15;margin-top:4px;font-variant-numeric:tabular-nums}
    .use-tile .s{font-size:13px;color:var(--soft,#56627A);margin-top:2px}
    .use-tile button.s{border:0;background:none;padding:0;font:inherit;font-size:13px;color:var(--teal-600,#0F827E);font-weight:700;cursor:pointer;text-decoration:underline}
    .use-meter{height:6px;border-radius:99px;background:var(--line,#E4E8EE);margin-top:10px;overflow:hidden}
    .use-meter i{display:block;height:100%;border-radius:99px;background:var(--teal,#149B96)}
    .use-card{background:#fff;border:1px solid var(--line,#E4E8EE);border-radius:var(--radius,14px);box-shadow:var(--shadow,none);padding:16px 18px;margin-bottom:14px}
    .use-card h3{margin:0 0 2px;font-size:15px;color:var(--navy,#0F2A4A)}
    .use-card .sub{margin:0 0 12px;font-size:12.5px;color:var(--soft,#56627A)}
    .use-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    @media (max-width:760px){ .use-two{grid-template-columns:1fr} }
    .use-two .use-card{margin-bottom:0}
    .use-chart{display:flex;align-items:flex-end;gap:2px;height:140px;padding-top:6px;border-bottom:1px solid var(--line,#E4E8EE);position:relative}
    .use-chart .b{flex:1 1 0;min-width:2px;display:flex;align-items:flex-end;height:100%;cursor:default;outline:none}
    .use-chart .b i{display:block;width:100%;max-width:26px;margin:0 auto;background:var(--teal,#149B96);border-radius:4px 4px 0 0;min-height:2px}
    .use-chart .b.zero i{background:var(--line,#E4E8EE)}
    .use-chart .b:hover i,.use-chart .b:focus i{background:var(--teal-600,#0F827E)}
    .use-chart .ymax{position:absolute;left:0;top:-2px;font-size:11px;color:var(--soft,#56627A);background:#fff;padding-right:4px}
    .use-x{display:flex;justify-content:space-between;font-size:11.5px;color:var(--soft,#56627A);margin-top:4px}
    .use-bars{display:flex;flex-direction:column;gap:9px}
    .use-bar{display:grid;grid-template-columns:minmax(80px,120px) 1fr auto;align-items:center;gap:10px;font-size:13px}
    .use-bar .t{height:8px;border-radius:99px;background:var(--line,#E4E8EE);overflow:hidden}
    .use-bar .t i{display:block;height:100%;background:var(--teal,#149B96);border-radius:99px}
    .use-bar .n{font-variant-numeric:tabular-nums;color:var(--soft,#56627A);white-space:nowrap}
    .use-bar .n b{color:var(--navy,#0F2A4A)}
    .use-tbl{width:100%;border-collapse:collapse;font-size:13.5px;min-width:620px}
    .use-tbl th{font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--soft,#56627A);text-align:left;padding:9px 10px;border-bottom:1px solid var(--line,#E4E8EE);background:#fafbfc}
    .use-tbl td{padding:9px 10px;border-bottom:1px solid var(--line,#E4E8EE);vertical-align:middle}
    .use-tbl td.n{text-align:right;font-variant-numeric:tabular-nums}.use-tbl th.n{text-align:right}
    .use-tbl tr:last-child td{border-bottom:0}
    .use-wrap{overflow-x:auto}
    .use-pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:700;white-space:nowrap}
    .use-pill.using{background:var(--good-soft,#E7F4EE);color:#1d6b46}
    .use-pill.quiet{background:#FFF4DC;color:#8a5a00}
    .use-pill.never{background:var(--bad-soft,#FBEAE7);color:#9a2f1e}
    .use-pill.off{background:#eef2f7;color:#56627A}
    .use-tip{position:fixed;z-index:9500;background:var(--navy,#0F2A4A);color:#fff;font-size:12.5px;font-weight:600;padding:6px 10px;border-radius:8px;pointer-events:none;white-space:nowrap}
    .use-empty{font-size:13.5px;color:var(--soft,#56627A);padding:6px 0}
    .use-me{font-size:13px;color:var(--soft,#56627A);margin:4px 2px 0}
    .use-me button{border:0;background:none;padding:0;margin-left:4px;font:inherit;font-size:13px;color:var(--teal-600,#0F827E);font-weight:700;cursor:pointer;text-decoration:underline}`;
    document.head.appendChild(s);
  }
  const fmtDay=s=>{ const d=parseDay(String(s).slice(0,10)); return d ? d.toLocaleDateString([], {weekday:'short', month:'short', day:'numeric'}) : ''; };
  const fmtShort=s=>{ const d=parseDay(String(s).slice(0,10)); return d ? d.toLocaleDateString([], {month:'short', day:'numeric'}) : ''; };
  function lastSeen(iso, today){
    if(!iso) return '—';
    const day=isoDay(new Date(iso)); if(day===today) return 'Today';
    if(day===addDays(today,-1)) return 'Yesterday';
    return fmtShort(day);
  }
  const secName=k=>{ const n=((global.PH && PH.NAV)||[]).find(x=>x.k===k); return n ? String(n.n).replace(/^[^A-Za-z]+/,'') : (k==='other' ? 'Other' : k.charAt(0).toUpperCase()+k.slice(1)); };
  const pct=x=>x==null ? '—' : Math.round(x*100)+'%';

  /* Each tool against the people who HAVE it (26/11/2026, Cory: "if we have 20 users in Home-Brace but only 4 have access
     to chat it shouldn't count the 20 users but the 4"): review.js knows who has what. Until it has answered (or on a page
     without it) the old count shows. */
  let CTX=null, CTX_P=null;
  function TOOLUSE(S){ const R=global.PH_REVIEW; return (R && CTX && S.days_) ? R.toolUse(S.rows, S.days_, CTX) : null; }
  function wantCtx(el){ const R=global.PH_REVIEW; if(!R || CTX || CTX_P) return;
    CTX_P=R.context().then(c=>{ CTX=c; if(el.isConnected && DATA) paint(el); }, ()=>{ CTX_P=null; }); }

  /* ---------- the page ---------- */
  let KIND='30d', ADMINS=false, WHO='all', LAST='', DATA=null;
  function mountAdmin(host, opts){
    styles();
    let el=host.querySelector(':scope > .use-admin');
    if(!el){ host.innerHTML='<div class="use-admin"><div class="use-empty">Loading usage…</div></div>'; el=host.firstChild; LAST=''; }
    const force=!!(opts && opts.force);
    if(el._busy && !force) return;
    el._busy=true;
    Promise.all([load(), loadClosed()]).then(([recs])=>{ el._busy=false; if(!el.isConnected) return;
        /* the team list counts too: it can land after the visits, and then the page must be drawn again (26/11/2026) */
        const P0=global.PH||{}, sig=JSON.stringify(recs)+'#'+JSON.stringify(HOL_ED)+'#'+(P0.rosterRows ? P0.rosterRows().length : 0)+'#'+(P0.rosterView ? JSON.stringify(P0.rosterView().map(r=>[r.email, r.teams, r.offices])).length : 0);
        if(!force && sig===LAST && el.querySelector('.use-tiles')) return; LAST=sig; DATA=recs; paint(el); wantCtx(el); },
      e=>{ el._busy=false; if(!el.isConnected || el.querySelector('.use-tiles')) return; el.innerHTML='<div class="intro">Usage couldn’t load: '+esc((e && e.message)||'SharePoint didn’t answer')+'</div>'; });
  }
  function paint(el){
    const P=global.PH||{}, today=isoDay(new Date());
    let list=people(P.rosterRows ? P.rosterRows() : [], P.rosterView ? P.rosterView() : [], DATA||[]);
    /* THE SANDBOX has no real visits (only this browser's), so it showed nothing: it uses the Monthly review's made-up
       visits instead (26/11/2026), clearly marked. The live site never does. */
    const SAMPLE=!(P.isLive && P.isLive()) && !!(global.PH_REVIEW && global.PH_REVIEW.sample);
    if(SAMPLE) list=global.PH_REVIEW.sample(list);
    const closed=closedDays(today), since=countedFrom(list), offered=PERIODS.filter(p=>!since || p[0]==='today' || period(p[0], today, closed).to>=since);
    if(!offered.some(p=>p[0]===KIND)) KIND='30d';
    const S=summary(list, {kind:KIND, today, closed, includeAdmins:ADMINS, offices:P.officeNames ? P.officeNames() : []});
    const cut=!!(S.since && KIND!=='today' && S.since>period(KIND, today, closed).from);           // the period starts where counting began
    const label=cut ? 'since '+fmtShort(S.since) : ((PERIODS.find(p=>p[0]===KIND)||[])[1]||'');
    let h='<div class="use-top" role="group" aria-label="Period">'+offered.map(p=>'<button type="button" class="chip'+(KIND===p[0]?' on':'')+'" data-k="'+p[0]+'" aria-pressed="'+(KIND===p[0])+'">'+p[1]+'</button>').join('')+
      '<label><input type="checkbox" data-adm'+(ADMINS?' checked':'')+'> Include admins</label></div>';
    h+='<p class="use-since">'+(SAMPLE ? '<span style="font-weight:700;color:#8a5a00;background:#FFF4DC;border-radius:99px;padding:2px 9px;margin-right:6px">Sandbox: made-up visits</span>' : '')+'<b>'+esc(fmtDay(S.from))+(S.from!==S.to?' – '+esc(fmtDay(S.to)):'')+'</b>'+(S.since ? ' · Home-Brace has counted visits since '+esc(fmtShort(S.since))+(S.since>period(KIND, today, closed).from && KIND!=='today' ? ', so this starts there' : '')+'.' : ' · Nothing counted yet - visits count from the day this went live.')+'</p>';
    h+='<div class="use-tiles">'+
      '<div class="use-tile"><div class="k">Adoption · '+esc(label)+'</div><div class="v">'+pct(S.adoption)+'</div><div class="s">'+S.active+' of the '+S.total+' people who have signed in</div><div class="use-meter" aria-hidden="true"><i style="width:'+Math.round((S.adoption||0)*100)+'%"></i></div></div>'+
      '<div class="use-tile"><div class="k">Using it today</div><div class="v">'+S.today+'</div><div class="s">'+(S.today===1?'person':'people')+' so far today</div></div>'+
      '<div class="use-tile"><div class="k">Work days used</div><div class="v">'+(S.avgDays==null?'—':(Math.round(S.avgDays*10)/10))+'</div><div class="s">'+(S.avgDays==null?(S.active ? 'no work days yet' : 'no one yet'):'of '+S.days+' work '+(S.days===1?'day':'days')+', on average, for those using it')+'</div></div>'+
      '<div class="use-tile"><div class="k">Never signed in</div><div class="v">'+S.never+'</div>'+(S.never?'<button type="button" class="s" data-who="never">See who →</button><div class="s">not in any percentage</div>':'<div class="s">Everyone has been in</div>')+'</div>'+
      '</div>';
    const max=Math.max(1, ...S.perDay.map(x=>x.n));
    h+='<div class="use-card"><h3>People using it each day</h3><p class="sub">'+(KIND==='today'?'The last 5 work days':'Each work day of the period')+(ADMINS?'':', admins left out')+'. Weekends and paid holidays are not counted.</p>'+
      '<div class="use-chart" role="img" aria-label="People using Home-Brace each day"><span class="ymax">'+max+'</span>'+
      S.perDay.map(x=>'<span class="b'+(x.n?'':' zero')+'" tabindex="0" data-tip="'+esc(fmtDay(x.d))+': '+x.n+' '+(x.n===1?'person':'people')+'" aria-label="'+esc(fmtDay(x.d))+': '+x.n+'"><i style="height:'+Math.max(2, Math.round(x.n/max*100))+'%"></i></span>').join('')+'</div>'+
      (S.perDay.length ? '<div class="use-x"><span>'+esc(fmtShort(S.perDay[0].d))+'</span>'+(S.perDay.length>2?'<span>'+esc(fmtShort(S.perDay[Math.floor(S.perDay.length/2)].d))+'</span>':'')+(S.perDay.length>1?'<span>'+esc(fmtShort(S.perDay[S.perDay.length-1].d))+'</span>':'')+'</div>' : '')+'</div>';
    h+='<div class="use-two"><div class="use-card"><h3>By office</h3><p class="sub">Of the people who have signed in, who used it '+esc(label.toLowerCase())+'.</p><div class="use-bars">'+
      (S.byOffice.length ? S.byOffice.map(r=>'<div class="use-bar"><span>'+esc(r.o)+'</span><span class="t"><i style="width:'+Math.round(r.active/r.total*100)+'%"></i></span><span class="n"><b>'+r.active+'</b> of '+r.total+' · '+pct(r.active/r.total)+'</span></div>').join('') : '<div class="use-empty">No offices on the team list.</div>')+'</div></div>'+
      '<div class="use-card"><h3>What they use</h3>'+(TOOLUSE(S) ?
        '<p class="sub">Of the people who have each app (and have signed in): how many opened it, and how many did work in it (saved something), '+esc(label.toLowerCase())+'.</p><div class="use-bars">'+
        (TOOLUSE(S).length ? TOOLUSE(S).slice().sort((a,b)=>(b.used/b.have)-(a.used/a.have) || b.have-a.have).map(r=>'<div class="use-bar"><span>'+esc(r.n)+'</span><span class="t"><i style="width:'+Math.round(r.used/r.have*100)+'%"></i></span><span class="n"><b>'+r.opened+'</b> of '+r.have+' opened'+(r.worked ? ' · <b>'+r.worked+'</b> did work' : '')+'</span></div>').join('') : '<div class="use-empty">Nothing yet.</div>')
        : '<p class="sub">How many people opened each section, '+esc(label.toLowerCase())+'.</p><div class="use-bars">'+
        (S.bySection.length ? S.bySection.map(r=>'<div class="use-bar"><span>'+esc(secName(r.k))+'</span><span class="t"><i style="width:'+Math.round(r.n/Math.max(1,S.bySection[0].n)*100)+'%"></i></span><span class="n"><b>'+r.n+'</b> '+(r.n===1?'person':'people')+'</span></div>').join('') : '<div class="use-empty">Nothing yet.</div>'))+'</div></div></div>';
    h+='<div style="height:14px"></div>';
    const cnt={all:S.rows.length, using:S.rows.filter(x=>x.state==='using').length, quiet:S.rows.filter(x=>x.state==='quiet').length, never:S.rows.filter(x=>x.state==='never').length};
    const shown=S.rows.filter(x=>WHO==='all' || x.state===WHO).sort((a,b)=>({using:0,quiet:1,never:2}[a.state]-{using:0,quiet:1,never:2}[b.state]) || String(b.last).localeCompare(String(a.last)) || b.days-a.days || String(a.name).localeCompare(String(b.name)));
    h+='<div class="use-card"><h3>Everyone</h3><p class="sub">Who’s using it, who’s gone quiet, and who hasn’t started.</p>'+
      '<div class="use-top" role="group" aria-label="Show">'+[['all','Everyone'],['using','Using it'],['quiet','Not '+(KIND==='today'?'today':'this period')],['never','Never signed in']].map(f=>'<button type="button" class="chip'+(WHO===f[0]?' on':'')+'" data-who="'+f[0]+'" aria-pressed="'+(WHO===f[0])+'">'+f[1]+' ('+cnt[f[0]]+')</button>').join('')+'</div>'+
      '<div class="use-wrap"><table class="use-tbl"><thead><tr><th>Name</th><th>Office</th><th>Team</th><th>Last visit</th><th class="n">Work days used</th><th></th></tr></thead><tbody>'+
      (shown.length ? shown.map(x=>'<tr><td><b>'+esc(x.name)+'</b>'+(x.admin?' <span class="use-pill off">Admin</span>':'')+'</td><td>'+esc(x.offices.join(', ')||'—')+'</td><td>'+(x.listed?esc(x.teams.join(', ')||'—'):'<span class="use-pill off">Not on the team list</span>')+'</td>'+
        '<td>'+esc(lastSeen(x.last, today))+'</td><td class="n">'+(x.days ? x.days+' of '+S.days : '—')+'</td><td>'+
        (x.state==='using'?'<span class="use-pill using">Using it</span>':x.state==='quiet'?'<span class="use-pill quiet">Quiet</span>':'<span class="use-pill never">Never</span>')+'</td></tr>').join('')
        : '<tr><td colspan="6" class="use-empty">No one here.</td></tr>')+'</tbody></table></div></div>';
    const myEm=P.useEmail ? P.useEmail() : '', mine=myEm && (DATA||[]).find(r=>r && String(r.email||'').toLowerCase()===myEm);
    /* Only the person already switched off ever sees this line (Cory, 10/11: "I don't want anyone else to see that").
       Nobody else is offered the switch, or told it exists. */
    if(myEm && P.useTrackMe && mine && mine.off) h+='<p class="use-me">🔕 <b>Your own visits are not recorded.</b> You’re never in these numbers, even with “Include admins” ticked. <button type="button" data-me="on">Record me again</button></p>';
    el.innerHTML=h;
    el.onclick=e=>{
      const k=e.target.closest('[data-k]'); if(k){ KIND=k.dataset.k; paint(el); return; }
      const me=e.target.closest('[data-me]'); if(me){ me.disabled=true; me.textContent='Saving…';
        P.useTrackMe(me.dataset.me==='on').then(()=>mountAdmin(el.parentNode, {force:true}),
          err=>{ me.disabled=false; me.textContent='Didn’t save - try again'; }); return; }
      const w=e.target.closest('[data-who]'); if(w){ WHO=w.dataset.who; paint(el); if(w.closest('.use-tile')){ const t=el.querySelector('.use-tbl'); if(t) t.scrollIntoView({behavior:'smooth', block:'start'}); } return; }
    };
    el.onchange=e=>{ if(e.target.matches('[data-adm]')){ ADMINS=e.target.checked; paint(el); } };
    tips(el);
  }
  /* The bars say their number on hover or focus. */
  let TIP=null;
  function tips(el){
    const show=b=>{ if(!TIP){ TIP=document.createElement('div'); TIP.className='use-tip'; TIP.setAttribute('role','tooltip'); document.body.appendChild(TIP); }
      TIP.textContent=b.dataset.tip; TIP.style.display='block'; const r=b.getBoundingClientRect(), w=TIP.offsetWidth;
      TIP.style.left=Math.min(Math.max(8, r.left+r.width/2-w/2), window.innerWidth-w-8)+'px'; TIP.style.top=Math.max(8, r.top-TIP.offsetHeight-8)+'px'; };
    const hide=()=>{ if(TIP) TIP.style.display='none'; };
    el.querySelectorAll('[data-tip]').forEach(b=>{ b.onmouseenter=()=>show(b); b.onfocus=()=>show(b); b.onmouseleave=hide; b.onblur=hide; });
  }

  global.PH_USAGE={mountAdmin, _pure:{period, daysIn, isWork, people, summary, normName, keyOf, countedFrom}};
})(typeof window!=='undefined' ? window : globalThis);
