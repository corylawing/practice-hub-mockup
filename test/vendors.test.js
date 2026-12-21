/* VENDORS & BILLS mock-up (21/12/2026) - checks on the page's own source.
   The behaviour (adding, bills, Show/Copy record, someone left, settings) is checked in a real browser;
   these lock the rules that must never slip while it is a mock-up:
   - sandbox only (user.js NAV; permissions.test.js checks the live site keeps it shut),
   - offices come from Admin -> Locations, never a list in the page,
   - made-up data in this browser only: nothing written to the practice's shared list,
   - nothing deleted, passwords hidden until Show, every Show/Copy recorded,
   - clinical suppliers never under Monthly bills. */
const fs=require('fs'), path=require('path');
const V=fs.readFileSync(path.join(__dirname,'..','v1','vendors.html'),'utf8');
const U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
let pass=0, fail=0;
const t=(name, ok)=>{ if(ok){ pass++; console.log('  PASS  '+name); } else { fail++; console.log('  FAIL  '+name); } };

t('the menu entry is sandbox only', /\{k:'vend',[^}]*href:'vendors\.html',\s*show:\(\)=>env\(\)!=='live'\}/.test(U));
t("its key is 'vend', not 'vendors' (that is a Documents section's key)", !/\{k:'vendors',\s*n:'\\ud83c\\udfe2/.test(U));
t('the page calls the shared menu (so the live guard shuts it)', /PH\.nav\('vend'\)/.test(V));

const REAL=['Carlsbad','Clovis','Hobbs','Lubbock','San Angelo','Mansfield','Cruces','Roswell'];
t('no office is written into the page (offices come from Admin -> Locations)', REAL.every(o=>V.indexOf(o)<0) && /PH\.officeNames\(\)/.test(V));
t('the office colours come from Admin -> Locations too', /PH\.colorForOffice\(o\)/.test(V));
t('sample companies are made for ANY office (a 9th office just works)', /function OF\(o\)\{ if\(!DB\.o\[o\]\)\{ DB\.o\[o\]=seedOffice\(o\)/.test(V));

t('kept in this browser only: one key, ph_vend_demo', /const KEY='ph_vend_demo'/.test(V) && (V.match(/localStorage\.setItem\(/g)||[]).length===2);
t('nothing is written to the practice’s shared list', !/PH_STORE\.(set|update|addFeedback)\(/.test(V) && !/HomeBraceData'?\s*\)/.test(V));
t('the sample passwords are visibly fake', /pw:'demo-'\+pick\(WORDS\)/.test(V) && !/pw:'(?!demo-)[^']+'/.test(V));

t('removing a company keeps it (gone stamp, with who and when)', /c\.gone=\{at:new Date\(\)\.toISOString\(\), by:R\(\)\.name\}/.test(V));
t('...and it can be put back', /act==='putback'\)\{ const c=find\(v\); delete c\.gone;/.test(V));
t('no company is ever spliced out or filtered away for good', !/cos\.splice\(/.test(V) && !/\.cos=[^;]*filter/.test(V));
t('removing a saved login keeps it too', /if\(l\.user\|\|l\.pw\) l\.gone=\{at:/.test(V));
t('a removed category is only hidden (companies keep it)', /c\.hidden=!c\.hidden/.test(V) && !/cats\(\)\.splice|set\.cats\.splice/.test(V));
t('taking off an extra box keeps what was typed', /f\.off=!f\.off/.test(V));

t('passwords show as dots until Show', /\(on\?esc\(l\.pw\):'••••••••••'\)/.test(V));
t('Show is recorded', /act==='show'\)\{ shown\[v\]=true; record\('show', cid, v\)/.test(V));
t('Copy is recorded', /act==='copy'\)\{[^]*?record\('copy', cid, v\)/.test(V));
t('a shown password hides itself again after 30 seconds', /setTimeout\(\(\)=>\{ delete shown\[v\]; refreshOpen\(\); \}, 30000\)/.test(V));
t('the record names who and when', /log\.unshift\(\{at:new Date\(\)\.toISOString\(\), by:R\(\)\.name, act, co:cid, lg:lid\}\)/.test(V));
t('"See" never gets the Logins tab or a password', /if\(can\('edit'\)\) T\.push\(\['logins'/.test(V) && /if\(tab==='logins' && !can\('edit'\)\) tab='cos'/.test(V) && /if\(can\('edit'\)\)\{\s*const L=c\.logins/.test(V));
t('someone left: logins they opened and not changed since', /const changedSince=x=>x\.l\.changed && x\.l\.changed>x\.at/.test(V));

t('Monthly bills only list categories that can be bills', /function billRows\(\)\{ return live\(office\)\.filter\(c=>c\.bill && c\.bill\.on && billable\(c\.cat\)\); \}/.test(V));
const cats=(V.match(/const DEF_CATS=\[([\s\S]*?)\];/)||[])[1]||'';
t('clinical suppliers are never bills (supplies, lab, equipment)', ['supply','lab','equip'].every(k=>new RegExp("\\{k:'"+k+"',n:'[^']+',kind:'vendor',bill:false\\}").test(cats)));
t("the usual bills: rent, electricity, water, trash, internet, alarm, phones, gas, landscaping, window washing",
  ['rent','elec','water','trash','net','alarm','phone','gas','lawn','window'].every(k=>new RegExp("\\{k:'"+k+"',n:'[^']+',kind:'bill',usual:true").test(cats)));
t('payer portals are a category of their own', /\{k:'payer',n:'Insurance payer portals',kind:'portal',bill:false\}/.test(cats));
t('the page says which bills belong there', (V.match(/Clinical suppliers like Henry Schein or Midwest Dental/g)||[]).length>=2);
t('offices can type a category that isn’t in the list, and admins can add it', /value="other"/.test(V) && /act==='catpromote'/.test(V));
t('no typed month box (month arrows instead)', !/type="month"/.test(V) && /data-act="ym" data-v="-1"/.test(V));
t('no person’s name in the words on screen except made-up sample people', !/Heather|Jessica|Selene|Farnsworth/.test(V.replace(/<!--[\s\S]*?-->/g,'')));

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
