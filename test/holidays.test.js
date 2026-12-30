/* HOLIDAY DECORATIONS (02/12/2026, sandbox) - Home-Brace dresses up for the holidays, controlled in Admin -> Holidays.
       node test/holidays.test.js
   Cory: "look at the holiday animation and everything I added to TW Ops. Can we mockup a way to do that for Home Brace?
   Plus holiday section just like TW Ops to control it. Home-Brace is American as well so it should have the same
   holidays." And: "on phone we have to be careful about the animation not slowing it down". */
const fs=require('fs'), path=require('path');
const P=require(path.join(__dirname,'..','v1','holidays.js'));
const read=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const J=read('holidays.js'), U=read('user.js'), A=read('admin.html');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const on=d=>{ const s=P.showing(d, null); return s ? s.key : null; };

/* the holidays: TW Ops' 13, worked out for any year */
t('the same 13 holidays as TW Ops, plus Mardi Gras, in calendar order', P.HOLIDAYS.map(h=>h.k).join(',')==='newyear,mardi,valentine,ortho,darw,stpat,easter,memorial,july4,labor,halloween,veterans,thanks,season');
t('Easter by its rule (2026 Apr 5, 2027 Mar 28, 2028 Apr 16)', P.anchor('easter',2026)==='2026-04-05' && P.anchor('easter',2027)==='2027-03-28' && P.anchor('easter',2028)==='2028-04-16');
t('Thanksgiving = 4th Thursday of November (2026 Nov 26, 2027 Nov 25)', P.anchor('thanks',2026)==='2026-11-26' && P.anchor('thanks',2027)==='2027-11-25');
t('Memorial Day = last Monday of May, Labor Day = first Monday of September', P.anchor('memorial',2026)==='2026-05-25' && P.anchor('memorial',2027)==='2027-05-31' && P.anchor('labor',2026)==='2026-09-07' && P.anchor('labor',2027)==='2027-09-06');
t('Dental Assistants Recognition Week starts the first Sunday of March', P.anchor('darw',2026)==='2026-03-01' && P.anchor('darw',2027)==='2027-03-07');
t('no list of years to keep up to date: every holiday has a date in 2026-2040', [...Array(15)].every((_,i)=>P.HOLIDAYS.every(h=>/^\d{4}-\d{2}-\d{2}$/.test(P.anchor(h.k,2026+i)))));

/* which one shows on a day */
t('today (Dec 2, 2026): Christmas and the holiday season', on('2026-12-02')==='season');
t('Dec 31, 2026 is next year’s New Year’s Day', on('2026-12-31')==='newyear' && P.showing('2026-12-31',null).year===2027);
t('Halloween week, Independence Day, Thanksgiving week to the Friday after', on('2026-10-31')==='halloween' && on('2026-07-04')==='july4' && on('2026-11-27')==='thanks' && on('2026-11-23')==='thanks');
t('quiet days show nothing', on('2026-11-28')===null && on('2026-11-01')===null && on('2026-08-15')===null);
t('when two overlap, the one that started last shows (St. Patrick’s, DA Week, Easter inside Orthodontic Health Month)', on('2027-03-15')==='stpat' && on('2027-03-10')==='darw' && on('2027-03-25')==='easter' && on('2027-03-02')==='ortho');

/* the settings: one small record, only what changed */
t('nothing saved = everything on, everywhere, the usual days', JSON.stringify(P.clean(null))==='{"v":1,"on":true,"where":{"home":true,"garland":true,"hat":true,"greet":true},"h":{}}');
const dirty={on:true, where:{garland:false}, h:{thanks:{s:-7,e:1}, season:{s:-24,e:1}, nope:{on:false}, halloween:{s:-60,e:0}, labor:{s:0,e:-1}, july4:{on:false, s:'x'}}, by:'An admin', at:'2026-12-02T10:00:00Z', extra:1};
const C=P.clean(dirty);
t('the record keeps only real changes: unknown holidays, days beyond 6 weeks, a last day before the first and "the usual days" are dropped',
  JSON.stringify(C.h)==='{"thanks":{"s":-7,"e":1},"july4":{"on":false}}' && C.where.garland===false && C.where.home===true && C.by==='An admin' && C.extra===undefined);
t('changed days are kept counted from the holiday, so next year they move with it', (()=>{ const w=P.upcoming('thanks', C, '2027-01-10'); return w.starts==='2027-11-18' && w.ends==='2027-11-26'; })());
t('a holiday switched off: the other one shows', P.showing('2027-03-15', {h:{stpat:{on:false}}}).key==='ortho');
t('"No, never": nothing shows, whatever the list says', P.showing('2026-12-25', {on:false})===null);
t('changing the days: the last day can’t be before the first; within 6 weeks of the holiday; else the offsets',
  !!P.daysFor('season',2026,'2026-12-20','2026-12-10').err && !!P.daysFor('season',2026,'2026-10-01','2026-12-26').err && !!P.daysFor('season',2026,'','2026-12-26').err &&
  JSON.stringify(P.daysFor('season',2026,'2026-12-11','2026-12-26'))==='{"s":-14,"e":1}');
t('the words read like a person wrote them', P.nice('2026-12-02')==='Wed, Dec 2, 2026' && P.span('2026-12-01','2026-12-26')==='Tue, Dec 1 to Sat, Dec 26, 2026' && P.span('2026-12-30','2027-01-02')==='Wed, Dec 30, 2026 to Sat, Jan 2, 2027');

/* the art: every holiday, every year, clean */
const strip=s=>s.replace(/hz\d+-/g,'hz-');
let artOk=true, artWhy='';
for(const h of P.HOLIDAYS) for(let y=2026;y<=2032;y++){
  const sc=P.sceneSVG(h.k,y,{}), ha=P.hatSVG(h.k), ga=P.garlandSVG(h.k,1800);
  for(const [nm,s] of [['scene',sc],['hat',ha],['garland',ga]]){
    if(!s || /NaN|undefined|null|\[object/.test(s) || (s.match(/<svg/g)||[]).length!==(s.match(/<\/svg>/g)||[]).length){ artOk=false; artWhy=h.k+' '+y+' '+nm; } } }
t('every holiday’s house, hat and garland draws cleanly for 2026-2032 (no NaN/undefined)'+(artWhy?' - '+artWhy:''), artOk);
t('the same picture every time (no random snow jumping between visits)', P.HOLIDAYS.every(h=>strip(P.sceneSVG(h.k,2026,{}))===strip(P.sceneSVG(h.k,2026,{}))));
const used=new Set(); P.HOLIDAYS.forEach(h=>{ [P.sceneSVG(h.k,2026,{}),P.hatSVG(h.k),P.garlandSVG(h.k)].join('').replace(/class="(a-[a-z]+)/g,(_,c)=>used.add(c)); });
t('every moving part has its animation defined', [...used].every(c=>J.includes('.hol-fx .'+c+'{animation:') && J.includes('@keyframes '+c+'{')));
t('Admin’s small pictures stand still', !/hol-fx/.test(P.sceneSVG('season',2026,{still:true})));

/* never in the way */
t('decorations never take a click', /\.hol-deco,\.hol-deco \*\{pointer-events:none\}/.test(J));
t('still for anyone whose device asks for less motion', /@media \(prefers-reduced-motion:reduce\)\{\.hol-fx \*\{animation:none!important\}\}/.test(J));
t('not printed', /@media print\{\.hol-deco\{display:none!important\}\}/.test(J));
t('never during the loading screen', /classList\.contains\('ph-loading'\)/.test(J));
t('the garland and the house take their own room (in the page column, beside the greeting) - nothing floats over the page', !/position:fixed/.test(J) && /wrap\.insertBefore\(g, wrap\.firstChild\)/.test(J) && /w\.appendChild\(d\)/.test(J));

/* phones: light (Cory 02/12) */
t('phone, tablet, data saver or a slow computer = the light version', /m\('\(max-width:700px\)'\) \|\| m\('\(pointer:coarse\)'\) \|\| !!\(c && c\.saveData\)/.test(J) && /root\.classList\.toggle\('hol-lite', LITE\)/.test(J));
t('…the garland and the hat stand still, half the falling things are left out', /html\.hol-lite \.hol-garland \*,html\.hol-lite \.hol-hat \*\{animation:none!important\}/.test(J) && /html\.hol-lite \.hol-deco \.x2\{display:none\}/.test(J) &&
  (P.sceneSVG('season',2026,{}).match(/a-fall x2/g)||[]).length===8);
t('…the house plays a few seconds, then rests', /const REST_MS=(\d+)/.test(J) && +/const REST_MS=(\d+)/.exec(J)[1]<=15000 && /if\(LITE\) setTimeout\(\(\)=>d\.classList\.add\('hol-rest'\), REST_MS\)/.test(J));
t('…and a garland as long as the screen, not 1800px of bulbs', /const gw=LITE \? Math\.min\(1800,/.test(J));
t('everywhere: stops when off screen or the tab is hidden; repaints only inside its own box', /IntersectionObserver/.test(J) && /classList\.toggle\('hol-off'/.test(J) && /'visibilitychange', hid/.test(J) &&
  /\.hol-rest \*,\.hol-off \*,html\.hol-hidden \.hol-deco \*\{animation-play-state:paused!important\}/.test(J) && /contain:strict/.test(J) && /if\(!document\.hidden\) ensure\(\)/.test(J));

/* switched on in the sandbox only; started by user.js */
t('user.js: on for everyone since Cory said "deploy" (HOL_LIVE=true; false = sandbox only)', /const HOL_LIVE=true;/.test(U) && /function holOn\(\)\{ return env\(\)!=='live' \|\| HOL_LIVE; \}/.test(U));
t('user.js: loads holidays.js with the page’s own cache stamp, not on sign-in pages, and on the live site only once signed in', /new URL\('holidays\.js'\+/.test(U) && /auth\|connect\|restore/.test(U) && /env\(\)==='live' && \(!window\.PH_AUTH \|\| !PROFILE\)/.test(U));
t('the sandbox preview never reaches the live site', /function previewDay\(\)\{ if\(isLiveSite\(\)\) return '';/.test(J) && /!isLiveSite\(\)\) global\.sessionStorage\.setItem/.test(J));

/* Admin -> Holidays */
t('Admin has a Holidays tab (#holidays), hidden while it is switched off', /data-t="hol" onclick="AD\.tab\('hol'\)">Holidays</.test(A) && /holTabGone\(\)/.test(A) && /t==='hol'\?'#holidays'/.test(A));
t('only admins change it', /canEdit:PH\.isAdmin\(me\)/.test(A) && /can=\(\)=>!!C\(\)\.canEdit/.test(J) && /function save\(mut\)\{\s+if\(!can\(\)\) return;/.test(J));
t('Payroll’s paid holidays are marked (one list of paid days, Payroll’s)', /PAYRULES\.withEdits\(PAYRULES\.holidaysFor\(y\), HOL_PAY\.ed\)/.test(A) && /Paid holiday in Payroll/.test(J));
t('every change reads the shared copy first and changes one thing (two admins never undo each other)', /PH_STORE\.update\(KEY, ?cur=>/.test(J));
t('plain questions with the answer showing', /Does Home-Brace dress up for holidays\?/.test(J) && /Where do the decorations show\?/.test(J) && /Which holidays, and on which days\?/.test(J) && /\(on\?'Yes':'No'\)/.test(J));
t('no typed date boxes (a computer set to another region shows them day-first): arrows and day lists', !/type="date"|type=date|type="month"/.test(J) && /data-act="pvstep" data-n="-1"/.test(J) && /<select data-f>/.test(J) && /<select data-l>/.test(J));
t('no one’s name on screen (the "changed by" is whoever saved it)', !/Cory|Heather|Lawing/.test(J.replace(/\/\*[\s\S]*?\*\//g,'')));

/* Cory 02/12 after the first look: "The hat is off of the logo to the wrong side"; "the house can be a bit bolder" */
t('the hat sits on the logo’s top-right, tipped right (menu and phone header)', /\.hol-hat\{position:absolute;width:26px;height:21px;z-index:2;transform:rotate\(16deg\)\}/.test(J) &&
  /\.ph-sb-brand>\.hol-hat\{left:2\dpx;/.test(J) && /\.hdr \.mark>\.hol-hat\{left:1\dpx;/.test(J));
t('the house is outlined, its roof has a darker rim, the braces wire is dark enough to read', (()=>{ const h=P.sceneSVG('labor',2027,{}); return /stroke="#1E3F5E" stroke-opacity="\.5" stroke-width="1\.1"/.test(h) && /fill="#0B6F6A" stroke="#0B6F6A" stroke-width="7\.6"/.test(h) && /stroke="#A9B8C0" stroke-width="1\.5"/.test(h); })());
t('Home’s round initial stays round on a phone (it was squeezed into an oval)', /\.whoami \.av\{flex:none;/.test(read('home.html')));
/* Cory 02/12: "Shouldn't it have a message for each holiday? So they know what the celebration is? If its religious like
   Christmas it can just say Happy Holidays" - then: "the Good morning, Working late, etc should change with the right wording
   and not the house" */
const GR=Object.fromEntries(P.HOLIDAYS.map(h=>[h.k,h.greet]));
t('every holiday has its greeting', P.HOLIDAYS.every(h=>typeof h.greet==='string' && h.greet.length>5 && !/[!?.]$/.test(h.greet)));
t('the religious ones say it for everyone: Christmas season "Happy Holidays", Easter "Happy Spring"', GR.season==='Happy Holidays' && GR.easter==='Happy Spring' && !/Christmas|Easter/.test(GR.season+GR.easter));
t('…the rest name the celebration', GR.thanks==='Happy Thanksgiving' && GR.halloween==='Happy Halloween' && GR.july4==='Happy Fourth of July' && GR.newyear==='Happy New Year' && /Dental Assistants/.test(GR.darw) && /Memorial Day/.test(GR.memorial));
const HOME=read('home.html');
t('Home’s greeting says it instead of "Good morning" / "Working late?" (with the person’s name), and redraws when the holiday arrives',
  /el\('who_name'\)\.textContent=hol \? hol\+\(nm\?', '\+nm:''\) : dp==='late'/.test(HOME) && /PH_HOL\.greeting\(\)/.test(HOME) && /addEventListener\('ph-hol-greet'/.test(HOME) && /dispatchEvent\(new CustomEvent\('ph-hol-greet'/.test(J));
t('…the house carries no words', !/hol-say|sayHTML/.test(J));
t('…an admin can switch the greeting off (Where do the decorations show?)', /\['greet','Home’s greeting says the holiday'/.test(J) && /greet:w\.greet!==false/.test(J) && /function greeting\(\)\{ const c=cur\(\); return c && REC\.where\.greet \?/.test(J));
t('the preview is Home as it will look: your initials and first name, the holiday greeting, Home’s glow breathing (never mixed into brown)',
  /const hello=\(pvShow && R\.where\.greet \? BY\[pvShow\.key\]\.greet : 'Good morning'\)/.test(J) && /@keyframes hpv-a\{0%,100%\{opacity:1\}50%\{opacity:\.45\}\}@keyframes hpv-b\{0%,100%\{opacity:\.1\}50%\{opacity:1\}\}/.test(J));
/* THE GARLAND REDONE (02/12/2026, Cory: "Its quite light and easily missed"; "I would redo all the garlands for each holiday") */
{
  const gs=P.HOLIDAYS.map(h=>[h.k, P.garlandSVG(h.k,1800)]);
  t('every holiday has its own new garland: 46px tall, the darker thicker wire, a bracket at every dip wearing the holiday’s tie colours',
    gs.every(([k,s])=>/height="46" viewBox="0 0 1800 46"/.test(s) && /stroke="#4A5F6E" stroke-width="2.4"/.test(s) && (s.match(/rx="4\.4" fill="none" stroke="/g)||[]).length===Math.ceil(1800/64)+1) &&
    /stroke="#D9473B" stroke-width="2\.4"/.test(P.garlandSVG('season',300)) && /stroke="#2C7A49" stroke-width="2\.4"/.test(P.garlandSVG('season',300)));
  t('…the ornaments stay full colour (no more fading to 45%); a light’s glow rests soft where nothing moves', gs.every(([k,s])=>!/a-chase/.test(s)) && /opacity="\.26" class="a-halo"/.test(P.garlandSVG('season',300)));
  t('…every holiday’s garland differs from the others', new Set(gs.map(([k,s])=>s)).size===gs.length);
  t('…the strip is 46px on the page and in Admin’s preview', /\.hol-garland\{display:flex;align-items:flex-start;gap:10px;height:46px;/.test(J) && /\.hol-garland \.gl\{flex:1;min-width:0;overflow:hidden;height:46px\}/.test(J) && /\.hol-admin \.sgar\{position:relative;height:46px;/.test(J));
  t('…a swaying ornament never carries its own position (the animation would wipe it out)', gs.every(([k,s])=>!/<g transform="[^"]*" class="a-(sway|wave)"/.test(s)));
}
/* MARDI GRAS (30/12/2026, Jessica via Cory: "the icon not having a hat but having a mask"; "Also the banner and house inside
   the app too like the rest of the dress ups") */
{
  const days=['2025-03-04','2026-02-17','2027-02-09','2028-02-29','2029-02-13','2030-03-05','2032-02-10'];
  t('Mardi Gras = 47 days before Easter, always a Tuesday (2025-2032 as the calendars print it)', days.every(d=>P.anchor('mardi',+d.slice(0,4))===d) &&
    [...Array(40)].every((_,i)=>new Date(P.anchor('mardi',2026+i)+'T00:00:00Z').getUTCDay()===2));
  t('2027: Mardi Gras Feb 3 to its own day Feb 9 (the day Valentine’s starts dressing up), then Valentine’s to Feb 14', on('2027-02-02')===null && on('2027-02-03')==='mardi' && on('2027-02-09')==='mardi' && on('2027-02-10')==='valentine' && on('2027-02-14')==='valentine');
  t('2026: Valentine’s keeps its own day, Mardi Gras after it', on('2026-02-11')==='valentine' && on('2026-02-14')==='valentine' && on('2026-02-15')==='mardi' && on('2026-02-17')==='mardi' && on('2026-02-18')===null);
  t('in March it shows over the week and the month (2030)', on('2030-03-01')==='mardi' && on('2030-03-05')==='mardi' && on('2030-03-06')==='darw' && on('2030-03-10')==='ortho');
  const days20=[...Array(365*20)].map((_,i)=>new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10));
  t('20 years: every one-day holiday shows on its own day (in 2040 Mardi Gras IS Valentine’s Day: Valentine’s shows)', P.HOLIDAYS.filter(h=>!h.long).every(h=>[...Array(20)].every((_,i)=>on(P.anchor(h.k,2026+i))===h.k || (h.k==='mardi' && P.anchor('mardi',2026+i)==='2040-02-14'))));
  t('…and with Mardi Gras switched off nothing else moved (the one that started last)', days20.every(d=>{ const s=P.showing(d,{h:{mardi:{on:false}}}), k=s && s.key;
    const w=P.HOLIDAYS.filter(h=>h.k!=='mardi').map(h=>P.windows(h.k,{s:h.s,e:h.e},d).find(x=>x.starts<=d && d<=x.ends)).filter(Boolean).sort((a,b)=>a.starts<b.starts?1:a.starts>b.starts?-1:a.ends<b.ends?-1:1)[0];
    return (w ? w.key : null)===(k||null); }));
  const m=P.hatSVG('mardi');
  t('the logo wears a mask, not a hat: drawn on the logo’s own 512 x 512 and laid exactly over it', /class="hol-fx mk" viewBox="0 0 512 512"/.test(m) && /\.hol-hat\.mk\{transform:none\}/.test(J) &&
    /\.ph-sb-brand>\.hol-hat\.mk\{left:18px;top:50%;width:34px;height:34px;margin-top:-17px\}/.test(J) && /\.hdr \.mark>\.hol-hat\.mk\{left:0;top:0;width:100%;height:100%\}/.test(J) && /\.slogo \.hol-hat\.mk\{/.test(J));
  t('…every other holiday keeps its hat or sticker', P.HOLIDAYS.filter(h=>h.k!=='mardi').every(h=>/viewBox="0 0 40 32"/.test(P.hatSVG(h.k)) && !/ mk"/.test(P.hatSVG(h.k))));
  const mask=/M256 146C296 122/;
  t('…the house and the garland wear the same mask, and the garland has beads and doubloons in purple, green and gold', mask.test(m) && mask.test(P.sceneSVG('mardi',2027,{})) && mask.test(P.garlandSVG('mardi',1800)) &&
    ['#7A37B4','#27A35E','#F6BC36'].every(c=>P.garlandSVG('mardi',300).includes(c)));
  t('…nothing starts invisible: a page opened in the background pauses the motion, and the mask must be there', !/a-pop/.test(P.sceneSVG('mardi',2027,{})));
  t('…the greeting says Happy Mardi Gras', GR.mardi==='Happy Mardi Gras');
}
console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
