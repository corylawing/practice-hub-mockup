/* HOLIDAY DECORATIONS (02/12/2026, SANDBOX - waits for "deploy"). Cory: "look at the holiday animation and everything I
   added to TW Ops. Can we mockup a way to do that for Home Brace? Plus holiday section just like TW Ops to control it.
   Home-Brace is American as well so it should have the same holidays."

   WHAT IT DOES: on a holiday, Home-Brace's little house dresses up beside the greeting on Home (Christmas lights on the
   braces wire, snow on the roof, a tree; pumpkins and bats at Halloween; fireworks on the Fourth...), Home's glow takes
   the holiday's colours, a garland (the braces wire from the logo, brackets and all, with the holiday hanging from it)
   runs across the top of every page, and the logo wears a little hat. For everyone who signs in.
   THE HOLIDAYS = TW Ops' 13 (app/holidays.py there), same rules, same usual days, plus MARDI GRAS (30/12/2026, Jessica
   via Cory: "a Mardi Gras dress up ... the icon not having a hat but having a mask"): 47 days before Easter, always a Tuesday. Worked out for ANY year (Easter, the
   Monday holidays and Thanksgiving by their rule) - no list of dates to keep up to date.
   THE CONTROL = Admin -> Holidays (mountAdmin below), plain questions with the answer showing: dress up at all? where?
   which holidays and on which days? Only admins change it. One small shared record, 'ph_holidays':
     {v:1, on:false only when switched off, where:{home,garland,hat} (false = off), h:{<key>:{on:false?, s, e}}, by, at}
   - only what an admin CHANGED is kept; the days are kept as days counted from the holiday (s = first, e = last, within
   6 weeks), so next year they move with it. Every change = PH_STORE.update (read the shared copy, change one thing,
   write), so two admins never undo each other.
   WHEN TWO OVERLAP the holiday whose own day comes first shows (Mardi Gras, Feb 9 2027, then Valentine's Day - which
   starts dressing up that same Feb 9), and a holiday shows over a whole week or month (`long`: St. Patrick's in the middle
   of Orthodontic Health Month). Neither says = the one that started last; on a tie, the one that ends first. Today = this device's date (like the greeting). Sandbox: Admin -> Holidays previews any day,
   on that page or ("See it on every page") in this tab only.
   RULES: never during the loading screen (html.ph-loading), never over content (the garland and the house take their
   own room), never in the way of a click (pointer-events:none), still for anyone whose device asks for less motion,
   not printed. Built on Home's own glow (home.html .whoami --g1/--g2). Live switch: user.js HOL_LIVE. */
(function(global){
  'use strict';
  const KEY='ph_holidays', REACH=42, PREVIEW_KEY='ph_hol_preview';
  /* ---------- dates (UTC, so a day is a day everywhere) ---------- */
  const D=(y,m,d)=>new Date(Date.UTC(y,m-1,d));
  const iso=dt=>dt.toISOString().slice(0,10);
  const DAY=864e5, addDays=(dt,n)=>new Date(dt.getTime()+n*DAY);
  function fromISO(s){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'')); if(!m) return null; const d=D(+m[1],+m[2],+m[3]); return iso(d)===m[0] ? d : null; }
  const diff=(a,b)=>Math.round((fromISO(a)-fromISO(b))/DAY);            // days from b to a
  const SUN=0, MON=1, THU=4;
  function nth(y,m,wd,n){ const first=D(y,m,1).getUTCDay(); return D(y,m,1+((wd-first+7)%7)+(n-1)*7); }
  function last(y,m,wd){ const end=D(y,m+1,0); return addDays(end,-((end.getUTCDay()-wd+7)%7)); }
  function easter(y){            // Western Easter Sunday (the Anonymous Gregorian computus)
    const a=y%19, b=Math.floor(y/100), c=y%100, d=Math.floor(b/4), e=b%4, f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3),
      h=(19*a+b-d-g+15)%30, i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7, m=Math.floor((a+11*h+22*l)/451),
      month=Math.floor((h+l-7*m+114)/31), day=(h+l-7*m+114)%31+1;
    return D(y,month,day);
  }
  /* TW Ops' 13 holidays (Cory: "it should have the same holidays") and Mardi Gras, in calendar order. long = a week or a
     month, not one day. start/end = the usual
     first and last day, counted from the holiday itself. */
  const HOLIDAYS=[
    {k:'newyear',   n:'New Year’s Day',                     a:y=>D(y,1,1),       s:-2,  e:1,  usual:'Dec 30 to Jan 2', greet:'Happy New Year'},
    {k:'mardi',     n:'Mardi Gras',                         a:y=>addDays(easter(y),-47), s:-6, e:0, usual:'Wednesday before to Mardi Gras', greet:'Happy Mardi Gras', moves:true},
    {k:'valentine', n:'Valentine’s Day',                    a:y=>D(y,2,14),      s:-5,  e:0,  usual:'Feb 9 to Feb 14', greet:'Happy Valentine’s Day'},
    /* AAO moved National Orthodontic Health Month from October to March, starting in 2027 (as in TW Ops). */
    {k:'ortho',     n:'National Orthodontic Health Month',  a:y=>D(y,3,1),       s:0,   e:30, usual:'All of March', greet:'Happy Orthodontic Health Month', long:true},
    {k:'darw',      n:'Dental Assistants Recognition Week', a:y=>nth(y,3,SUN,1), s:0,   e:6,  usual:'First full week of March, Sunday to Saturday', greet:'Happy Dental Assistants Week', moves:true, long:true},
    {k:'stpat',     n:'St. Patrick’s Day',                  a:y=>D(y,3,17),      s:-3,  e:0,  usual:'Mar 14 to Mar 17', greet:'Happy St. Patrick’s Day'},
    {k:'easter',    n:'Easter',                             a:easter,            s:-6,  e:1,  usual:'Monday before to Easter Monday', greet:'Happy Spring', moves:true},
    {k:'memorial',  n:'Memorial Day',                       a:y=>last(y,5,MON),  s:-4,  e:0,  usual:'Thursday before to Memorial Day', greet:'Have a meaningful Memorial Day', moves:true},
    {k:'july4',     n:'Independence Day',                   a:y=>D(y,7,4),       s:-4,  e:1,  usual:'Jun 30 to Jul 5', greet:'Happy Fourth of July'},
    {k:'labor',     n:'Labor Day',                          a:y=>nth(y,9,MON,1), s:-5,  e:0,  usual:'Wednesday before to Labor Day', greet:'Happy Labor Day', moves:true},
    {k:'halloween', n:'Halloween',                          a:y=>D(y,10,31),     s:-7,  e:0,  usual:'Oct 24 to Oct 31', greet:'Happy Halloween'},
    {k:'veterans',  n:'Veterans Day',                       a:y=>D(y,11,11),     s:-3,  e:0,  usual:'Nov 8 to Nov 11', greet:'Happy Veterans Day'},
    {k:'thanks',    n:'Thanksgiving',                       a:y=>nth(y,11,THU,4),s:-3,  e:1,  usual:'Monday of Thanksgiving week to the Friday after', greet:'Happy Thanksgiving', moves:true},
    {k:'season',    n:'Christmas and the holiday season',   a:y=>D(y,12,25),     s:-24, e:1,  usual:'Dec 1 to Dec 26', greet:'Happy Holidays'}
  ];
  /* greet = what Home's greeting says on the holiday instead of "Good morning" / "Working late?" - home.html adds the
     person's name (Cory 02/12: "Shouldn't it have a message for each holiday? So they know what the celebration is? If
     its religious like Christmas it can just say Happy Holidays"; then: "the Good morning, Working late, etc should change
     with the right wording and not the house"). So the Christmas season says "Happy Holidays", Easter "Happy Spring". */
  const BY={}; HOLIDAYS.forEach((h,i)=>{ h.i=i; BY[h.k]=h; });
  const anchor=(k,y)=>iso(BY[k].a(y));

  /* ---------- the shared record ---------- */
  const isInt=v=>typeof v==='number' && isFinite(v) && Math.floor(v)===v;
  function clean(rec){
    const r=rec && typeof rec==='object' ? rec : {}, w=r.where && typeof r.where==='object' ? r.where : {};
    const out={v:1, on:r.on!==false, where:{home:w.home!==false, garland:w.garland!==false, hat:w.hat!==false, greet:w.greet!==false}, h:{}};
    const hs=r.h && typeof r.h==='object' ? r.h : {};
    Object.keys(hs).forEach(k=>{ const H=BY[k], x=hs[k]; if(!H || !x || typeof x!=='object') return; const o={};
      if(x.on===false) o.on=false;
      if(isInt(x.s) && isInt(x.e) && Math.abs(x.s)<=REACH && Math.abs(x.e)<=REACH && x.e>=x.s && (x.s!==H.s || x.e!==H.e)){ o.s=x.s; o.e=x.e; }
      if(Object.keys(o).length) out.h[k]=o; });
    if(typeof r.by==='string' && r.by.trim()) out.by=r.by.trim().slice(0,120);
    if(typeof r.at==='string' && /^\d{4}-\d{2}-\d{2}T/.test(r.at)) out.at=r.at.slice(0,40);
    return out;
  }
  /* one holiday's switch and days */
  function setting(rec, k){ const H=BY[k], x=(clean(rec).h[k])||{};
    return {on:x.on!==false, s:isInt(x.s) ? x.s : H.s, e:isInt(x.e) ? x.e : H.e, changed:isInt(x.s)}; }
  /* this holiday's windows around a day: last year's, this year's, the next two (New Year's that starts Dec 30, 2026 is 2027's) */
  function windows(k, set, day){ const y=+String(day).slice(0,4), out=[];
    for(let yy=y-1; yy<=y+2; yy++){ const a=BY[k].a(yy); out.push({key:k, name:BY[k].n, year:yy, day:iso(a), starts:iso(addDays(a,set.s)), ends:iso(addDays(a,set.e))}); }
    return out; }
  /* Two at once on this day: does w show rather than b? (WHEN TWO OVERLAP, at the top) */
  function over(w, b, day){
    const W=BY[w.key], B=BY[b.key], wa=!W.long && w.day>=day, ba=!B.long && b.day>=day;      // its own day is today or still to come
    if(wa && ba && w.day!==b.day) return w.day<b.day;
    if(wa && B.long) return true;
    if(ba && W.long) return false;
    return w.starts>b.starts || (w.starts===b.starts && (w.ends<b.ends || (w.ends===b.ends && W.i<B.i)));
  }
  /* The holiday decorating Home-Brace on a day (yyyy-mm-dd), or null. Everything off = null. */
  function showing(day, rec){
    const r=clean(rec); if(!r.on || !fromISO(day)) return null;
    let best=null;
    HOLIDAYS.forEach(H=>{ const set=setting(r, H.k); if(!set.on) return;
      windows(H.k, set, day).forEach(w=>{ if(w.starts<=day && day<=w.ends){
        if(!best || over(w, best, day)) best=w; } }); });
    return best;
  }
  /* the next window that hasn't ended yet - what Admin shows and edits */
  function upcoming(k, rec, day){ return windows(k, setting(rec, k), day).find(w=>w.ends>=day); }
  /* Admin's "change the days": first and last day for that year -> {s,e}, or why not */
  function daysFor(k, year, first, lastDay){
    const a=anchor(k,year), F=fromISO(first), L=fromISO(lastDay);
    if(!F || !L) return {err:'Pick a first day and a last day.'};
    if(L<F) return {err:'The last day can’t be before the first day.'};
    const s=diff(first,a), e=diff(lastDay,a);
    if(Math.abs(s)>REACH || Math.abs(e)>REACH) return {err:'Pick days within 6 weeks of '+BY[k].n+' ('+nice(a,false)+').'};
    return {s, e};
  }
  /* ---------- words ---------- */
  const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], DOW3=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function nice(s, year){ const d=fromISO(s); if(!d) return ''; return DOW3[d.getUTCDay()]+', '+MON3[d.getUTCMonth()]+' '+d.getUTCDate()+(year===false ? '' : ', '+d.getUTCFullYear()); }
  function span(a, b){ return a.slice(0,4)===b.slice(0,4) ? nice(a,false)+' to '+nice(b) : nice(a)+' to '+nice(b); }
  function localToday(){ const n=new Date(); return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); }
  const isLiveSite=()=>!!(global.PH && global.PH.env && global.PH.env()==='live');
  /* SANDBOX PREVIEW: Admin -> Holidays "See it on every page" keeps a day for this tab only (never on the live site). */
  function previewDay(){ if(isLiveSite()) return ''; try{ const v=global.sessionStorage.getItem(PREVIEW_KEY); return fromISO(v) ? v : ''; }catch(_){ return ''; } }
  function setPreview(day){ try{ if(day && fromISO(day) && !isLiveSite()) global.sessionStorage.setItem(PREVIEW_KEY, day); else global.sessionStorage.removeItem(PREVIEW_KEY); }catch(_){} }
  const today=()=>previewDay() || localToday();

  /* ================= THE ART =================
     The little house (240 x 120 scene, ground at y 104): teal roof, warm windows, navy door, and across its front the
     braces wire from the logo - brackets on a wire - that the holiday hangs its lights from. Each holiday adds its own
     things around it. Motion is CSS (class a-*), only inside the picture. */
  const K={teal:'#149B96', teal2:'#2BC0B8', navy:'#0F2A4A', navy2:'#25456e', orange:'#ED6A40', amber:'#F2A03D', gold:'#F5BE4B', green:'#3F9B5E', dgreen:'#2C7A49',
    red:'#D9473B', rose:'#EC6582', pink:'#F7B6C2', sky:'#9FD0E0', blue:'#2F6FB0', butter:'#F7DC85', mint:'#A8D8B0', peach:'#F7B08F', lilac:'#C7B6F2', purple:'#5B3F9E', white:'#FFFFFF'};
  let G='h', UID=0, seed=7;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const f1=n=>(+n).toFixed(1).replace(/\.0$/,'');
  const at=(x,y,inner,cls,st,rot,sc)=>'<g transform="translate('+f1(x)+' '+f1(y)+')'+(rot?' rotate('+rot+')':'')+(sc&&sc!==1?' scale('+sc+')':'')+'"><g'+(cls?' class="'+cls+'"':'')+(st?' style="'+st+'"':'')+'>'+inner+'</g></g>';
  const starP=r=>{ let p=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2 ? r*.45 : r; p+=(i?'L':'M')+f1(Math.cos(a)*q)+' '+f1(Math.sin(a)*q); } return p+'Z'; };
  const star=(r,c)=>'<path d="'+starP(r)+'" fill="'+c+'"/>';
  const sparkle=(r,c)=>'<path d="M0 '+(-r)+'Q0 0 '+r+' 0Q0 0 0 '+r+'Q0 0 '+(-r)+' 0Q0 0 0 '+(-r)+'Z" fill="'+c+'"/>';
  const heart=c=>'<path d="M0 3.2C-6.5-1-6.2-6.4-3.1-6.4C-1.5-6.4-.4-5.4 0-4.2C.4-5.4 1.5-6.4 3.1-6.4C6.2-6.4 6.5-1 0 3.2Z" fill="'+c+'"/>';
  const snowflake=(r,c)=>{ let p=''; for(let k=0;k<6;k++){ const a=k*Math.PI/3, cs=Math.cos(a), sn=Math.sin(a); p+='M0 0L'+f1(cs*r)+' '+f1(sn*r);
      const b=r*.58, t=r*.3; [.7,-.7].forEach(o=>{ p+='M'+f1(cs*b)+' '+f1(sn*b)+'L'+f1(cs*b+Math.cos(a+o)*t)+' '+f1(sn*b+Math.sin(a+o)*t); }); }
    return '<path d="'+p+'" stroke="'+(c||'#fff')+'" stroke-width="1" stroke-linecap="round" fill="none"/>'; };
  const dot=(r,c)=>'<circle r="'+r+'" fill="'+c+'"/>';
  const burst=(r,c1,c2)=>{ let s=''; for(let i=0;i<12;i++){ const a=i*Math.PI/6, cs=Math.cos(a), sn=Math.sin(a);
      s+='<path d="M'+f1(cs*r*.3)+' '+f1(sn*r*.3)+'L'+f1(cs*r)+' '+f1(sn*r)+'" stroke="'+(i%2?c2:c1)+'" stroke-width="1.6" stroke-linecap="round"/><circle cx="'+f1(cs*r*1.12)+'" cy="'+f1(sn*r*1.12)+'" r="1.1" fill="'+(i%2?c2:c1)+'"/>'; }
    return s; };
  const leaf=c=>'<path d="M0-6C3.4-4.6 4.6-1.4 3.6 1.6C2.6 4 1 5.4 0 6.4C-1 5.4-2.6 4-3.6 1.6C-4.6-1.4-3.4-4.6 0-6Z" fill="'+c+'"/><path d="M0-4V7.4" stroke="rgba(0,0,0,.2)" stroke-width=".8" stroke-linecap="round"/>';
  const sham=c=>[0,120,240].map(r=>'<g transform="rotate('+r+')"><g transform="translate(0 -2.4) scale(.72)">'+heart(c)+'</g></g>').join('')+'<path d="M0 0Q1.4 4.4 4 6.6" stroke="'+c+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  const egg=(c,z)=>'<ellipse rx="4.4" ry="5.8" fill="'+c+'"/><path d="M-4.2 0L-2.8-1.5L-1.4 0L0-1.5L1.4 0L2.8-1.5L4.2 0" stroke="'+(z||'#fff')+'" stroke-width="1" fill="none" stroke-linejoin="round"/>';
  const coin=()=>'<circle r="3.2" fill="'+K.gold+'"/><circle r="2" fill="none" stroke="#DFA23A" stroke-width=".8"/>';
  const pumpkin=(face)=>'<ellipse cx="-5.5" cy="1.5" rx="7" ry="9.5" fill="#D9592A"/><ellipse cx="5.5" cy="1.5" rx="7" ry="9.5" fill="#D9592A"/><ellipse cy="1.5" rx="7.4" ry="10" fill="#F07A3A"/>'+
    '<path d="M-.6-8C-.6-11 .8-12.4 3-13" fill="none" stroke="#3F7A4A" stroke-width="1.8" stroke-linecap="round"/>'+
    (face ? '<g class="a-glow"><path d="M-6-1.5L-3.4-4.5L-1-1.5Z M6-1.5L3.4-4.5L1-1.5Z" fill="#FFE08A"/><path d="M-6 3.2Q0 9 6 3.2L4 4.6L2 3.4L0 5L-2 3.4L-4 4.6Z" fill="#FFE08A"/></g>' : '');
  const bat=()=>'<g class="a-flap"><path d="M-1 0C-4-4-9-5-13-2C-10-2-9 0-9 2C-7 .8-5 1.2-4 3C-3 1.8-2 1.6-1 2ZM1 0C4-4 9-5 13-2C10-2 9 0 9 2C7 .8 5 1.2 4 3C3 1.8 2 1.6 1 2Z" fill="#1B2328"/></g><ellipse cy="1" rx="2.4" ry="3.2" fill="#1B2328"/>';
  /* the US flag, 46 x 28, stripes as a wave */
  const flag=()=>'<rect width="46" height="28" fill="#fff"/>'+[0,8,16,24].map(y=>'<rect y="'+y+'" width="46" height="4" fill="#C8463A"/>').join('')+'<rect width="20" height="16" fill="'+K.navy2+'"/>'+
    [[4,4],[10,4],[16,4],[7,8],[13,8],[4,12],[10,12],[16,12]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r=".9" fill="#fff"/>').join('');
  const pennant=(c,s)=>'<path d="M-4 0H4L0 '+(7*(s||1))+'Z" fill="'+c+'"'+(c==='#fff'?' stroke="#D5DEE3" stroke-width=".6"':'')+'/>';
  const fan=(x,y,r)=>'<g transform="translate('+x+' '+y+')"><path d="M'+(-r)+' 0A'+r+' '+r+' 0 0 0 '+r+' 0Z" fill="'+K.navy2+'"/><path d="M'+(-r*.72)+' 0A'+r*.72+' '+r*.72+' 0 0 0 '+r*.72+' 0Z" fill="#fff"/><path d="M'+(-r*.46)+' 0A'+r*.46+' '+r*.46+' 0 0 0 '+r*.46+' 0Z" fill="#C8463A"/><circle r="'+f1(r*.16)+'" fill="'+K.navy2+'"/></g>';

  /* MARDI GRAS (30/12/2026): purple, green and gold. The mask is drawn on the logo's own 512 x 512, so it sits exactly on its
     face: across the roof, right above the wire - the four brackets become the smile. The house, the garland and the logo all
     wear this one drawing. */
  const MG={p:'#7A37B4', pl:'#A463DE', pd:'#5A2389', g:'#27A35E', gd:'#14703B', y:'#F6BC36', yd:'#D9951C'}, MGC=[MG.p,MG.g,MG.y];
  const feather=(x,y,rot,len,w,b,c,c2)=>'<g transform="translate('+x+' '+y+') rotate('+rot+')"><path d="M0 0C'+f1(-w*.7)+' '+f1(-len*.22)+' '+f1(-w*1.25+b*.4)+' '+f1(-len*.72)+' '+b+' '+(-len)+'C'+f1(w*1.15+b*.8)+' '+f1(-len*.74)+' '+f1(w*.95)+' '+f1(-len*.26)+' 0 0Z" fill="'+c+'"/>'+
    '<path d="M0 0Q'+f1(b*.1)+' '+f1(-len*.55)+' '+f1(b*.85)+' '+f1(-len*.86)+'" fill="none" stroke="'+c2+'" stroke-width="9" stroke-linecap="round"/></g>';
  const MASKART=(()=>{ const eye=s=>{ const X=v=>256+s*v; return '<path d="M'+X(38)+' 181C'+X(56)+' 147 '+X(114)+' 138 '+X(150)+' 156C'+X(140)+' 200 '+X(82)+' 218 '+X(38)+' 181Z" fill="#0B4F4C" stroke="'+MG.y+'" stroke-width="12" stroke-linejoin="round"/>'; };
    return feather(406,134,66,172,34,26,MG.g,'#A5EBC0')+feather(398,130,39,208,38,30,MG.y,'#FFF0C0')+feather(384,128,12,192,36,26,MG.pl,'#E9D3FB')+
      '<path d="M256 146C296 122 354 114 398 126C424 133 446 124 468 102C470 168 432 236 364 238C318 239 294 217 278 204Q266 195 256 195Q246 195 234 204C218 217 194 239 148 238C80 236 42 168 44 102C66 124 88 133 114 126C158 114 216 122 256 146Z" fill="'+MG.p+'" stroke="'+MG.y+'" stroke-width="13" stroke-linejoin="round"/>'+
      '<path d="M84 142C104 152 124 146 150 140M428 142C408 152 388 146 362 140" fill="none" stroke="'+MG.pl+'" stroke-width="9" stroke-linecap="round"/>'+eye(1)+eye(-1)+
      '<path d="M256 132L277 158L256 186L235 158Z" fill="'+MG.g+'" stroke="'+MG.y+'" stroke-width="9" stroke-linejoin="round"/><circle cx="398" cy="126" r="24" fill="'+MG.y+'" stroke="'+MG.yd+'" stroke-width="6"/>'; })();
  /* the mask on a scene: sc = its size, centred on 0,0 between the eyes */
  const maskAt=sc=>'<g transform="scale('+sc+') translate(-256 -176)">'+MASKART+'</g>';
  /* a loop of beads, hung from its top */
  const beads=(rx,ry,n,r)=>[...Array(n)].map((_,i)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return '<circle cx="'+f1(Math.cos(a)*rx)+'" cy="'+f1(ry+Math.sin(a)*ry)+'" r="'+r+'" fill="'+MGC[i%3]+'"/>'; }).join('');
  /* a king cake: the ring, white icing, sugar in the three colours */
  const kingcake=()=>'<ellipse cy="1" rx="16" ry="4" fill="#fff" stroke="#C9D4DA" stroke-width=".7"/><path d="M-13-4V-1.4C-13 3 13 3 13-1.4V-4Z" fill="#B87333"/><ellipse cy="-4" rx="13" ry="5" fill="#DDA052"/>'+
    '<ellipse cy="-4.6" rx="8.8" ry="3.1" fill="none" stroke="#fff" stroke-width="4.6"/>'+
    [0,1,2,3,4,5].map(i=>'<ellipse cy="-4.6" rx="8.8" ry="3.1" fill="none" stroke="'+MGC[i%3]+'" stroke-width="3.2" pathLength="60" stroke-dasharray="7 53" stroke-dashoffset="'+(-i*10-1)+'"/>').join('')+'<ellipse cy="-4.2" rx="4.6" ry="1.3" fill="#8F5626"/>';
  /* a New Orleans street lamp with beads thrown over it */
  const LAMP=x=>'<g class="side" transform="translate('+x+' 0)"><path d="M0 105V56" stroke="#22384A" stroke-width="2.6" stroke-linecap="round"/><path d="M-5 105H5L3 100H-3Z" fill="#22384A"/><path d="M-7 60H7" stroke="#22384A" stroke-width="1.8" stroke-linecap="round"/>'+
    '<radialGradient id="'+G+'lg"><stop offset="0" stop-color="#FFD76A"/><stop offset="1" stop-color="#FFD76A" stop-opacity="0"/></radialGradient><circle cy="46" r="17" fill="url(#'+G+'lg)" class="a-glow"/><path d="M-5.4 40H5.4L3.6 54H-3.6Z" fill="#FFE9A8" stroke="#22384A" stroke-width="1.4" stroke-linejoin="round"/><path d="M-7 40H7L3 35H-3Z" fill="#22384A"/><circle cy="33.6" r="1.6" fill="#22384A"/>'+
    '<g transform="translate(-5.6 60)">'+beads(3.4,7.4,13,1.25)+'</g><g transform="translate(5.4 60)">'+beads(3,5.4,11,1.25)+'</g></g>';

  /* layers shared by every scene */
  const GLOW=(c,o)=>'<radialGradient id="'+G+'sg"><stop offset="0" stop-color="'+c+'" stop-opacity="'+o+'"/><stop offset=".6" stop-color="'+c+'" stop-opacity="'+f1(o*.35)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient><ellipse cx="120" cy="66" rx="118" ry="66" fill="url(#'+G+'sg)"/>';
  const GROUND=(c1,c2)=>'<radialGradient id="'+G+'gd"><stop offset="0" stop-color="'+c1+'"/><stop offset=".72" stop-color="'+c2+'"/><stop offset="1" stop-color="'+c2+'" stop-opacity="0"/></radialGradient><ellipse cx="120" cy="107" rx="108" ry="13" fill="url(#'+G+'gd)"/>';
  const SHADOW='<ellipse cx="120" cy="105" rx="44" ry="3.4" fill="#0B2230" opacity=".22"/>';
  /* where a bulb hangs: along the wire M84 66 Q120 73.5 156 66 */
  const wireAt=t=>[ (1-t)*(1-t)*84+2*(1-t)*t*120+t*t*156, (1-t)*(1-t)*66+2*(1-t)*t*73.5+t*t*66 ];
  const BRK=[.06,.27,.5,.73,.94], HANG=[.165,.385,.615,.835];
  /* The house, drawn bolder (Cory 02/12: "the house can be a bit bolder" / "up the house to a better level"): a navy
     outline all round, a darker rim on the roof with shingle rows, a shaded eave, window sills, a panelled door, a
     foundation, and a darker braces wire so the brackets read. Same spots as before, so every holiday's extras still fit. */
  const OUT='#1E3F5E';
  function house(o){
    o=o||{};
    const win=o.win||['#FFE38F','#FFC44F'];
    let s='<linearGradient id="'+G+'rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+K.teal2+'"/><stop offset="1" stop-color="'+K.teal+'"/></linearGradient>'+
      '<linearGradient id="'+G+'wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCEDEB"/></linearGradient>'+
      '<linearGradient id="'+G+'wn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+win[0]+'"/><stop offset="1" stop-color="'+win[1]+'"/></linearGradient>'+
      '<linearGradient id="'+G+'dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5784"/><stop offset="1" stop-color="'+K.navy+'"/></linearGradient>';
    s+=(o.behind||'');
    /* chimney: brick lines and an outline */
    s+='<rect x="140" y="33" width="10" height="21" fill="'+K.navy2+'" stroke="'+OUT+'" stroke-opacity=".6" stroke-width=".8"/><path d="M140 39.5H150M140 46H150M145 33V39.5M142.5 39.5V46M147.5 39.5V46" stroke="#fff" stroke-opacity=".13" stroke-width=".7"/>'+
      '<rect x="138.4" y="30.6" width="13.2" height="4.2" rx="1.2" fill="'+K.navy+'"/>'+(o.chimney||'');
    /* roof: a darker rim under the teal, two rows of shingles, the ridge catching the light */
    s+='<path d="M80 63L120 30L160 63Z" fill="#0B6F6A" stroke="#0B6F6A" stroke-width="7.6" stroke-linejoin="round"/>'+
      '<path d="M80 63L120 30L160 63Z" fill="url(#'+G+'rf)" stroke="url(#'+G+'rf)" stroke-width="5" stroke-linejoin="round"/>'+
      '<path d="M106.5 42H133.5M94.5 52H145.5" stroke="#0B6F6A" stroke-opacity=".28" stroke-width="1" stroke-linecap="round"/>'+
      '<path d="M86 59.5L120 31.6" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>'+(o.roof||'');
    /* walls: outlined, the eave's shadow along the top, a foundation along the bottom */
    s+='<rect x="87" y="60" width="66" height="44.5" rx="2.4" fill="url(#'+G+'wl)" stroke="'+OUT+'" stroke-opacity=".5" stroke-width="1.1"/>'+
      '<rect x="87.6" y="60.6" width="64.8" height="4.4" fill="'+K.navy+'" opacity=".12"/>'+
      '<rect x="87.6" y="100.6" width="64.8" height="3.4" fill="#C4D3DA"/>';
    const glow=' class="a-glow"';
    s+='<circle cx="120" cy="48.6" r="5.6" fill="url(#'+G+'wn)" stroke="#fff" stroke-width="1.8"/><circle cx="120" cy="48.6" r="6.5" fill="none" stroke="'+OUT+'" stroke-opacity=".35" stroke-width=".7"/>';
    [94,130].forEach(x=>{ s+='<rect x="'+x+'" y="73" width="16" height="13" rx="1.8" fill="#fff" stroke="'+OUT+'" stroke-opacity=".4" stroke-width=".8"/><g'+glow+'><rect x="'+(x+1.4)+'" y="74.4" width="13.2" height="10.2" rx="1" fill="url(#'+G+'wn)"/></g>'+
      '<path d="M'+(x+1.4)+' 74.4H'+(x+14.6)+'V77Q'+(x+8)+' 75.6 '+(x+1.4)+' 77Z" fill="#fff" opacity=".35"/><path d="M'+(x+8)+' 74V86M'+(x+1)+' 79.5H'+(x+15)+'" stroke="#fff" stroke-width="1.3"/>'+
      '<rect x="'+(x-1.4)+'" y="85.6" width="18.8" height="2.2" rx=".9" fill="#fff" stroke="'+OUT+'" stroke-opacity=".35" stroke-width=".6"/>'; });
    s+=(o.sill||'');
    /* the door: panelled, outlined, on a step */
    s+='<path d="M113 104.2V91.5A7 7 0 0 1 127 91.5V104.2Z" fill="url(#'+G+'dr)" stroke="'+OUT+'" stroke-width=".9"/>'+
      '<path d="M115.6 102.6V96H124.4V102.6Z" fill="#fff" fill-opacity=".09"/><path d="M115.6 94.2V91.8A4.4 4.4 0 0 1 124.4 91.8V94.2Z" fill="#fff" fill-opacity=".09"/>'+
      '<circle cx="124.6" cy="98.4" r="1.15" fill="'+K.amber+'"/>'+
      '<rect x="109.5" y="103.6" width="21" height="2.8" rx="1.1" fill="#B7C6CD" stroke="'+OUT+'" stroke-opacity=".3" stroke-width=".5"/>'+(o.door||'');
    /* the braces wire with its brackets (the logo's) - and whatever the holiday hangs from it */
    s+='<path d="M83 65.6Q120 74 157 65.6" fill="none" stroke="#A9B8C0" stroke-width="1.5"/>';
    s+=(o.hang ? HANG.map((t,i)=>{ const p=wireAt(t); return at(p[0],p[1],o.hang(i),'a-chase','--w:'+f1(-i*.35)+'s'); }).join('') : '');
    s+=BRK.map((t,i)=>{ const p=wireAt(t); return at(p[0],p[1],(o.tie ? '<rect x="-3.4" y="-3.2" width="6.8" height="6.4" rx="2.4" fill="none" stroke="'+o.tie(i)+'" stroke-width="1.6"/>' : '')+
      '<rect x="-2.4" y="-2.2" width="4.8" height="4.4" rx="1" fill="#fff" stroke="#7A8F99" stroke-width=".75"/><path d="M-2.4 0H2.4" stroke="#7A8F99" stroke-width=".6"/>'); }).join('');
    s+=(o.front||'');
    return s;
  }
  const bulb=c=>'<path d="M0 0V1.6" stroke="#7B8A92" stroke-width=".8"/><rect x="-1.2" y="1.2" width="2.4" height="1.8" rx=".5" fill="#7B8A92"/><ellipse cy="5.2" rx="2.1" ry="3" fill="'+c+'"/><ellipse cx="-.7" cy="4.4" rx=".55" ry=".9" fill="#fff" opacity=".55"/>';
  const hangOf=(draw,dy)=>i=>'<path d="M0 0V'+(dy||2)+'" stroke="#9FB0B8" stroke-width=".6"/><g transform="translate(0 '+((dy||2)+3)+')">'+draw(i)+'</g>';
  const falling=(n,draw,o)=>{ o=o||{}; let s=''; for(let i=0;i<n;i++){ const x=6+rnd()*228, y=4+rnd()*96, d=(o.d||8)+rnd()*4;
      s+=at(x,y,draw(i),'a-fall'+(i%2 ? ' x2' : ''),'--y0:'+y.toFixed(0)+';--d:'+d.toFixed(1)+'s;--w:'+(-rnd()*d).toFixed(1)+'s;--dx:'+((rnd()-.5)*26).toFixed(0)+'px;--rot:'+(o.rot ? (rnd()*360-180).toFixed(0) : '0')+'deg;--op:'+(o.op||1)); }
    return s; };
  const twinkles=(pts,draw)=>pts.map(([x,y,r,c],i)=>at(x,y,draw(r,c),'a-tw','--w:'+f1(-i*.7)+'s;--d:'+f1(2.2+i*.35)+'s')).join('');
  const bursts=list=>list.map(([x,y,r,c1,c2,w])=>at(x,y,burst(r,c1,c2),'a-burst','--w:'+w+'s;--d:'+f1(3.6+(r%3)*.4)+'s')).join('');
  const smoke=(n)=>[0,1,2].slice(0,n||3).map(i=>at(145,26,'<circle r="'+(2.6+i*.6)+'" fill="#fff" opacity=".85"/>','a-smoke','--w:'+f1(-i*1.1)+'s')).join('');
  const balloon=(x,y,c,w)=>at(x,y,'<path d="M0 9Q-2 18 1 28" fill="none" stroke="#9FB0B8" stroke-width=".7"/><ellipse rx="6" ry="7.4" fill="'+c+'"/><path d="M-1.4 7.2L0 9L1.4 7.2Z" fill="'+c+'"/><ellipse cx="-2" cy="-2.8" rx="1.4" ry="2.2" fill="#fff" opacity=".45"/>','a-sway','--o:50% 100%;--d:'+(4+(w||0))+'s;--w:'+f1(-(w||0))+'s');
  const TREE=(x)=>'<g class="side" transform="translate('+x+' 0)"><path d="M0 46L-13 66H-7L-17 84H-9L-21 104H21L9 84H17L7 66H13Z" fill="#2F7D4F"/><path d="M0 46L13 66H7L17 84H9L21 104H0Z" fill="#256B42"/><rect x="-3" y="102" width="6" height="5" fill="#7A5034"/>'+
    [[-4,62,K.red],[4,70,K.gold],[-8,80,K.sky],[7,86,K.red],[-3,92,K.gold],[11,98,K.sky],[-12,98,K.red]].map(([cx,cy,c],i)=>at(cx,cy,dot(2,c),'a-tw','--w:'+f1(-i*.4)+'s;--d:2.4s')).join('')+
    at(0,45,star(5.4,K.gold),'a-tw','--d:3s')+'</g>';
  const gift=(x,y,w,h,c,r)=>'<g transform="translate('+x+' '+y+')"><rect x="'+(-w/2)+'" y="'+(-h)+'" width="'+w+'" height="'+h+'" rx="1.2" fill="'+c+'"/><rect x="-1.2" y="'+(-h)+'" width="2.4" height="'+h+'" fill="'+r+'"/><path d="M0 '+(-h)+'C-3 '+(-h-4)+' -6 '+(-h-1)+' 0 '+(-h)+'C6 '+(-h-1)+' 3 '+(-h-4)+' 0 '+(-h)+'" fill="none" stroke="'+r+'" stroke-width="1.4"/></g>';
  const pole=(x,top)=>'<path d="M'+x+' 105V'+top+'" stroke="#E5EBEE" stroke-width="2.2" stroke-linecap="round"/><circle cx="'+x+'" cy="'+(top-1.5)+'" r="2.4" fill="'+K.gold+'"/>';
  const wreath=(c,b)=>{ let s=''; for(let i=0;i<10;i++){ const a=i*Math.PI/5; s+='<circle cx="'+f1(120+Math.cos(a)*4.4)+'" cy="'+f1(93+Math.sin(a)*4.4)+'" r="1.9" fill="'+(Array.isArray(c) ? c[i%c.length] : c)+'"/>'; }
    return s+(b ? '<path d="M118 97.4L120 95.6L122 97.4L120 96.8Z" fill="'+b+'"/><circle cx="120" cy="96.6" r="1" fill="'+b+'"/>' : ''); };
  const doorSign=(inner)=>'<g transform="translate(120 93)">'+inner+'</g>';
  const tooth=()=>'<path d="M-7-6C-7-10-3.6-11.4 0-10.2C3.6-11.4 7-10 7-6C7-2 5.6 1 5 5C4.6 8 3.6 10 2.6 10C1.2 10 1.2 5.4 0 5.4C-1.2 5.4-1.2 10-2.6 10C-3.6 10-4.6 8-5 5C-5.6 1-7-2-7-6Z" fill="#fff" stroke="#B9D3DD" stroke-width=".8"/>'+
    '<circle cx="-2.4" cy="-4.4" r=".9" fill="'+K.navy+'"/><circle cx="2.4" cy="-4.4" r=".9" fill="'+K.navy+'"/><path d="M-2-1.6Q0 .4 2-1.6" fill="none" stroke="'+K.navy+'" stroke-width=".8" stroke-linecap="round"/>'+
    '<path d="M-5.6 1.6H5.6" stroke="#9FB0B8" stroke-width=".6"/><rect x="-1.4" y=".6" width="2.8" height="2.2" rx=".5" fill="#EEF3F5" stroke="#9FB0B8" stroke-width=".4"/>';
  const bracketChain=(c)=>'<path d="M0 2Q14 6 28 2T56 2" stroke="'+c+'" stroke-width="1.5" fill="none"/>'+[[5,.6],[19,1.6],[33,-1.6],[47,-2.4]].map(([x,y])=>'<rect x="'+(x-2.8)+'" y="'+y+'" width="5.6" height="4.6" rx="1.2" fill="#fff" stroke="#9FB0B8" stroke-width=".6"/>').join('');

  /* ---------- the scenes ----------
     pal: [glow behind the house, Home's two glow colours (home.html --g1/--g2)]; art(year): the scene;
     gar(i): what hangs from the garland; hat: what the logo wears. */
  const SNOW=['#FFFFFF','#E6F0F5'], GRASS=['#8FCB97','#6FB57E'], LAWN=['#9ED3A0','#7CBF86'], AUTUMN=['#E7B062','#C98A3A'], NIGHTG=['#5E7A4E','#3E5638'];
  const H={
    season:{pal:[K.butter,.4,'rgba(217,71,59,.30)','rgba(63,155,94,.30)'],
      art:()=>{ seed=3; return '<g opacity=".95">'+falling(16,i=>snowflake(2.6+(i%3)*1.2),{d:8,op:.9})+'</g>'+TREE(48)+
        twinkles([[196,20,3.6,K.gold],[30,24,2.4,'#fff'],[214,56,2,'#fff']],(r,c)=>star(r,c))+GROUND(SNOW[0],SNOW[1])+SHADOW+
        house({chimney:smoke(3)+'<path d="M138.6 31.6Q145 27.6 151.4 31.6V33.2H138.6Z" fill="#fff"/>',
          roof:'<path d="M97 49.6L120 30.6L143 49.6Q138.6 52.4 134.6 49.4Q130 53.4 125.4 49.8Q120.6 53.6 115.6 49.8Q110.6 53.4 106 49.6Q101.4 52.6 97 49.6Z" fill="#fff"/><path d="M80 63Q84 60.6 88 62.4Q93 59.6 97 61.8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M143 61.8Q147 59.6 152 62.4Q156 60.6 160 63" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
          door:wreath(['#2F7D4F','#3F9B5E'],K.red), hang:i=>bulb([K.red,K.gold,K.dgreen,K.blue][i%4])})+
        gift(170,105,11,9,K.red,K.gold)+gift(181,105,8,7,K.teal,'#fff')+gift(175.5,96.6,7,6,K.gold,K.red)+
        '<path d="M14 106Q24 102 34 105M196 105Q210 101 226 106" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>'; },
      hat:'santa'},
    newyear:{pal:[K.gold,.34,'rgba(245,190,75,.34)','rgba(47,111,176,.26)'],
      art:y=>{ seed=5; return bursts([[34,26,15,K.gold,'#fff',0],[204,30,14,K.orange,K.gold,-1.3],[196,78,9,K.sky,'#fff',-2.5],[30,74,9,'#fff',K.sky,-.7]])+
        falling(12,i=>'<rect x="-1.4" y="-2.4" width="2.8" height="4.8" rx=".7" fill="'+[K.gold,K.teal2,K.orange,K.rose,K.sky][i%5]+'"/>',{d:7,rot:1})+
        '<text x="120" y="20" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="15" fill="'+K.gold+'" stroke="#fff" stroke-width=".6" class="yr">'+y+'</text>'+
        GROUND(SNOW[0],SNOW[1])+SHADOW+
        house({chimney:at(145,30,'<path d="M-5 0L0-13L5 0Z" fill="'+K.orange+'"/><path d="M-3.2-4.6H3.2" stroke="#fff" stroke-width="1.2"/><path d="M-1.8-8.6H1.8" stroke="'+K.gold+'" stroke-width="1.2"/><circle cy="-13.6" r="2" fill="'+K.gold+'"/>','a-bob'),
          door:doorSign(star(4.6,K.gold)), hang:i=>i%2 ? '<path d="M0 0V2" stroke="#9FB0B8" stroke-width=".6"/><g transform="translate(0 6)">'+star(3.4,K.gold)+'</g>' : '<path d="M0 0V2" stroke="#9FB0B8" stroke-width=".6"/><circle cy="5.6" r="2.6" fill="#C9D6DC"/><circle cx="-.8" cy="4.8" r=".7" fill="#fff"/>'})+
        balloon(172,70,K.gold,0)+balloon(182,74,K.teal2,1.2)+balloon(62,72,K.orange,.6); },
      hat:'party'},
    mardi:{pal:[K.lilac,.5,'rgba(164,99,222,.36)','rgba(255,212,84,.36)'],
      art:()=>{ seed=17; return falling(16,i=>i%4===3 ? '<circle r="1.7" fill="'+MGC[i%3]+'"/>' : '<rect x="-1.4" y="-2.4" width="2.8" height="4.8" rx=".7" fill="'+MGC[i%3]+'"/>',{d:7.5,rot:1,op:.95})+
        twinkles([[34,28,3.4,MG.y],[204,24,4,MG.y],[206,62,2.6,'#fff'],[76,24,2.2,'#fff']],(r,c)=>sparkle(r,c))+GROUND(GRASS[0],GRASS[1])+LAMP(46)+SHADOW+
        house({tie:i=>MGC[i%3], hang:i=>[0,1,2].map(j=>'<circle cy="'+f1(2+j*2.5)+'" r="1.3" fill="'+MGC[(i+j)%3]+'"/>').join(''), door:wreath(MGC,MG.y), front:'<circle cx="120" cy="48.6" r="7.6" fill="#20B0A9"/>'+at(120,49,maskAt(.15),'a-bob')})+
        '<g transform="translate(173 104)">'+kingcake()+'</g>'+at(194,104,G2.dbl(MG.y,MG.yd),'','',-14,.62)+at(203,105,G2.dbl(MG.p,MG.pd),'','',12,.54); },
      hat:'mask'},
    valentine:{pal:[K.pink,.42,'rgba(236,101,130,.32)','rgba(247,182,194,.4)'],
      art:()=>{ seed=8; let s=''; for(let i=0;i<10;i++){ const x=i<5 ? 16+i*13 : 166+(i-5)*13, y=70+rnd()*30;
          s+=at(x,y,heart([K.rose,K.pink,K.orange][i%3]),'a-rise','--d:'+(4.6+rnd()*2.4).toFixed(1)+'s;--w:'+(-rnd()*6).toFixed(1)+'s;--dx:'+((rnd()-.5)*14).toFixed(0)+'px',0,.8+(i%3)*.15); }
        return s+GROUND(LAWN[0],LAWN[1])+SHADOW+
          house({door:doorSign('<g transform="scale(1.1)">'+heart(K.rose)+'</g>'), hang:hangOf(i=>'<g transform="scale(.62)">'+heart([K.rose,K.pink][i%2])+'</g>',1.4), win:['#FFE3E8','#F9B8C6']})+
          '<path d="M178 105V88" stroke="#7B8A92" stroke-width="1.6"/><rect x="171" y="80" width="15" height="9" rx="4.4" fill="'+K.rose+'"/><rect x="171" y="84" width="7" height="5" fill="#D44F6C"/><path d="M186 82V77H190V80Z" fill="'+K.red+'"/>'+at(174,79,'<rect x="-3.4" y="-5" width="7" height="5" fill="#fff" stroke="#E7C6CE" stroke-width=".5"/>'+'<g transform="translate(0 -2.6) scale(.3)">'+heart(K.rose)+'</g>','a-wob')+
          twinkles([[36,26,2.6,'#fff'],[204,22,3,'#fff'],[58,48,2,K.pink]],(r,c)=>sparkle(r,c)); },
      hat:'heart'},
    ortho:{pal:['#fff',.45,'rgba(43,192,184,.32)','rgba(237,106,64,.22)'],
      art:()=>twinkles([[34,26,5.4,K.gold],[206,22,4.4,'#fff'],[46,80,3.2,'#fff'],[214,62,2.6,K.gold],[70,34,2.4,K.teal2]],(r,c)=>sparkle(r,c))+
        at(10,48,bracketChain(K.orange),'a-bob','',0,.9)+at(178,92,bracketChain(K.teal2),'a-bob','--w:-1.2s',0,.8)+
        GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({tie:i=>[K.teal2,K.orange,K.purple,K.rose,K.gold][i%5], door:doorSign('<g transform="scale(.62)">'+tooth()+'</g>')})+
        at(186,40,'<path d="M0 11Q-3 30 -10 64" fill="none" stroke="#9FB0B8" stroke-width=".7"/><g transform="scale(1.35)">'+tooth()+'</g>','a-sway','--o:50% 100%;--d:4.6s'),
      hat:'bracket'},
    darw:{pal:[K.butter,.42,'rgba(245,190,75,.34)','rgba(43,192,184,.26)'],
      art:()=>twinkles([[30,24,5,K.gold],[206,20,4.4,'#fff'],[196,70,3.4,K.gold],[40,70,3,'#fff'],[64,36,2.4,K.sky],[176,40,2.6,K.sky]],(r,c)=>star(r,c))+
        GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({hang:i=>pennant([K.gold,K.teal2,'#fff',K.orange][i%4],1.1),
          door:at(120,90,'<path d="M-3.4-6L0-1L3.4-6" fill="none" stroke="'+K.teal+'" stroke-width="2"/><circle cy="2.4" r="4.2" fill="'+K.gold+'" stroke="#DC9A2E" stroke-width=".7"/><g transform="translate(0 2.6)">'+star(2.6,'#fff')+'</g>','a-sway','--o:50% 0%;--d:3.2s')})+
        balloon(176,64,K.gold,0)+balloon(186,70,K.teal2,1.1)+balloon(166,72,K.rose,.5)+balloon(58,66,K.orange,.8)+balloon(66,72,K.sky,1.5),
      hat:'star'},
    stpat:{pal:['#fff',.36,'rgba(63,155,94,.32)','rgba(245,190,75,.28)'],
      art:()=>{ seed=13; return '<g opacity=".55" fill="none" stroke-width="4">'+[[K.orange,98],[K.gold,91],['#57B077',84],[K.sky,77],[K.lilac,70]].map(([c,r])=>'<path d="M'+(120-r)+' 110A'+r+' '+r+' 0 0 1 '+(120+r)+' 110" stroke="'+c+'"/>').join('')+'</g>'+
        falling(8,()=>sham(K.green),{d:9,rot:1,op:.85})+GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({door:doorSign('<g transform="scale(1.3)">'+sham(K.dgreen)+'</g>'), hang:hangOf(i=>i%2 ? coin() : '<g transform="scale(.8)">'+sham(K.green)+'</g>',1.4)})+
        '<g transform="translate(180 104)"><path d="M-9-9H9C10-2 7 3 0 3C-7 3-10-2-9-9Z" fill="#2A2F33"/><rect x="-10" y="-11" width="20" height="3" rx="1.4" fill="#3A4147"/>'+[[-5,-11.6],[0,-13],[5,-11.6],[-2.6,-15],[2.6,-15],[0,-17]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.6" fill="'+K.gold+'" stroke="#D99A2B" stroke-width=".6"/>').join('')+'</g>'+
        twinkles([[172,84,1.8,'#fff'],[188,82,1.6,'#fff'],[180,78,1.4,K.gold]],(r,c)=>sparkle(r*1.6,c)); },
      hat:'tophat'},
    easter:{pal:[K.butter,.42,'rgba(247,220,133,.38)','rgba(199,182,242,.34)'],
      art:()=>twinkles([[30,30,3.4,'#fff'],[206,26,4,K.butter],[188,56,2.2,'#fff']],(r,c)=>sparkle(r,c))+
        at(52,40,'<path d="M0 0C-4-5-9-5-9 0C-9 4-4 4 0 0C4 4 9 4 9 0C9-5 4-5 0 0Z" fill="'+K.lilac+'"/><path d="M0-3V3" stroke="'+K.purple+'" stroke-width="1"/>','a-fly','--d:8s')+
        GROUND(LAWN[0],LAWN[1])+SHADOW+
        house({behind:at(113,33,'<path d="M0 0C-5-10-4-22 0-22C4-22 5-10 3 0Z" fill="#fff" stroke="#D6E3E8" stroke-width=".8"/><path d="M.6-3C-1.6-10-1-17.6.6-17.6C2.2-17.6 2.6-10 1.8-3Z" fill="'+K.pink+'"/>','a-wig','--w:1s',-14)+
            at(127,33,'<path d="M0 0C-3-10-4-22 0-22C4-22 5-10 3 0Z" fill="#fff" stroke="#D6E3E8" stroke-width=".8"/><path d="M.6-3C-.6-10-1-17.6.6-17.6C2.2-17.6 2.6-10 1.8-3Z" fill="'+K.pink+'"/>','a-wig','--w:1.6s',12),
          door:wreath([K.pink,K.butter,K.sky,K.mint,K.lilac]), hang:hangOf(i=>'<g transform="scale(.62)">'+egg([K.sky,K.pink,K.butter,K.mint][i%4])+'</g>',1.4)})+
        [[36,103,K.sky,0],[58,106,K.pink,-12],[176,104,K.butter,10],[196,106,K.mint,-8],[208,102,K.lilac,6]].map(([x,y,c,r])=>at(x,y,egg(c,'#fff'),'','',r,.9)).join('')+
        [[24,104,K.rose],[72,105,K.amber],[160,106,K.lilac]].map(([x,y,c])=>'<g transform="translate('+x+' '+y+')"><path d="M0 0V-9" stroke="#3F9B5E" stroke-width="1.2"/><path d="M-3-12L-3-8Q0-5 3-8L3-12L1.5-10L0-12.4L-1.5-10Z" fill="'+c+'"/></g>').join(''),
      hat:'bunny'},
    memorial:{pal:['#fff',.36,'rgba(47,111,176,.26)','rgba(200,70,58,.18)'],
      art:()=>twinkles([[204,22,3,'#fff'],[30,26,2.6,'#fff'],[214,60,2.2,'#fff'],[26,58,2,'#fff']],(r,c)=>star(r,c))+
        pole(54,22)+at(55,24,flag(),'a-wave','',0,.62)+GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({hang:i=>pennant(['#C8463A','#fff',K.navy2][i%3],1), sill:fan(102,88,7)+fan(138,88,7)})+
        [[168,105],[180,106],[192,105]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path d="M0 0V-12" stroke="#9AA7AD" stroke-width=".9"/>'+at(0,-12,'<g transform="scale(.2)">'+flag()+'</g>','a-wave','--w:'+(-i*.5)+'s')+'</g>').join(''),
      hat:'flag'},
    july4:{pal:['#fff',.3,'rgba(217,71,59,.26)','rgba(47,111,176,.28)'],
      art:()=>bursts([[32,26,15,'#fff',K.red,0],[204,24,14,K.red,'#fff',-1.2],[196,74,10,K.sky,'#fff',-2.4],[28,72,9,K.red,K.sky,-.6],[176,10,6,'#fff',K.sky,-3]])+
        pole(60,30)+at(61,32,flag(),'a-wave','',0,.56)+GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({hang:i=>pennant(['#C8463A','#fff',K.navy2][i%3],1.1), sill:fan(102,88,7)+fan(138,88,7), door:doorSign(star(4.4,'#fff'))})+
        at(178,96,'<path d="M0 8L4-6" stroke="#9AA7AD" stroke-width="1.1" stroke-linecap="round"/>'+at(4,-6.5,'<g class="a-flick">'+[...Array(10)].map((_,i)=>'<path d="M0 0L'+f1(Math.cos(i*.628)*(i%2?4.4:6.6))+' '+f1(Math.sin(i*.628)*(i%2?4.4:6.6))+'" stroke="'+(i%3?K.gold:'#fff')+'" stroke-width=".9" stroke-linecap="round"/>').join('')+'</g>'),''),
      hat:'samhat'},
    labor:{pal:[K.butter,.42,'rgba(245,190,75,.36)','rgba(43,192,184,.24)'],
      art:()=>at(36,30,'<circle r="10" fill="'+K.gold+'"/>'+[...Array(12)].map((_,i)=>'<path d="M0-13.4V-17.6" stroke="'+K.gold+'" stroke-width="2.2" stroke-linecap="round" transform="rotate('+(i*30)+')"/>').join(''),'a-spin')+
        twinkles([[204,24,3,'#fff'],[188,50,2,'#fff']],(r,c)=>sparkle(r,c))+
        at(196,30,'<path d="M-6 0Q-3-3 0 0Q3-3 6 0" fill="none" stroke="'+K.navy2+'" stroke-width="1.2" stroke-linecap="round"/>','a-fly','--d:9s')+
        GROUND(GRASS[0],GRASS[1])+SHADOW+
        house({chimney:'<path d="M137 31.6C137 23 153 23 153 31.6Z" fill="'+K.gold+'"/><rect x="135.6" y="30.4" width="18.8" height="2.6" rx="1.3" fill="#E3A43A"/><rect x="143.6" y="23.6" width="2.8" height="7" fill="#E3A43A"/>',
          hang:i=>pennant([K.blue,K.orange,K.sky,K.gold][i%4],1.1)})+
        '<g transform="translate(176 105)"><path d="M-8 0L-2-12M4 0L-4-6M-8-7H6L9-15" fill="none" stroke="'+K.orange+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6-7.6L-1.4-13.6H8" fill="none" stroke="'+K.sky+'" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>'+
        '<g transform="translate(194 105)"><path d="M-3-9H3L2 0H-2Z" fill="#FFF3B0" stroke="#E3C45A" stroke-width=".6"/><circle cx="2.4" cy="-9.6" r="1.8" fill="'+K.gold+'"/><path d="M0-9L1.6-13" stroke="'+K.rose+'" stroke-width=".8"/></g>',
      hat:'hardhat'},
    halloween:{pal:[K.purple,.32,'rgba(237,106,64,.30)','rgba(91,63,158,.30)'],
      art:()=>'<radialGradient id="'+G+'nt"><stop offset="0" stop-color="#3B2F66" stop-opacity=".9"/><stop offset=".7" stop-color="#3B2F66" stop-opacity=".4"/><stop offset="1" stop-color="#3B2F66" stop-opacity="0"/></radialGradient><ellipse cx="120" cy="58" rx="120" ry="62" fill="url(#'+G+'nt)"/>'+
        '<circle cx="196" cy="26" r="13" fill="#FBE9B7"/><circle cx="191" cy="22" r="2.6" fill="#F1D999"/><circle cx="200" cy="31" r="2" fill="#F1D999"/>'+
        twinkles([[30,22,2.2,'#fff'],[160,12,1.8,'#fff'],[54,52,1.6,'#fff'],[216,62,1.8,'#fff'],[80,16,1.4,'#fff']],(r,c)=>star(r,c))+
        at(40,34,bat(),'a-fly','--d:7s',0,.8)+at(168,44,bat(),'a-fly','--d:9s;--w:-3s',0,.6)+at(70,18,bat(),'a-fly','--d:8s;--w:-5s',0,.5)+
        GROUND(NIGHTG[0],NIGHTG[1])+SHADOW+
        house({win:['#FFD27A','#F29A3A'], hang:i=>bulb([K.orange,K.purple,K.orange,'#7FD36E'][i%4]),
          roof:'<g transform="translate(82 62)" stroke="#fff" stroke-opacity=".75" stroke-width=".5" fill="none"><path d="M0 0L14-11.6M0 0L16-2.4M0 0L9 6"/><path d="M4.6-3.8Q6-1.4 5.4-.8Q5.6 1.2 3 1.9M9.2-7.6Q11.6-4.2 10.8-1.6Q11 1.8 6 3.8"/></g>'+at(94,58,'<path d="M0-6V0" stroke="#fff" stroke-opacity=".7" stroke-width=".4"/><circle cy="1.4" r="1.6" fill="#1B2328"/>','a-bob')})+
        at(108,104,pumpkin(true),'','',0,.62)+at(134,104,pumpkin(true),'','',0,.5)+at(172,104,pumpkin(false),'','',0,.8)+at(186,105,pumpkin(true),'','',0,.56),
      hat:'witch'},
    veterans:{pal:[K.butter,.36,'rgba(47,111,176,.24)','rgba(200,70,58,.18)'],
      art:()=>twinkles([[30,24,3.2,'#fff'],[206,22,3.4,K.gold],[42,60,2.4,K.gold],[212,58,2.6,'#fff'],[24,88,2,'#fff']],(r,c)=>star(r,c))+
        pole(56,24)+at(57,26,flag(),'a-wave','',0,.6)+GROUND(['#B9C98A','#9DB073'][0],'#9DB073')+SHADOW+
        house({hang:i=>'<path d="M0 0V2" stroke="#9FB0B8" stroke-width=".6"/><g transform="translate(0 5.4)">'+star(2.6,[K.navy2,'#C8463A','#fff'][i%3])+'</g>', sill:fan(102,88,7)+fan(138,88,7),
          door:doorSign('<circle r="4.6" fill="'+K.navy2+'"/>'+star(3,'#fff'))})+
        at(184,96,'<path d="M0 10V-2" stroke="#9AA7AD" stroke-width=".9"/><g transform="translate(0 -2) scale(.26)">'+flag()+'</g>','a-wave'),
      hat:'starbadge'},
    thanks:{pal:[K.gold,.36,'rgba(237,106,64,.30)','rgba(245,190,75,.32)'],
      art:()=>{ seed=21; return falling(12,i=>leaf([K.orange,K.gold,'#C4552F','#E0A23A'][i%4]),{d:9,rot:1})+GROUND(AUTUMN[0],AUTUMN[1])+SHADOW+
        house({chimney:smoke(3), door:wreath([K.orange,K.gold,'#C4552F','#E0A23A']), hang:hangOf(i=>'<g transform="scale(.62)">'+leaf([K.orange,K.gold,'#C4552F'][i%3])+'</g>',1),
          sill:'<rect x="92.6" y="86" width="18.8" height="1.8" rx=".8" fill="#fff"/>'+at(102,85.4,'<path d="M-6.4 0H6.4L5 3H-5Z" fill="#C9D3D8"/><ellipse cy="0" rx="6" ry="1.7" fill="#E7B360"/><ellipse cy="-.2" rx="4.6" ry="1.1" fill="#D9783A"/>')+
            [0,1].map(i=>at(99.5+i*5,83,'<path d="M0 0Q-1.4-2 0-4Q1.4-6 0-8" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>','a-steam','--w:'+(-i*1.2)+'s')).join('')})+
        at(72,104,pumpkin(false),'','',0,.72)+at(60,105,pumpkin(false),'','',0,.5)+
        '<g transform="translate(166 105)"><path d="M0 0L-3-26M3 0L4-24M-3 0L-9-20" stroke="#C9A04A" stroke-width="1.6" stroke-linecap="round"/><path d="M-3-26Q-8-18-4-12M4-24Q9-17 5-10M-9-20Q-14-13-10-8" stroke="#E0BF6A" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-4-2H4" stroke="#B5552F" stroke-width="2.4"/></g>'+
        at(184,104,pumpkin(false),'','',0,.56)+'<circle cx="198" cy="102.5" r="3.4" fill="#E0A23A"/><circle cx="204" cy="103.4" r="2.6" fill="#C4552F"/>'; },
      hat:'leaf'}
  };

  /* the little hat on the logo (or a sticker, for holidays without one) - 40 x 32 */
  const HATS={
    mask:MASKART,
    santa:'<path d="M5 25C7 12 17 5 28 6C34 7 38 11 39 17L35 18C33 14 30 13 27 13C29 16 30 20 30 24Z" fill="#E0533A"/><rect x="3" y="22" width="29" height="6.5" rx="3.2" fill="#fff" stroke="#DFE8EC" stroke-width=".6"/><circle cx="37.6" cy="18" r="3.6" fill="#fff" stroke="#DFE8EC" stroke-width=".6"/>',
    party:'<path d="M9 28L19 2L29 28Z" fill="'+K.orange+'"/><path d="M12 20H26L27.4 24H10.6Z" fill="#fff" opacity=".9"/><path d="M15 12H23L24.2 15H13.8Z" fill="'+K.gold+'"/><circle cx="19" cy="2.4" r="3" fill="'+K.gold+'"/>',
    tophat:'<g transform="rotate(-8 20 24)"><ellipse cx="20" cy="26" rx="16" ry="3.6" fill="#2F7D4F"/><path d="M11 26L12 6H28L29 26Z" fill="'+K.green+'"/><ellipse cx="20" cy="6" rx="8" ry="2.4" fill="#57B077"/><rect x="11.6" y="19" width="16.8" height="4" fill="#1D5634"/><rect x="17.6" y="18.4" width="4.8" height="5.2" rx=".8" fill="none" stroke="'+K.gold+'" stroke-width="1.2"/></g>',
    bunny:'<path d="M12 29C7 16 8 2 13 2C18 2 18 16 17 29Z" fill="#fff" stroke="#C3D6DF" stroke-width="1.2"/><path d="M12.8 25C10.6 15 11 6 13 6C15 6 15.4 15 14.8 25Z" fill="'+K.pink+'"/><path d="M23 29C22 16 24 3 29 4C34 5 31 18 27 29Z" fill="#fff" stroke="#C3D6DF" stroke-width="1.2"/><path d="M24.2 25C24 15 26 7 28.4 7.6C30.6 8.2 28.6 16 26.6 25Z" fill="'+K.pink+'"/>',
    samhat:'<g transform="rotate(6 20 24)"><ellipse cx="20" cy="26.4" rx="16" ry="3.4" fill="'+K.navy2+'"/><path d="M11 26L12 4H28L29 26Z" fill="#fff"/><path d="M14.4 5V19M18.8 5V19M23.2 5V19M27 5V19" stroke="#D9473B" stroke-width="2.2"/><rect x="11.6" y="18.6" width="16.8" height="5" fill="'+K.navy2+'"/><g transform="translate(20 21)">'+star(2.2,'#fff')+'</g></g>',
    hardhat:'<path d="M7 25C7 10 33 10 33 25Z" fill="'+K.gold+'"/><path d="M18.4 12.6H21.6V25H18.4Z" fill="#E3A43A"/><rect x="3" y="23.4" width="34" height="5" rx="2.5" fill="#E3A43A"/>',
    witch:'<ellipse cx="20" cy="27" rx="18" ry="3.8" fill="#2C2346"/><path d="M10 27C13 18 17 9 22 3C25-1 30-2 35 0C30 3 28 8 28.6 14C29 19 30.4 23 31.6 27Z" fill="#43376E"/><path d="M11.4 21H29.8L31 25H10.4Z" fill="'+K.orange+'"/><rect x="18" y="20.4" width="5" height="5" rx=".8" fill="none" stroke="'+K.gold+'" stroke-width="1"/>',
    heart:'<g transform="translate(20 17) scale(2.2)">'+heart(K.rose)+'</g>',
    bracket:'<rect x="11" y="9" width="18" height="15" rx="4" fill="#fff" stroke="#9FB0B8" stroke-width="1.2"/><rect x="7" y="5.6" width="26" height="22" rx="10" fill="none" stroke="'+K.orange+'" stroke-width="3"/><path d="M11 16.5H29" stroke="#9FB0B8" stroke-width="1"/>',
    star:'<g transform="translate(20 17)"><path d="'+starP(12)+'" fill="'+K.gold+'" stroke="#E3A43A" stroke-width="1.4" stroke-linejoin="round"/></g>',
    flag:'<path d="M9 4V30" stroke="#7B8A92" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(10 5) scale(.5)">'+flag()+'</g>',
    starbadge:'<circle cx="20" cy="17" r="12" fill="'+K.navy2+'" stroke="#fff" stroke-width="1.4"/><g transform="translate(20 18)">'+star(7.4,'#fff')+'</g>',
    leaf:'<g transform="translate(20 16) rotate(-25) scale(2)">'+leaf(K.orange)+'</g>'
  };
  const STICKER={heart:1, bracket:1, star:1, flag:1, starbadge:1, leaf:1};
  /* st = a sticker on the corner; mk = a mask over the logo's face, the same size as the logo (its feathers reach past it) */
  const hatCls=k=>{ const x=H[k] && H[k].hat; return STICKER[x] ? ' st' : x==='mask' ? ' mk' : ''; };

  /* ---------- drawn into a page ---------- */
  /* the scene's SVG. vb: '0 0 240 120' (wide) or the closer crop round the house (phones); still = no motion (Admin's list) */
  const NARROW='58 12 124 108', THUMB='50 22 140 93', HOMEVB='18 6 204 104';
  function sceneSVG(k, year, o){ o=o||{}; const h=H[k]; if(!h) return ''; G='hz'+(++UID)+'-';
    const vb=o.vb || '0 0 240 120';
    return '<svg class="hol-svg'+(o.still ? '' : ' hol-fx')+'" viewBox="'+vb+'" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">'+GLOW(h.pal[0],h.pal[1])+h.art(year||new Date().getFullYear())+'</svg>'; }
  function hatSVG(k){ const h=H[k]; if(!h) return ''; return '<svg class="hol-fx'+hatCls(k)+'" viewBox="'+(h.hat==='mask' ? '0 0 512 512' : '0 0 40 32')+'" aria-hidden="true" focusable="false">'+HATS[h.hat]+'</svg>'; }
  /* THE GARLAND, REDONE (02/12/2026, Cory: "Its quite light and easily missed"; "I would redo all the garlands for each
     holiday"; mock-up approved: "build it in the sandbox"). The braces wire from the logo, darker and thicker; at every
     dip a bracket wearing the holiday's elastic tie colours (the way patients pick red and green ties at Christmas);
     between them the holiday's ornament, about twice the old size and always full colour (the old ones faded to 45%).
     46px tall (was 24). Swaying parts: the class sits on a group of its own (a CSS animation would replace a transform
     written on the same group). A light's glow rests at 26% where nothing moves (phones, reduced motion). */
  const GW='#4A5F6E', GP=64, GH=46;
  const gBracket=c=>'<rect x="-6.2" y="-5.6" width="12.4" height="11.2" rx="4.4" fill="none" stroke="'+c+'" stroke-width="2.4"/>'+
    '<rect x="-4.2" y="-3.8" width="8.4" height="7.6" rx="1.6" fill="#FFFFFF" stroke="'+GW+'" stroke-width="1"/><path d="M-4.2 0H4.2" stroke="'+GW+'" stroke-width=".9"/>';
  const gStr=l=>'<path d="M0 0V'+(l||4)+'" stroke="'+GW+'" stroke-width="1.1"/>';
  const gSway=(i,d,inner)=>'<g class="a-sway" style="--o:50% 0%;--d:'+d+'s;--w:'+f1(-i*.5)+'s">'+inner+'</g>';
  const G2={
    /* a doubloon: the coin thrown from the floats, a crown on it */
    dbl:(c,d)=>'<circle r="7.4" fill="'+c+'" stroke="'+d+'" stroke-width="1.1"/><circle r="5.5" fill="none" stroke="'+d+'" stroke-width=".7" stroke-dasharray="1 1.3"/><path d="M-3.4 2.4L-3.8-2L-1.6-.2L0-3.2L1.6-.2L3.8-2L3.4 2.4Z" fill="#fff" opacity=".92"/>',
    mask:i=>gSway(i,4,'<g transform="translate(0 18)">'+maskAt(.096)+'</g>'),
    beads:i=>gSway(i,3.6,beads(7.4,13,18,2.1)),
    bulb:(c,i)=>gStr(3)+'<g transform="translate(0 3)"><rect x="-2.4" y="0" width="4.8" height="4" rx="1" fill="#6B7C86"/><g transform="translate(0 11)">'+
      '<circle r="11" fill="'+c+'" opacity=".26" class="a-halo" style="--w:'+f1(-i*.4)+'s"/><ellipse rx="5" ry="7.2" fill="'+c+'"/><ellipse cx="-1.7" cy="-2.2" rx="1.3" ry="2.2" fill="#fff" opacity=".6"/></g></g>',
    star:(c,r,i)=>gStr(4)+gSway(i,3.6,'<g transform="translate(0 '+f1(4+r)+')">'+star(r,c)+'<path d="M0 '+f1(-r*.45)+'L'+f1(r*.18)+' '+f1(-r*.1)+'" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round"/></g>'),
    disco:i=>gStr(4)+'<g transform="translate(0 11)"><circle r="7.6" fill="#D3DEE5" stroke="#9DB0BB" stroke-width=".8"/><path d="M-7 0H7M-6-3.6H6M-6 3.6H6M0-7V7M-3.6-6V6M3.6-6V6" stroke="#8FA3AF" stroke-width=".6"/><circle cx="-2.4" cy="-2.6" r="2" fill="#fff" opacity=".8"/>'+
      at(4.6,-5,sparkle(3,'#fff'),'a-tw','--w:'+f1(-i*.6)+'s')+'</g>',
    heart:(c,i,sc)=>gStr(3)+gSway(i,3.2,'<g transform="translate(0 '+f1(3+8*sc/1.6)+') scale('+sc+')">'+heart(c)+'<path d="M-3-3.6Q-4.2-2.4-3.4-.8" stroke="#fff" stroke-width=".8" fill="none" opacity=".6" stroke-linecap="round"/></g>'),
    tooth:i=>gStr(3)+gSway(i,3.8,'<g transform="translate(0 16) scale(1.25)">'+tooth()+'</g>'+at(7,7,sparkle(2.6,K.gold),'a-tw','--w:'+f1(-i*.7)+'s')),
    tie:c=>gStr(3)+'<g transform="translate(0 10)"><rect x="-6.5" y="-6" width="13" height="12" rx="5" fill="none" stroke="'+c+'" stroke-width="3"/><rect x="-4" y="-3.6" width="8" height="7.2" rx="1.6" fill="#fff" stroke="'+GW+'" stroke-width="1"/><path d="M-4 0H4" stroke="'+GW+'" stroke-width=".9"/></g>',
    medal:i=>gStr(1)+gSway(i,3.4,'<g transform="translate(0 1)"><path d="M-4 0L0 9L4 0" fill="none" stroke="'+K.teal+'" stroke-width="3.2"/><circle cy="15" r="7" fill="'+K.gold+'" stroke="#D99A2B" stroke-width="1"/><g transform="translate(0 15.4)">'+star(4.2,'#fff')+'</g></g>'),
    pen:(c,i,mark)=>gSway(i,3,'<path d="M-8-1H8L0 20Z" fill="'+c+'"'+(c==='#fff'?' stroke="#C9D4DA" stroke-width=".9"':'')+'/>'+(mark||'')),
    shamrock:i=>gStr(3)+gSway(i,3.6,'<g transform="translate(0 14) scale(1.75)">'+sham(i%4===2 ? K.dgreen : K.green)+'</g>'),
    coin:i=>gStr(3)+'<g transform="translate(0 10)"><circle r="6.4" fill="'+K.gold+'"/><circle r="4.4" fill="none" stroke="#D99A2B" stroke-width="1.2"/><path d="M-2.4-3.2Q-3.6-1.4-2.8.6" stroke="#fff" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>'+
      at(5.4,-5,sparkle(2.4,'#fff'),'a-tw','--w:'+f1(-i*.6)+'s')+'</g>',
    egg:(c,z,i,dots)=>gStr(3)+gSway(i,3.6,'<g transform="translate(0 14) scale(1.45)">'+(dots ? '<ellipse rx="4.4" ry="5.8" fill="'+c+'"/>'+
      [[-1.8,-2.6],[1.8,-1.6],[-1.2,1.2],[2,2.4],[-.2,-.6]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r=".9" fill="'+z+'"/>').join('') : egg(c,z))+'</g>'),
    poppy:i=>gStr(3)+gSway(i,4,'<g transform="translate(0 11)">'+[0,72,144,216,288].map(r=>'<ellipse transform="rotate('+r+') translate(0 -4.2)" rx="4" ry="4.8" fill="#C8302A"/>').join('')+'<circle r="2.6" fill="#1D1D1D"/><circle r="1" fill="#4A4A4A"/></g>'),
    pump:i=>gStr(2)+gSway(i,4,'<g transform="translate(0 15) scale(.78)">'+pumpkin(true)+'</g>'),
    bat:i=>'<g transform="translate(0 14)">'+at(0,0,'<g transform="scale(.95)">'+bat()+'</g>','a-fly','--d:7s;--w:'+(-i*1.3)+'s')+'</g>',
    hardhat:()=>gStr(3)+'<g transform="translate(0 9)"><path d="M-8 4H8V6.2H-8Z" fill="#D9861F"/><path d="M-6 4C-6-3-3.4-6 0-6S6-3 6 4Z" fill="'+K.amber+'"/><path d="M-1.2-5.6V3.4" stroke="#D9861F" stroke-width="1.4"/></g>',
    leaf:(c,i)=>gStr(2)+gSway(i,3.8,'<g transform="translate(0 12) rotate('+((i%3-1)*22)+') scale(1.6)">'+leaf(c)+'</g>'),
    acorn:i=>gStr(3)+gSway(i,3.8,'<g transform="translate(0 3)"><path d="M0 0V2" stroke="#6B4A2B" stroke-width="1.4"/><path d="M-6 6Q-6 1 0 1Q6 1 6 6Z" fill="#8A5A33"/><path d="M-5 6H5C5 12 2 15 0 16C-2 15-5 12-5 6Z" fill="#C98A3A"/><path d="M-2.6 8Q-3 11-1.6 13" stroke="#fff" stroke-width=".9" fill="none" opacity=".5"/></g>'),
    flag:i=>gStr(3)+'<g class="a-wave" style="--w:'+f1(-i*.4)+'s"><g transform="translate(-9 3)"><rect width="18" height="11.5" fill="#fff" stroke="#D5DEE3" stroke-width=".5"/>'+
      [0,3.3,6.6,9.9].map(y=>'<rect y="'+y+'" width="18" height="1.65" fill="#C8463A"/>').join('')+'<rect width="8" height="6.6" fill="'+K.navy2+'"/></g></g>'
  };
  const usStar=c=>'<g transform="translate(0 6.4)">'+star(2.6,c)+'</g>';
  /* each holiday: the elastic tie colours on the brackets, and what hangs between them (i = 0, 1, 2 ... along the wire) */
  const GAR={
    season:   {ties:[K.red,K.dgreen], g:i=>G2.bulb([K.red,K.gold,K.dgreen,K.blue][i%4],i)},
    newyear:  {ties:[K.gold,K.navy2], g:i=>[G2.star(K.gold,8.6,i), G2.disco(i), G2.star('#B8C8D2',7,i)][i%3]},
    mardi:    {ties:MGC, g:i=>[G2.mask(i), G2.beads(i), gStr(3)+'<g transform="translate(0 11)">'+[G2.dbl(MG.y,MG.yd),G2.dbl(MG.g,MG.gd),G2.dbl(MG.p,MG.pd)][Math.floor(i/4)%3]+'</g>', G2.beads(i)][i%4]},
    valentine:{ties:[K.rose,K.red], g:i=>G2.heart([K.red,K.rose,K.pink][i%3],i,[1.7,1.45,1.55][i%3])},
    ortho:    {ties:[K.teal2,K.orange,K.purple,K.rose], g:i=>i%2 ? G2.tie([K.teal2,K.orange,K.purple,K.rose][((i-1)/2)%4]) : G2.tooth(i)},
    darw:     {ties:[K.gold,K.teal], g:i=>i%2 ? G2.pen([K.teal2,K.gold,K.orange][((i-1)/2)%3],i) : G2.medal(i)},
    stpat:    {ties:[K.green,K.gold], g:i=>i%2 ? G2.coin(i) : G2.shamrock(i)},
    easter:   {ties:[K.sky,K.pink], g:i=>G2.egg([K.sky,K.peach,K.butter,K.mint,K.lilac][i%5], ['#fff','#fff',K.orange,'#fff',K.purple][i%5], i, i%2)},
    memorial: {ties:['#C8463A',K.navy2], g:i=>i%2 ? G2.star([K.navy2,'#9FB4C0'][((i-1)/2)%2],6.4,i) : G2.poppy(i)},
    july4:    {ties:['#C8463A',K.navy2], g:i=>G2.pen(['#C8463A','#fff',K.navy2][i%3], i, i%3===2 ? usStar('#fff') : i%3===1 ? usStar('#C8463A') : '')},
    labor:    {ties:[K.blue,K.orange], g:i=>i%3===1 ? G2.hardhat() : G2.pen(i%3===2 ? K.orange : K.blue, i)},
    halloween:{ties:[K.orange,K.purple], g:i=>[G2.pump(i), G2.bulb(K.purple,i), G2.bat(i), G2.bulb(K.orange,i)][i%4]},
    veterans: {ties:['#C8463A',K.navy2], g:i=>i%3===1 ? G2.flag(i) : G2.star(i%3 ? '#C8463A' : K.navy2,6.6,i)},
    thanks:   {ties:[K.orange,K.gold], g:i=>i%3===1 ? G2.acorn(i) : G2.leaf([K.orange,K.gold,'#C4552F','#B8452E'][i%4],i)}
  };
  function garlandSVG(k, w){
    const h=GAR[k]; if(!h) return ''; w=w||1800; const n=Math.ceil(w/GP);
    const d='M0 6'+[...Array(n)].map((_,i)=>'Q'+(i*GP+GP/2)+' 20 '+(i*GP+GP)+' 6').join('');
    let s='<path d="'+d+'" fill="none" stroke="'+GW+'" stroke-width="2.4" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" transform="translate(0 -.7)"/>';
    for(let i=0;i<n;i++) s+=at(i*GP+GP/2, 13, h.g(i));
    for(let i=0;i<=n;i++) s+=at(i*GP, 6, gBracket(h.ties[i%h.ties.length]));
    return '<svg class="hol-fx" width="'+w+'" height="'+GH+'" viewBox="0 0 '+w+' '+GH+'" aria-hidden="true" focusable="false">'+s+'</svg>';
  }
  const CSS=`
.hol-deco,.hol-deco *{pointer-events:none}
.hol-svg{display:block;width:100%;height:100%;overflow:hidden}
/* the garland across the top of every page, inside the page's own column: it takes its own room, it covers nothing */
.hol-garland{display:flex;align-items:flex-start;gap:10px;height:46px;margin:-6px 0 8px;overflow:hidden;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}
.hol-garland .gl{flex:1;min-width:0;overflow:hidden;height:46px}
.hol-garland .gl svg{display:block}
.hol-garland .hol-pv{flex:none;align-self:center;pointer-events:auto;display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 4px 0 10px;border-radius:99px;background:var(--navy,#0F2A4A);color:#fff;font:700 12px/1 Inter,system-ui,sans-serif;white-space:nowrap}
.hol-garland .hol-pv button{pointer-events:auto;border:none;border-radius:99px;background:rgba(255,255,255,.16);color:#fff;font:inherit;padding:4px 8px;cursor:pointer}
.hol-garland:has(.hol-pv){-webkit-mask-image:none;mask-image:none}
/* the hat on the logo: on the mark's top-right, tipped right like a real hat (Cory 02/12: it was "off of the logo to the wrong side"); the mark itself untouched */
.hol-at{position:relative}
.hol-hat{position:absolute;width:26px;height:21px;z-index:2;transform:rotate(16deg)}
.hol-hat svg{display:block;width:100%;height:100%;overflow:visible}
.hol-hat.st{width:17px;height:14px;transform:rotate(10deg)}
.ph-sb-brand>.hol-hat{left:29px;top:2px}.ph-sb-brand>.hol-hat.st{left:42px;top:9px}
.hdr .mark>.hol-hat{left:11px;top:-11px}.hdr .mark>.hol-hat.st{left:22px;top:-4px}
/* a mask covers the logo's face: exactly the logo's own box (the menu's logo is 34px, 18px in, centred in its bar) */
.hol-hat.mk{transform:none}
.ph-sb-brand>.hol-hat.mk{left:18px;top:50%;width:34px;height:34px;margin-top:-17px}
.hdr .mark>.hol-hat.mk{left:0;top:0;width:100%;height:100%}
/* Home: the little house beside the greeting, in room of its own; Home's glow takes the holiday's colours */
.whoami>.hol-scene{flex:none;margin:-30px 0 -8px auto;width:290px;height:140px;position:relative;
  -webkit-mask-image:radial-gradient(ellipse 52% 56% at 50% 52%,#000 66%,transparent 100%);mask-image:radial-gradient(ellipse 52% 56% at 50% 52%,#000 66%,transparent 100%)}
.hol-scene .narrow{display:none}
.hol-scene .narrow .side{display:none}   /* the phone's crop leaves out what would only peek in at its edge (the tree) */
.hol-scene .artbox{position:absolute;inset:0}
@media (max-width:700px){.whoami>.hol-scene{width:112px;height:98px;margin:-12px -8px -8px auto}.hol-scene .wide{display:none}.hol-scene .narrow{display:block}.hol-scene .yr{display:none}}
@media print{.hol-deco{display:none!important}}
/* motion: lively, light, and only inside the art */
.hol-fx [class^="a-"]{transform-box:fill-box}
.hol-fx .a-pop{animation:a-pop .8s cubic-bezier(.2,1.6,.4,1) both;transform-origin:50% 100%}
.hol-fx .a-bob{animation:a-bob 4.2s ease-in-out infinite;transform-origin:50% 100%}
.hol-fx .a-fall{animation:a-fall var(--d,9s) linear var(--w,0s) infinite;transform-origin:center}
.hol-fx .a-burst{animation:a-burst var(--d,3.8s) cubic-bezier(.15,.7,.3,1) var(--w,0s) infinite;transform-origin:center}
.hol-fx .a-tw{animation:a-tw var(--d,2.6s) ease-in-out var(--w,0s) infinite;transform-origin:center}
.hol-fx .a-sway{animation:a-sway var(--d,3.4s) ease-in-out var(--w,0s) infinite;transform-origin:var(--o,50% 0%)}
.hol-fx .a-rise{animation:a-rise var(--d,5s) ease-out var(--w,0s) infinite;transform-origin:center}
.hol-fx .a-flap{animation:a-flap .42s ease-in-out infinite alternate;transform-origin:center}
.hol-fx .a-fly{animation:a-fly var(--d,9s) ease-in-out var(--w,0s) infinite}
.hol-fx .a-spin{animation:a-spin 26s linear infinite;transform-origin:center}
.hol-fx .a-wave{animation:a-wave 2.6s ease-in-out var(--w,0s) infinite;transform-origin:0% 50%}
.hol-fx .a-glow{animation:a-glow 2.8s ease-in-out infinite}
.hol-fx .a-wig{animation:a-wig 4.4s ease-in-out var(--w,1.2s) infinite;transform-origin:50% 100%}
.hol-fx .a-wob{animation:a-wob 3.6s ease-in-out var(--w,0s) infinite;transform-origin:50% 100%}
.hol-fx .a-chase{animation:a-chase var(--d,2.2s) ease-in-out var(--w,0s) infinite}
.hol-fx .a-halo{animation:a-halo 2.4s ease-in-out var(--w,0s) infinite;transform-origin:center}
.hol-fx .a-flick{animation:a-flick .2s ease-in-out infinite alternate;transform-origin:center}
.hol-fx .a-steam{animation:a-steam 2.8s ease-out var(--w,0s) infinite;transform-origin:50% 100%}
.hol-fx .a-smoke{animation:a-smoke 3.4s ease-out var(--w,0s) infinite;transform-origin:center}
@keyframes a-pop{from{transform:scale(.3) translateY(12px);opacity:0}}
@keyframes a-bob{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-2px) rotate(-3deg)}65%{transform:translateY(-1px) rotate(3deg)}}
@keyframes a-fall{0%{transform:translate(0,calc(var(--y0) * -1px - 14px)) rotate(0);opacity:0}12%{opacity:var(--op,1)}82%{opacity:var(--op,1)}100%{transform:translate(var(--dx,12px),calc(126px - var(--y0) * 1px)) rotate(var(--rot,200deg));opacity:0}}
@keyframes a-burst{0%{transform:scale(.1);opacity:0}6%{opacity:1}42%{transform:scale(1);opacity:1}66%,100%{transform:scale(1.12);opacity:0}}
@keyframes a-tw{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1.12)}}
@keyframes a-sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes a-rise{0%{transform:translate(0,14px) scale(.4);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx,6px),-70px) scale(1.1);opacity:0}}
@keyframes a-flap{to{transform:scaleY(.35)}}
@keyframes a-fly{0%,100%{transform:translate(0,0)}25%{transform:translate(16px,-9px)}50%{transform:translate(28px,3px)}75%{transform:translate(10px,9px)}}
@keyframes a-spin{to{transform:rotate(360deg)}}
@keyframes a-wave{0%,100%{transform:skewY(0) scaleX(1)}50%{transform:skewY(-4deg) scaleX(.95)}}
@keyframes a-glow{0%,100%{opacity:.72}30%{opacity:1}55%{opacity:.84}70%{opacity:1}}
@keyframes a-wig{0%,78%,100%{transform:rotate(0)}83%{transform:rotate(-12deg)}88%{transform:rotate(9deg)}93%{transform:rotate(-4deg)}}
@keyframes a-wob{0%,70%,100%{transform:rotate(0)}76%{transform:rotate(-9deg)}84%{transform:rotate(7deg)}92%{transform:rotate(-3deg)}}
@keyframes a-chase{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes a-halo{0%,100%{opacity:.18;transform:scale(.8)}50%{opacity:.5;transform:scale(1.05)}}
@keyframes a-flick{from{transform:scale(.82) rotate(0)}to{transform:scale(1.14) rotate(16deg)}}
@keyframes a-steam{0%{transform:translateY(3px) scaleY(.5);opacity:0}30%{opacity:.8}100%{transform:translateY(-9px) scaleY(1.1);opacity:0}}
@keyframes a-smoke{0%{transform:translate(0,4px) scale(.4);opacity:0}20%{opacity:.9}100%{transform:translate(8px,-22px) scale(1.4);opacity:0}}
/* motion turned down on the device: everything stands still (the snow rests where it is) */
@media (prefers-reduced-motion:reduce){.hol-fx *{animation:none!important}}
/* light on phones and slower computers (Cory 02/12: "careful about the animation not slowing it down"):
   the art repaints only inside its own box; it stops when it is off screen or the tab is hidden; on a phone the
   garland and the hat stand still, half the falling things are left out, and the house plays a few seconds then rests */
.whoami>.hol-scene,.hol-garland .gl{contain:strict}
.hol-rest *,.hol-off *,html.hol-hidden .hol-deco *{animation-play-state:paused!important}
html.hol-lite .hol-garland *,html.hol-lite .hol-hat *{animation:none!important}
html.hol-lite .hol-deco .x2{display:none}
/* ---------- Admin -> Holidays ---------- */
.hol-admin{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.hol-admin .intro{margin:0}
.hol-admin .hcard{padding:18px 20px}
.hol-admin .hcard h2{font-size:17px;margin:0 0 4px;color:var(--navy)}
.hol-admin .sub{font-size:13.5px;color:var(--soft);margin:0 0 12px;line-height:1.45}
.hol-admin .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.hol-admin .now{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14.5px;color:var(--ink)}
.hol-admin .now .msg{margin-left:auto;font-size:13px;font-weight:700;color:var(--teal-600)}
.hol-admin .now .msg.bad{color:var(--bad,#D7503A)}
.hol-admin .pill{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--canvas,#F4F6F8);color:var(--soft);white-space:nowrap}
.hol-admin .pill.live{background:var(--teal);color:#fff}
.hol-admin .pill.paid{background:#E7F4EE;color:#1E7A50}
.hol-admin .pill.chg{background:#FFF4E2;color:#8A5300}
.hol-admin .picks{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hol-admin .pick{display:flex;gap:12px;align-items:flex-start;text-align:left;background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;cursor:pointer;color:var(--ink)}
.hol-admin .pick:hover:not(:disabled){border-color:var(--teal)} .hol-admin .pick.on{border-color:var(--teal);background:var(--teal-soft)}
.hol-admin .pick .dot{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #B6C2CF;margin-top:2px;background:#fff}
.hol-admin .pick.on .dot{border-color:var(--teal);box-shadow:inset 0 0 0 4px #fff;background:var(--teal)}
.hol-admin .pick b{display:block;color:var(--navy);font-size:14.5px}.hol-admin .pick small{display:block;color:var(--soft);font-size:12.5px;margin-top:2px;line-height:1.4}
.hol-admin .yn{display:inline-flex;align-items:center;gap:8px;background:none;border:none;font:inherit;font-size:13.5px;font-weight:700;color:var(--soft);cursor:pointer;padding:2px;white-space:nowrap}
.hol-admin .yn .sw{width:34px;height:20px;border-radius:99px;background:#D5DCE4;position:relative;transition:background .15s;flex:none}
.hol-admin .yn .sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.hol-admin .yn.on{color:var(--teal-600)}.hol-admin .yn.on .sw{background:var(--teal)}.hol-admin .yn.on .sw::after{left:16px}
.hol-admin button:disabled{cursor:default;opacity:.65}
.hol-admin .where{display:grid;gap:2px}
.hol-admin .where .wr{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line);font-size:14px}
.hol-admin .where .wr:first-child{border-top:none}
.hol-admin .where .wr span{flex:1}
.hol-admin .where .wr small{display:block;color:var(--soft);font-size:12.5px}
/* preview: a small Home-Brace */
.hol-admin .stage{border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--canvas,#F4F6F8)}
.hol-admin .shead{display:flex;align-items:center;gap:10px;height:52px;padding:0 16px;background:var(--navy,#0F2A4A)}
.hol-admin .slogo{position:relative;flex:none;width:30px;height:30px}
.hol-admin .slogo img{width:30px;height:30px;border-radius:50%;display:block}
.hol-admin .slogo .hol-hat{left:11px;top:-12px;width:24px;height:20px}.hol-admin .slogo .hol-hat.st{left:20px;top:-5px;width:15px;height:13px}.hol-admin .slogo .hol-hat.mk{left:0;top:0;width:30px;height:30px}
.hol-admin .sbrand{color:#fff;font-weight:800;font-size:16px}.hol-admin .sbrand i{font-style:normal;color:var(--teal2,#2BC0B8)}
.hol-admin .scanvas{position:relative;isolation:isolate;padding:6px 22px 12px;overflow:hidden;--g1:rgba(255,206,120,.55);--g2:rgba(255,166,140,.46)}
.hol-admin .scanvas::before,.hol-admin .scanvas::after{content:"";position:absolute;left:-260px;top:-200px;width:900px;height:560px;pointer-events:none;z-index:-1;background:radial-gradient(closest-side,var(--g1),var(--g1) 12%,transparent 100%)}
.hol-admin .scanvas::after{left:-120px;top:-140px;width:720px;height:440px;background:radial-gradient(closest-side,var(--g2),transparent 100%)}
/* the two colours breathe in turn, exactly like Home's glow (home.html glow-a / glow-b) - both at once muddy into brown */
.hol-admin .scanvas::before{animation:hpv-a 5s ease-in-out infinite}.hol-admin .scanvas::after{animation:hpv-b 5s ease-in-out infinite;opacity:.1}
@keyframes hpv-a{0%,100%{opacity:1}50%{opacity:.45}}@keyframes hpv-b{0%,100%{opacity:.1}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.hol-admin .scanvas::before,.hol-admin .scanvas::after{animation:none}.hol-admin .scanvas::after{opacity:.25}}
.hol-admin .sgar{position:relative;height:46px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}
.hol-admin .sgar svg{display:block}
.hol-admin .sbody{position:relative;display:flex;align-items:center;gap:14px;min-height:118px}
.hol-admin .shi{display:flex;align-items:center;gap:14px;flex:1;min-width:0}
.hol-admin .sav{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--navy2,#25456e);color:#fff;font-weight:800;font-size:17px}
.hol-admin .sh1{color:var(--navy);font-size:26px;font-weight:800;line-height:1.15;letter-spacing:-.3px}
.hol-admin .sscene{flex:none;width:290px;height:140px;margin:-14px -10px -12px auto;-webkit-mask-image:radial-gradient(ellipse 52% 56% at 50% 52%,#000 66%,transparent 100%);mask-image:radial-gradient(ellipse 52% 56% at 50% 52%,#000 66%,transparent 100%)}

.hol-admin .says2{font-size:13px;color:var(--ink);margin-top:2px}.hol-admin .says2 b{color:var(--navy)}
.hol-admin .pvbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 8px}
.hol-admin .pvnav{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);border-radius:12px;padding:3px;background:#fff}
.hol-admin .step{width:32px;height:32px;border-radius:9px;border:none;background:none;font:700 18px/1 Inter,system-ui,sans-serif;color:var(--navy);cursor:pointer}
.hol-admin .step:hover{background:var(--teal-soft)}
.hol-admin .pvlab{min-width:150px;text-align:center;font-weight:700;color:var(--navy);font-size:14.5px}
.hol-admin select{height:36px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;font-size:14px;color:var(--navy);background:#fff;max-width:100%}
.hol-admin .say{font-size:14.5px;color:var(--ink);margin:4px 0 10px}
.hol-admin .chips{display:flex;gap:6px;flex-wrap:wrap}
.hol-admin .chip{border:1px solid var(--line);background:#fff;border-radius:99px;padding:5px 10px;font:inherit;font-size:12.5px;font-weight:600;color:var(--navy);cursor:pointer}
.hol-admin .chip.on{border-color:var(--teal);background:var(--teal-soft);color:var(--teal-600)}
.hol-admin .chip.off{color:var(--soft);text-decoration:line-through}
/* the list */
.hol-admin .hlist{border-top:1px solid var(--line);margin-top:4px}
.hol-admin .hrow{display:grid;grid-template-columns:84px 1fr auto auto;gap:14px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.hol-admin .hrow.off .thumb,.hol-admin .hrow.off .hn{opacity:.5}
.hol-admin .thumb{width:84px;height:56px;border-radius:10px;background:var(--canvas,#F4F6F8);overflow:hidden}
.hol-admin .hn b{display:block;color:var(--navy);font-size:14.5px}
.hol-admin .hn .d{font-size:13.5px;color:var(--ink);margin-top:2px}
.hol-admin .hn .u{font-size:12.5px;color:var(--soft);margin-top:1px}
.hol-admin .hn .tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
.hol-admin .btn.sm{padding:7px 11px;font-size:13px}
.hol-admin .edit{grid-column:1/-1;background:var(--canvas,#F4F6F8);border-radius:12px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end}
.hol-admin .edit label{display:grid;gap:4px;font-size:12px;font-weight:700;color:var(--soft);text-transform:uppercase;letter-spacing:.04em}
.hol-admin .edit .says{flex-basis:100%;font-size:14px;color:var(--ink)}
.hol-admin .edit .says.bad{color:var(--bad,#D7503A);font-weight:600}
.hol-admin .edit .acts{display:flex;gap:8px;flex-wrap:wrap}
.hol-admin .foot{font-size:12.5px;color:var(--soft)}
@media (max-width:760px){
  .hol-admin .two,.hol-admin .picks{grid-template-columns:1fr}
  .hol-admin .hrow{grid-template-columns:64px 1fr;gap:6px 12px}
  .hol-admin .thumb{width:64px;height:46px}
  .hol-admin .hrow .yn,.hol-admin .hrow .chd{grid-column:2;justify-self:start}
  .hol-admin .hrow .acts2{grid-column:2;display:flex;gap:14px;align-items:center}
  .hol-admin .sscene{width:130px;height:100px;margin:-8px -10px -8px auto}.hol-admin .sbody{min-height:96px}.hol-admin .scanvas{padding:4px 14px 10px}
  .hol-admin .sh1{font-size:18px}.hol-admin .sav{width:34px;height:34px;font-size:13px}.hol-admin .shi{gap:10px}
  .hol-admin .pvlab{min-width:0;flex:1}.hol-admin .pvnav{flex:1 1 100%}
  .hol-admin .edit label{flex:1 1 100%}.hol-admin .edit select{width:100%}
  .hol-admin .hcard{padding:16px}
}
.hol-admin .acts2{display:contents}
`;
  function css(){ if(!global.document || document.getElementById('hol-css')) return; const st=document.createElement('style'); st.id='hol-css'; st.textContent=CSS; document.head.appendChild(st); }

  /* ---------- on every page ---------- */
  let REC=null, STARTED=false, TRIES=0;
  function clearDeco(){
    document.querySelectorAll('.hol-deco').forEach(n=>n.remove());
    document.querySelectorAll('.hol-at').forEach(n=>n.classList.remove('hol-at'));
    const w=document.getElementById('whoami'); if(w && w.dataset.holGlow){ w.style.removeProperty('--g1'); w.style.removeProperty('--g2'); delete w.dataset.holGlow; }
  }
  function cur(){ return REC ? showing(today(), REC) : null; }
  /* Home's greeting on a holiday ("Happy Holidays"), or '' = Home's own "Good morning" */
  function greeting(){ const c=cur(); return c && REC.where.greet ? BY[c.key].greet : ''; }
  let LASTG='';
  /* a phone, a tablet, data saver on, or a computer with few cores: the light version */
  function lite(){ try{ const m=q=>!!(global.matchMedia && global.matchMedia(q).matches), c=global.navigator && navigator.connection, cores=global.navigator && navigator.hardwareConcurrency;
    return m('(max-width:700px)') || m('(pointer:coarse)') || !!(c && c.saveData) || (cores>0 && cores<=4); }catch(_){ return false; } }
  const REST_MS=12000;   /* the light version's house plays this long, then rests */
  let IO=null;
  function watch(n){ try{ if(!global.IntersectionObserver) return; IO=IO || new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('hol-off', !e.isIntersecting))); IO.observe(n); }catch(_){} }
  /* put back whatever the page drew over (the menu is redrawn when sign-in settles; Home redraws its greeting) */
  function ensure(){
    if(!REC || !global.document) return;
    const c=cur(), pv=previewDay(), root=document.documentElement, LITE=lite();
    root.classList.toggle('hol-lite', LITE);
    const g=greeting(); if(g!==LASTG){ LASTG=g; try{ document.dispatchEvent(new CustomEvent('ph-hol-greet', {detail:g})); }catch(_){} }
    if(c) root.setAttribute('data-holiday', c.key); else root.removeAttribute('data-holiday');
    if(!c && !pv){ if(document.querySelector('.hol-deco')) clearDeco(); return; }
    css();
    const sig=(c ? c.key+c.year : '-')+'|'+pv+'|'+JSON.stringify(REC.where);
    if(document.documentElement.dataset.holSig!==sig){ clearDeco(); document.documentElement.dataset.holSig=sig; }
    /* Home */
    const w=document.getElementById('whoami');
    if(c && REC.where.home && w && !w.querySelector('.hol-scene')){
      const d=document.createElement('div'); d.className='hol-scene hol-deco'; d.setAttribute('aria-hidden','true');
      d.innerHTML='<div class="artbox wide">'+sceneSVG(c.key, c.year, {vb:HOMEVB})+'</div><div class="artbox narrow">'+sceneSVG(c.key, c.year, {vb:NARROW})+'</div>';
      w.appendChild(d); watch(d);
      if(LITE) setTimeout(()=>d.classList.add('hol-rest'), REST_MS);
      const p=H[c.key].pal; w.style.setProperty('--g1', p[2]); w.style.setProperty('--g2', p[3]); w.dataset.holGlow='1';
    }
    /* the garland (and, in the sandbox, the preview's "Stop") at the top of the page's column */
    const wrap=document.querySelector('body > .wrap') || document.querySelector('.wrap');
    if(wrap && !wrap.querySelector(':scope > .hol-garland') && ((c && REC.where.garland) || pv)){
      const g=document.createElement('div'); g.className='hol-garland hol-deco'; g.setAttribute('aria-hidden', pv ? 'false' : 'true');
      /* a phone gets a garland as long as its screen (either way up), not 1800px of bulbs */
      const gw=LITE ? Math.min(1800, Math.ceil(Math.max(screen.width||0, screen.height||0, 480)/60)*60+60) : 1800;
      g.innerHTML='<div class="gl">'+(c && REC.where.garland ? garlandSVG(c.key, gw) : '')+'</div>'+
        (pv ? '<span class="hol-pv">Previewing '+nice(pv)+'<button type="button" data-hol-stop>Stop</button></span>' : '');
      const stop=g.querySelector('[data-hol-stop]'); if(stop) stop.addEventListener('click', ()=>{ setPreview(''); ensure(); document.dispatchEvent(new CustomEvent('ph-holidays')); });
      wrap.insertBefore(g, wrap.firstChild); watch(g);
    }
    /* the hat on the logo: the menu's and the phone header's */
    if(c && REC.where.hat) ['.ph-sidenav .ph-sb-brand', '.hdr .mark'].forEach(sel=>{ const host=document.querySelector(sel); if(!host || host.querySelector(':scope > .hol-hat')) return;
      const s=document.createElement('span'); s.className='hol-hat hol-deco'+hatCls(c.key); s.setAttribute('aria-hidden','true'); s.innerHTML=hatSVG(c.key);
      host.classList.add('hol-at'); host.appendChild(s); });
  }
  function paint(rec){ if(rec!==undefined) REC=clean(rec); if(global.document) document.documentElement.dataset.holSig=''; ensure(); }
  /* Started by user.js once we know who this is. Never during the loading screen. */
  function start(){
    if(STARTED || !global.document) return; STARTED=true;
    const go=()=>{
      if(document.documentElement.classList.contains('ph-loading') && TRIES++<200) return setTimeout(go, 150);
      const done=r=>{ paint(r); setInterval(()=>{ if(!document.hidden) ensure(); }, 2000); document.addEventListener('ph-identity', ()=>setTimeout(ensure, 50));
        const hid=()=>document.documentElement.classList.toggle('hol-hidden', !!document.hidden); hid(); document.addEventListener('visibilitychange', hid); };
      (global.PH_STORE ? global.PH_STORE.get(KEY) : Promise.resolve(null)).then(done, ()=>done(null));
    };
    go();
  }

  /* ================= ADMIN -> HOLIDAYS =================
     Plain questions with the answer showing (Cory 30/11: settings "kind of confusing" -> each card one question).
     ctx: {canEdit, who (the signed-in person's name, for "changed by"), paid(year) -> ['yyyy-mm-dd'] Payroll's paid days} */
  function mountAdmin(el, ctx){
    css(); el.__holCtx=ctx||{};
    const st=el.__hol || (el.__hol={rec:null, msg:'', bad:false, open:'', pv:{day:today(), key:''}, err:''});
    const C=()=>el.__holCtx||{}, can=()=>!!C().canEdit, live=isLiveSite();
    const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
    if(!el.__holWired){ el.__holWired=true; wire(); }
    if(!st.rec){ el.innerHTML='<div class="intro" data-hol-loading>Loading…</div>';
      const got=r=>{ st.rec=clean(r); if(el.querySelector('.hol-admin,[data-hol-loading]')) draw(); };
      (global.PH_STORE ? global.PH_STORE.get(KEY) : Promise.resolve(null)).then(got, ()=>got(null)); return; }
    draw();
    function yn(on, act, label){ return '<button type="button" class="yn'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'" data-act="'+act+'"'+(can()?'':' disabled')+'><span class="sw"></span>'+(on?'Yes':'No')+'</button>'; }
    function draw(){
      const R=st.rec, day=localToday(), now=showing(day, R);
      let h='<div class="hol-admin">';
      h+='<div class="intro">Home-Brace dresses up for the holidays: its little house beside the greeting on Home, Home’s greeting saying the holiday (“Happy Holidays, …” instead of “Good morning”), a garland across the top of every page and a hat on the logo (a mask for Mardi Gras). Everyone who signs in sees it. '+
        (can() ? 'You pick' : 'Admins pick')+' the days. Next year the days move with each holiday by themselves.</div>';
      h+='<div class="card hcard now"><span>'+(!R.on ? '<span class="pill">Off</span> Decorations are off. Nothing shows anywhere.' : now ? '<span class="pill live">Showing now</span> <b>'+esc(now.name)+'</b>, through '+esc(nice(now.ends))+'.' :
        (()=>{ const nx=HOLIDAYS.map(x=>upcoming(x.k,R,day)).filter((w,i)=>setting(R,HOLIDAYS[i].k).on).sort((a,b)=>a.starts<b.starts?-1:1)[0]; return 'Nothing is showing today.'+(nx ? ' Next: <b>'+esc(nx.name)+'</b>, from '+esc(nice(nx.starts))+'.' : ''); })())+'</span>'+
        (st.msg ? '<span class="msg'+(st.bad?' bad':'')+'" role="status">'+esc(st.msg)+'</span>' : '')+'</div>';
      /* preview: a small Home-Brace - the header with the logo, the garland, the greeting and the house - for any day.
         The day moves with ‹ › (a day) and « » (a week), or a holiday's own chip: no typed date box (a computer set to
         another region shows those day-first - TW Ops had to fix that). */
      const pv=st.pv, pvShow=pv.key ? windows(pv.key, setting(R,pv.key), pv.day).find(w=>w.starts<=pv.day && pv.day<=w.ends) || {key:pv.key, name:BY[pv.key].n, year:+pv.day.slice(0,4)} : showing(pv.day, R);
      const forced=pv.key ? (!R.on ? ' — decorations are off, so it won’t show' : !setting(R,pv.key).on ? ' — switched to No below, so it won’t show' : showing(pv.day,R) && showing(pv.day,R).key!==pv.key ? ' — '+showing(pv.day,R).name+' shows that day instead' : '') : '';
      const every=previewDay(), P=pvShow && R.where.home ? H[pvShow.key].pal : null;
      const who=String(C().who||'').trim().split(/\s+/).filter(Boolean), first=who[0]||'', ini=(who.length ? who[0][0]+(who.length>1 ? who[who.length-1][0] : '') : '').toUpperCase();
      const hello=(pvShow && R.where.greet ? BY[pvShow.key].greet : 'Good morning')+(first ? ', '+first : '');
      h+='<div class="card hcard"><h2>Preview any day</h2><div class="sub">What Home-Brace looks like on a day. Only you see this.</div>'+
        '<div class="stage"><div class="shead"><span class="slogo"><img src="../assets/logo-mark.png?v=2" alt="">'+(pvShow && R.where.hat ? '<span class="hol-hat'+hatCls(pvShow.key)+'">'+hatSVG(pvShow.key)+'</span>' : '')+'</span><span class="sbrand">Home-<i>Brace</i></span></div>'+
        '<div class="scanvas"'+(P ? ' style="--g1:'+P[2]+';--g2:'+P[3]+'"' : '')+'>'+'<div class="sgar">'+(pvShow && R.where.garland ? garlandSVG(pvShow.key, 1400) : '')+'</div>'+
        '<div class="sbody"><div class="shi"><span class="sav" aria-hidden="true">'+esc(ini)+'</span><b class="sh1">'+esc(hello)+'</b></div>'+
        (pvShow && R.where.home ? '<div class="sscene">'+sceneSVG(pvShow.key, pvShow.year, {vb:HOMEVB})+'</div>' : '')+'</div></div></div>'+
        '<div class="pvbar"><div class="pvnav" role="group" aria-label="Day to preview"><button type="button" class="step" data-act="pvstep" data-n="-7" aria-label="A week before">«</button><button type="button" class="step" data-act="pvstep" data-n="-1" aria-label="The day before">‹</button>'+
        '<span class="pvlab" aria-live="polite">'+esc(nice(pv.day))+'</span><button type="button" class="step" data-act="pvstep" data-n="1" aria-label="The day after">›</button><button type="button" class="step" data-act="pvstep" data-n="7" aria-label="A week after">»</button></div>'+
        (pv.day!==localToday() || pv.key ? '<button type="button" class="btn ghost sm" data-act="pvtoday">Today</button>' : '')+
        (live ? '' : every ? '<button type="button" class="btn sm" data-act="pvstop">Stop showing it on every page</button>' : '<button type="button" class="btn ghost sm" data-act="pvall">See this day on every page</button>')+'</div>'+
        '<div class="say">'+(pvShow ? 'On <b>'+esc(nice(pv.day))+'</b>: '+esc(pvShow.name)+esc(forced)+'.' : 'On <b>'+esc(nice(pv.day))+'</b> nothing shows.')+
        (every && !live ? ' <span class="pill chg">This tab shows '+esc(nice(every))+' on every page (sandbox)</span>' : '')+'</div>'+
        '<div class="chips" role="group" aria-label="Jump to a holiday">'+HOLIDAYS.map(x=>{ const w=upcoming(x.k,R,day); const on=setting(R,x.k).on;
          return '<button type="button" class="chip'+(pvShow && pvShow.key===x.k ? ' on' : '')+(on && R.on ? '' : ' off')+'" data-act="pvkey" data-k="'+x.k+'" data-d="'+(w.day>=w.starts && w.day<=w.ends ? w.day : w.starts)+'">'+esc(x.n)+'</button>'; }).join('')+'</div></div>';
      /* the two questions */
      const pick=(on,act,t,d)=>'<button type="button" class="pick'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-act="'+act+'"'+(can()?'':' disabled')+'><span class="dot" aria-hidden="true"></span><span><b>'+t+'</b><small>'+d+'</small></span></button>';
      h+='<div class="two"><div class="card hcard"><h2>Does Home-Brace dress up for holidays?</h2><div class="sub">For everyone, on every page.</div><div class="picks" role="radiogroup" aria-label="Does Home-Brace dress up for holidays">'+
        pick(R.on,'on1','Yes, on the days below','Each holiday that says Yes, on its days.')+pick(!R.on,'on0','No, never','Nothing shows, whatever the list says.')+'</div></div>';
      h+='<div class="card hcard"><h2>Where do the decorations show?</h2><div class="sub">On a holiday, for everyone.</div><div class="where">'+
        [['greet','Home’s greeting says the holiday','“Happy Holidays, …” instead of “Good morning”'],['home','The little house beside the greeting on Home','Home’s glow takes the holiday’s colours too'],['garland','A garland across the top of every page','The braces wire from the logo, with the holiday hanging from it'],['hat','A hat on the Home-Brace logo','A mask for Mardi Gras. The logo itself never changes']]
        .map(([k,t,d])=>'<div class="wr"><span>'+t+'<small>'+d+'</small></span>'+yn(R.where[k],'where:'+k,t)+'</div>').join('')+'</div></div></div>';
      /* the list */
      const rows=HOLIDAYS.map(x=>({x, set:setting(R,x.k), w:upcoming(x.k,R,day)})).sort((a,b)=>a.w.starts<b.w.starts?-1:a.w.starts>b.w.starts?1:a.w.ends<b.w.ends?-1:1);
      const paid=C().paid || (()=>[]);
      h+='<div class="card hcard"><h2>Which holidays, and on which days?</h2><div class="sub">In the order they come up. When two overlap, the holiday whose day comes first shows (Mardi Gras, then Valentine’s Day). A holiday also shows over a whole week or month (St. Patrick’s Day over Orthodontic Health Month).</div><div class="hlist">';
      rows.forEach(({x,set,w})=>{
        const usual=windows(x.k,{s:x.s,e:x.e},day).find(u=>u.year===w.year), isNow=now && now.key===x.k, isPaid=paid(w.year).indexOf(w.day)>=0;
        h+='<div class="hrow'+(set.on?'':' off')+'" id="hol-'+x.k+'"><div class="thumb" aria-hidden="true">'+sceneSVG(x.k, w.year, {vb:THUMB, still:true})+'</div>'+
          '<div class="hn"><b>'+esc(x.n)+'</b><div class="d">'+(set.on ? 'Shows ' : 'Off. Would show ')+esc(span(w.starts,w.ends))+'</div>'+
          '<div class="says2">Home says <b>“'+esc(x.greet)+', …”</b></div>'+
          '<div class="u">'+(set.changed ? 'Usual days: '+esc(x.usual)+(x.moves ? ' ('+esc(span(usual.starts,usual.ends))+')' : '') : 'The usual days'+(x.moves ? ' ('+esc((/^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day/.test(x.usual) ? x.usual : x.usual.charAt(0).toLowerCase()+x.usual.slice(1)))+')' : ''))+'</div>'+
          ((isNow || isPaid || set.changed) ? '<div class="tags">'+(isNow ? '<span class="pill live">Showing now</span>' : '')+(isPaid ? '<span class="pill paid">Paid holiday in Payroll</span>' : '')+(set.changed ? '<span class="pill chg">Days changed</span>' : '')+'</div>' : '')+'</div>'+
          '<div class="acts2">'+yn(set.on,'hon:'+x.k,x.n+': show it')+(can() ? '<button type="button" class="btn ghost sm chd" data-act="open:'+x.k+'">'+(st.open===x.k ? 'Close' : 'Change days')+'</button>' : '')+'</div>';
        if(st.open===x.k && can()){ const a=anchor(x.k,w.year);
          /* a list of days (6 weeks either side of the holiday), never a typed date box */
          const opts=sel=>{ let o=''; for(let n=-REACH;n<=REACH;n++){ const d=iso(addDays(fromISO(a),n)); o+='<option value="'+d+'"'+(d===sel?' selected':'')+'>'+esc(nice(d))+(n===0 ? ' · '+esc(x.n) : '')+'</option>'; } return o; };
          h+='<div class="edit" data-k="'+x.k+'" data-y="'+w.year+'"><label>First day<select data-f>'+opts(w.starts)+'</select></label><label>Last day<select data-l>'+opts(w.ends)+'</select></label>'+
            '<div class="acts"><button type="button" class="btn sm" data-act="days:'+x.k+'">Save</button>'+(set.changed ? '<button type="button" class="btn ghost sm" data-act="usual:'+x.k+'">Back to the usual days</button>' : '')+'<button type="button" class="btn ghost sm" data-act="open:">Cancel</button></div>'+
            '<div class="says'+(st.err?' bad':'')+'" data-says>'+esc(st.err || (set.on ? 'Shows ' : 'Off. Would show ')+span(w.starts,w.ends)+'. Next year the same days, counted from '+x.n+'.')+'</div></div>'; }
        h+='</div>'; });
      h+='</div></div>';
      h+='<div class="foot">'+(R.by ? 'Last changed by '+esc(R.by)+(R.at ? ', '+esc(nice(R.at.slice(0,10)))+'.' : '.') : 'Nothing changed yet: every holiday shows on its usual days.')+(can() ? '' : ' Only admins change these.')+'</div>';
      h+='</div>';
      el.innerHTML=h;
    }
    function save(mut){
      if(!can()) return;
      const local=clean(st.rec); mut(local); st.rec=clean(local); st.msg='Saving…'; st.bad=false; draw();
      const who=C().who||'';
      const go=global.PH_STORE ? global.PH_STORE.update(KEY, cur=>{ const m=clean(cur); mut(m); const out=clean(m); if(who) out.by=who; out.at=new Date().toISOString(); return out; }) : Promise.resolve({value:local});
      go.then(r=>{ if(r && (r.error || r.blocked)){ st.msg='Not saved — '+(r.why || r.error || 'try again'); st.bad=true; }
          else { st.rec=clean((r && r.value) || local); st.msg='Saved ✓'; paint(st.rec); }
          draw(); },
        ()=>{ st.msg='Not saved — try again'; st.bad=true; draw(); });
    }
    function wire(){
    el.addEventListener('click', e=>{
      const b=e.target.closest('.hol-admin [data-act]'); if(!b || !el.contains(b) || b.disabled) return;
      const act=b.dataset.act, [a, arg]=act.split(':');
      if(a==='pvstep'){ st.pv.day=iso(addDays(fromISO(st.pv.day)||fromISO(localToday()), +b.dataset.n)); st.pv.key=''; return draw(); }
      if(a==='pvtoday'){ st.pv={day:localToday(), key:''}; return draw(); }
      if(a==='pvkey'){ st.pv={day:b.dataset.d, key:b.dataset.k}; return draw(); }
      if(a==='pvall'){ setPreview(st.pv.day); paint(); return draw(); }
      if(a==='pvstop'){ setPreview(''); paint(); return draw(); }
      if(a==='on1' || a==='on0'){ const v=a==='on1'; if(st.rec.on===v) return; return save(m=>{ m.on=v; }); }
      if(a==='where'){ const v=!st.rec.where[arg]; return save(m=>{ m.where[arg]=v; }); }
      if(a==='hon'){ const v=!setting(st.rec,arg).on; return save(m=>{ const x=m.h[arg]||(m.h[arg]={}); if(v) delete x.on; else x.on=false; }); }
      if(a==='open'){ st.open=st.open===arg ? '' : arg; st.err=''; draw(); const f=el.querySelector('.edit [data-f]'); if(f) f.focus(); return; }
      if(a==='usual'){ st.open=''; return save(m=>{ const x=m.h[arg]; if(x){ delete x.s; delete x.e; } }); }
      if(a==='days'){ const box=b.closest('.edit'), r=daysFor(arg, +box.dataset.y, box.querySelector('[data-f]').value, box.querySelector('[data-l]').value);
        if(r.err){ st.err=r.err; return draw(); }
        st.open=''; st.err=''; return save(m=>{ const x=m.h[arg]||(m.h[arg]={}); x.s=r.s; x.e=r.e; }); }
    });
    el.addEventListener('change', e=>{
      const t=e.target; if(!el.contains(t) || !t.closest('.hol-admin')) return;
      const box=t.closest('.edit'); if(box){ const r=daysFor(box.dataset.k, +box.dataset.y, box.querySelector('[data-f]').value, box.querySelector('[data-l]').value), says=box.querySelector('[data-says]');
        if(says){ says.classList.toggle('bad', !!r.err); says.textContent=r.err || 'Shows '+span(iso(addDays(fromISO(anchor(box.dataset.k,+box.dataset.y)),r.s)), iso(addDays(fromISO(anchor(box.dataset.k,+box.dataset.y)),r.e)))+'. Next year the same days, counted from '+BY[box.dataset.k].n+'.'; } }
    });
    document.addEventListener('ph-holidays', ()=>{ if(el.querySelector('.hol-admin')) draw(); });
    }
  }

  const api={KEY, REACH, HOLIDAYS, BY, greeting, nth, last, easter, anchor, clean, setting, windows, showing, upcoming, daysFor, nice, span, today, localToday, previewDay, setPreview,
    sceneSVG, hatSVG, garlandSVG, start, paint, ensure, mountAdmin, H, HATS, iso, fromISO};
  global.PH_HOL=api;
  if(typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window!=='undefined' ? window : globalThis);
