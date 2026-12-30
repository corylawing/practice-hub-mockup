/* WIDER ON A COMPUTER, AND A REAL FUNNEL (Cory 30/12/2026: "on every app on desktop we are missing real estate. The screens on
   desktop can be wider"; "make funnel ... more a funnel and have that dashboard tile one be at the top"). */
const fs=require('fs'), path=require('path'), vm=require('vm');
const V1=path.join(__dirname,'..','v1'), read=f=>fs.readFileSync(path.join(V1,f),'utf8');
const ok=[], bad=[]; const t=(n,f)=>{ let r=false; try{ r=!!f(); }catch(e){ n+=' ('+e.message+')'; } (r?ok:bad).push(n); };

/* ---------- every page of the app shares one width ---------- */
{
  const LAB=['datepick-demo.html'];                                   // a test page, not one of the app's
  const pages=fs.readdirSync(V1).filter(f=>/\.html$/.test(f) && LAB.indexOf(f)<0 && /class="v1nav"/.test(read(f)));
  const w=f=>(read(f).match(/--maxw: ?(\d+)px/)||[])[1];
  t('there are pages to check', ()=>pages.length>=15);
  pages.forEach(f=>t(f+' uses the full computer width (1760, one width for every page)', ()=>w(f)==='1760'));
  t('Documents and Vendors put two in a row on a wide screen; an open folder takes the whole row', ()=>
    /min-width:1400px\)\{ \.folders\{display:grid/.test(read('documents.html')) && /\.folder\.open\{grid-column:1 \/ -1\}/.test(read('documents.html')) && /min-width:1400px\)\{ \.list:has\(> \.co\)\{display:grid/.test(read('vendors.html')));
  t('Payroll: "Worth a second look" reads in two columns, a kind is never split', ()=>/\.flags:has\(> \.fgrp \+ \.fgrp\)\{display:block;columns:2/.test(read('payroll.html')) && /\.fgrp\{break-inside:avoid/.test(read('payroll.html')));
  t('Home: the tasks sit beside the updates only when there are tasks', ()=>/\.hcols:has\(\.hcol > :not\(\[hidden\]\)\)/.test(read('home.html')) && /class="hcol"><div id="tasks" hidden><\/div>\s*<div id="objs" hidden><\/div><\/div>\s*<div class="updates" id="updates">/.test(read('home.html')));
}

/* ---------- the funnel ---------- */
{
  const tc=read('tc.html'), v=tc.slice(tc.indexOf('function viewNumbers('));
  t('Numbers: the funnel is the first tile, above "Are we on target?", and only there', ()=>v.indexOf('h+=funnelCard()')>0 && v.indexOf('h+=funnelCard()')<v.indexOf('<h2>Are we on target?') && tc.split('h+=funnelCard()').length===2);
  const win={}; const c={window:win, document:{}, console, Math, Number, String, isFinite, Date}; win.window=win; vm.createContext(c);
  vm.runInContext(read('funnel.js'), c);
  const src=tc.slice(tc.indexOf('  const fnN='), tc.indexOf('  /* one line: a name (office or month)'));
  vm.runInContext('var PH_FUNNEL=window.PH_FUNNEL, esc=x=>String(x), pct=x=>x==null?"-":Math.round(x*100)+"%";'+src.replace('const fnN','var fnN')+';this.f=fnShape;', c);
  const bands=h=>[...h.matchAll(/class="fnband (\w+)" style="--a:([\d.]+)%;--b:([\d.]+)%"><b>([^<]*)</g)].map(m=>({k:m[1], a:+m[2], b:+m[3], v:m[4]}));
  const T={leads:200, booked:80, won:30, sched:300, kept:240, starts:120, lc:.4, ls:.15}, h=c.f(T, true, false), B=bands(h);
  t('two funnels of three steps, every number on its own band', ()=>B.map(b=>b.k+b.v).join()==='leads200,booked80,won30,sched300,kept240,starts120');
  t('each band starts as wide as its share and ends where the next one starts, so the sides run on like a funnel', ()=>B[0].a===100 && B[0].b===B[1].a && B[1].a===40 && B[1].b===B[2].a && B[2].a===15 && B[2].b<B[2].a && B[3].b===B[4].a && B[4].b===B[5].a);
  t('a band never widens on the way down, even when more start than were booked', ()=>bands(c.f(Object.assign({}, T, {booked:20, won:50}), true, false)).every(b=>b.b<=b.a));
  t('a month of zeros still draws, nothing is NaN', ()=>{ const z=c.f({leads:0, booked:0, won:0, sched:0, kept:0, starts:0}, true, false); return bands(z).length===6 && !/NaN|undefined/.test(z); });
  t('no leads from Practice Beacon: it says so in words, and the other funnel is there', ()=>{ const n=c.f(Object.assign({}, T, {leads:null, booked:null, won:null}), true, false); return /class="fnwait"/.test(n) && /Not in Practice Beacon/.test(n) && bands(n).length===3; });
  t('a very thin band is never thinner than its number (phone too)', ()=>/clip-path:polygon\(calc\(50% - max\(var\(--a\) \/ 2, 30px\)\)/.test(tc));
  t('the step is named in words beside its band, and read out', ()=>/<span class="fnl">Booked a consult<\/span>/.test(h) && /aria-label="New leads 200, booked a consult 80, started treatment 30"/.test(h));
}
bad.forEach(n=>console.log('  FAIL '+n)); console.log(ok.length+' passed, '+bad.length+' failed'); process.exit(bad.length?1:0);
