/* VENDORS & BILLS (21/12/2026) - checks on the page's own source.
   The behaviour (adding, bills, Show/Copy record, someone left, settings) is checked in a real browser, the folder store
   in vendstore.test.js and the folder lock in docs.test.js; these lock the page's rules:
   - off on the live site until VEND_LIVE (or an admin's ?vendpreview); permissions.test.js checks it stays shut,
   - offices come from Admin -> Locations, never a list in the page,
   - sandbox: made-up data in this browser only; live: the office's locked folders, and only once they are locked,
   - the shared list only ever gets the categories (never a company, a login or a password),
   - nothing deleted, passwords hidden until Show, every Show/Copy recorded BEFORE the password shows,
   - "See" never downloads a password, a failed read is an error (never an empty list),
   - clinical suppliers never under Monthly bills. */
const fs=require('fs'), path=require('path');
const V=fs.readFileSync(path.join(__dirname,'..','v1','vendors.html'),'utf8');
const U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
let pass=0, fail=0;
const t=(name, ok)=>{ if(ok){ pass++; console.log('  PASS  '+name); } else { fail++; console.log('  FAIL  '+name); } };

t('the menu entry: the sandbox always; live only once Vendors is on, for admins and the Vendors column',
  /\{k:'vend',[^}]*href:'vendors\.html',\s*show:\(\)=>env\(\)!=='live' \|\| \(vendOn\(\) && \(isAdmin\(me\(\)\) \|\| atLeast\('vend','view'\)\)\)\}/.test(U));
t('one switch for the live site, VEND_LIVE, plus an admin-only preview', /const VEND_LIVE=(true|false);/.test(U) && /function vendOn\(\)\{ return env\(\)!=='live' \|\| VEND_LIVE \|\| vendPreview\(\); \}/.test(U) && /localStorage\.getItem\('ph_vend_preview'\)==='1' && isAdmin\(realMe\(\)\)/.test(U));
t('live = the signed-in person: admins Everything, else the Vendors column', /level=admin\?'manage':\(P\.can\?\(P\.can\('vend'\)\|\|'none'\):'none'\)/.test(V) && /const R=\(\)=>LIVE\?liveR\(\):/.test(V));
t("its key is 'vend', not 'vendors' (that is a Documents section's key)", !/\{k:'vendors',\s*n:'\\ud83c\\udfe2/.test(U));
t('the page calls the shared menu (so the live guard shuts it)', /PH\.nav\('vend'\)/.test(V));

const REAL=['Carlsbad','Clovis','Hobbs','Lubbock','San Angelo','Mansfield','Cruces','Roswell'];
t('no office is written into the page (offices come from Admin -> Locations)', REAL.every(o=>V.indexOf(o)<0) && /PH\.officeNames\(\)/.test(V));
t('the office colours come from Admin -> Locations too', /PH\.colorForOffice\(o\)/.test(V));
t('sample companies are made for ANY office in the sandbox (a 9th office just works)', /function RAW\(o\)\{ if\(LIVE\) return MEM\[o\]\|\|null; if\(!DB\.o\[o\]\)\{ DB\.o\[o\]=partsFrom\(seedOffice\(o\)\)/.test(V));
t('the live site never makes sample data or reads this browser’s copy', /let DB=\(\(\)=>\{ if\(LIVE\) return seed\(\);/.test(V) && /function save\(\)\{ if\(LIVE\) return;/.test(V));

t('kept in this browser only: one key, ph_vend_demo', /const KEY='ph_vend_demo'/.test(V) && (V.match(/localStorage\.setItem\(/g)||[]).length===2);
t('the shared list only ever gets the categories and boxes - never a company or a password',
  (V.match(/PH_STORE\.(set|update|addFeedback)\(/g)||[]).length===1 && /PH_STORE\.update\('ph_vend_settings', cur=>\{ const x=normSet\(cur\); fn\(x\); return x; \}\)/.test(V));
t('live saves go only to the office’s folders, and only once they are locked',
  (V.match(/if\(!LOCKED\) return Promise\.reject\(notReady\(\)\);/g)||[]).length===3 &&
  /VENDSTORE\.cos\.at\(o\)\.update\('companies'/.test(V) && /VENDSTORE\.logins\.at\(o\)\.update\('logins'/.test(V) && /<script src="vendstore\.js\?v=/.test(V));
t('every change reads the file again first (two people saving both land)', /cur=>\{ const f=normF\(cur\); fn\(f\); return f; \}/.test(V) && /cur=>\{ const l=normL\(cur\); fn\(l\); return l; \}/.test(V));
t('logins that couldn’t be read are never written over', /if\(MEM\[o\] && MEM\[o\]\.lErr\) return Promise\.reject\(/.test(V));
/* 21/12/2026 live: before Admin had made the folders, the page said "Reading Carlsbad's companies…" forever - each redraw
   after the failed read started a new read, which failed and redrew again. A failed read waits for "Try again". */
const lo=(V.match(/function loadOffice\(o\)\{[\s\S]*?MEM\[o\]=\{state:'loading'\};/)||[''])[0];
t('a failed read is NOT read again by itself (only "Try again" reads again - no endless loop)',
  /if\(!LIVE \|\| !o \|\| \(MEM\[o\] && MEM\[o\]\.state!=='retry'\)\) return;/.test(lo) && !/state!=='error'/.test(lo) &&
  /act==='reload'\)\{ if\(MEM\[office\]\) MEM\[office\]\.state='retry';/.test(V));
t('folders not made yet: says so plainly, and an admin is sent to Admin (which makes them)',
  /notSetUp:!!\(e && e\.status===404\)/.test(V) && /isn’t set up yet\.<\/b> /.test(V) && /href="admin\.html#access"/.test(V));
t('the page’s own plain messages reach the screen; only SharePoint’s raw words are replaced',
  /if\(m && !\/\^\(SharePoint\|Graph\)\\b\/\.test\(m\)\) return m;/.test(V));
t('an office that couldn’t be read shows an error, never an empty list', /if\(st\.state==='error'\)\{ el\('tabs'\)\.innerHTML=''; el\('view'\)\.innerHTML='<div class="note bad">/.test(V));
t('"See" never downloads a password (logins read only for Fill in and up)', /const Lp=edit \? Promise\.all\(\[LS\.get\('logins'\)/.test(V) && /const y=NOW\.getFullYear\(\), edit=can\('edit'\)/.test(V));
t('the sample passwords are visibly fake', /pw:'demo-'\+pick\(WORDS\)/.test(V) && !/pw:'(?!demo-)[^']+'/.test(V));

t('removing a company keeps it (gone stamp, with who and when)', /act==='removeok'\)\{ const c=find\(v\), g=stamp\(\); changeF\(office, f=>\{ const x=f\.cos\.find\(y=>y\.id===v\); if\(x\) x\.gone=g; \}\)/.test(V) && /function stamp\(\)\{ return \{at:new Date\(\)\.toISOString\(\), by:R\(\)\.name\}; \}/.test(V));
t('...and it can be put back (who put it back is kept too)', /x\.back=\{at:new Date\(\)\.toISOString\(\), by:R\(\)\.name, was:x\.gone\}; delete x\.gone;/.test(V));
t('no company is ever spliced out or filtered away for good', !/cos\.splice\(/.test(V) && !/\.cos=[^;]*filter/.test(V));
t('removing a saved login keeps it too', /if\(l\.user\|\|l\.pw\) l\.gone=\{at:/.test(V));
t('a removed category is only hidden (companies keep it)', /if\(c\) c\.hidden=hide;/.test(V) && !/cats\.splice|cats\(\)\.splice/.test(V));
t('a category an office typed that is later added to the list is matched by name - no file rewritten', /const catFor=c=>c\.cat==='other' \? \(cats\(\)\.find\(x=>x\.n\.toLowerCase\(\)===String\(c\.catTxt\|\|''\)\.trim\(\)\.toLowerCase\(\)\)/.test(V));
t('taking off an extra box keeps what was typed', /if\(f\) f\.off=off;/.test(V) && !/fields\.splice/.test(V));

t('passwords show as dots until Show', /\(on\?esc\(l\.pw\):'••••••••••'\)/.test(V));
t('Show is recorded FIRST - the password shows only once the record is saved', /act==='show'\)\{ b\.disabled=true; record\('show', cid, v\)\.then\(\(\)=>\{ shown\[v\]=true;/.test(V) && /Not shown: it couldn’t be recorded/.test(V));
t('Copy is recorded FIRST too', /record\('copy', cid, v\)\.then\(\(\)=>\{ copyText\(l\.pw\)/.test(V) && /Not copied: it couldn’t be recorded/.test(V));
t('a shown password hides itself again after 30 seconds', /setTimeout\(\(\)=>\{ delete shown\[v\]; refreshOpen\(\); \}, 30000\)/.test(V));
t('the record names who and when', /addOpened\(office, \{at:new Date\(\)\.toISOString\(\), by:me\.name, em:me\.em\|\|'', act, co:cid, lg:lid\}\)/.test(V));
t('the record is only ever added to (one file a year, in the locked logins folder)', /update\('opened_'\+entry\.at\.slice\(0,4\), cur=>\{ const x=\(cur && Array\.isArray\(cur\.e\)\)\?cur:\{v:1, e:\[\]\}; x\.e\.push\(entry\); return x; \}\)/.test(V) && !/\.e\.splice|\.e=[^;]*filter/.test(V));
t('"See" never gets the Logins tab or a password', /if\(can\('edit'\)\) T\.push\(\['logins'/.test(V) && /if\(tab==='logins' && !can\('edit'\)\) tab='cos'/.test(V) && /if\(can\('edit'\)\)\{\s*const L=c\.logins/.test(V));
t('someone left: logins they opened and not changed since', /const changedSince=x=>x\.l\.changed && x\.l\.changed>x\.at/.test(V));

t('Monthly bills only list categories that can be bills', /function billRows\(\)\{ return live\(office\)\.filter\(c=>c\.bill && c\.bill\.on && billableCo\(c\)\); \}/.test(V));
t('someone who left = off the team list (Admin -> People), not typed in the page', /PH\.removedRows\?PH\.removedRows\(\)/.test(V));
const cats=(V.match(/const DEF_CATS=\[([\s\S]*?)\];/)||[])[1]||'';
t('clinical suppliers are never bills (supplies, lab, equipment)', ['supply','lab','equip'].every(k=>new RegExp("\\{k:'"+k+"',n:'[^']+',kind:'vendor',bill:false\\}").test(cats)));
t("the usual bills: rent, electricity, water, trash, internet, alarm, phones, gas, landscaping, window washing",
  ['rent','elec','water','trash','net','alarm','phone','gas','lawn','window'].every(k=>new RegExp("\\{k:'"+k+"',n:'[^']+',kind:'bill',usual:true").test(cats)));
t('payer portals are a category of their own', /\{k:'payer',n:'Insurance payer portals',kind:'portal',bill:false\}/.test(cats));
t('the page says which bills belong there', (V.match(/Clinical suppliers like Henry Schein or Midwest Dental/g)||[]).length>=2);
t('offices can type a category that isn’t in the list, and admins can add it', /value="other"/.test(V) && /act==='catpromote'/.test(V));
t('no typed month box (month arrows instead)', !/type="month"/.test(V) && /data-act="ym" data-v="-1"/.test(V));
t('no person’s name in the words on screen except made-up sample people', !/Heather|Jessica|Selene|Farnsworth/.test(V.replace(/<!--[\s\S]*?-->/g,'')));

// Admin: the folders lock themselves, then access follows Teams & Access
const A=fs.readFileSync(path.join(__dirname,'..','v1','admin.html'),'utf8');
const sync=(A.match(/function runVendSync\(\)\{[\s\S]*?\n  \}\n/)||[''])[0];
t('Admin: only a live admin with Vendors on runs it', /const vendHere=\(\)=>liveDocs\(\) && !!\(PH\.vendOn && PH\.vendOn\(\)\) && !!\(PH\.isAdmin && PH\.isAdmin\(\)\)/.test(A));
t('Admin: it runs whenever access changes (with the other folder syncs)', /syncPay\(\);[^\n]*\n    syncVend\(\);/.test(A));
t('Admin: every folder is locked BEFORE anyone is given anything', sync.indexOf('PH_DOCS.vendLock(')>0 && sync.indexOf('PH_DOCS.vendLock(') < sync.indexOf('PH_DOCS.vendSync('));
t('Admin: stops if Home-Brace Documents stopped being open to the practice', /PH_DOCS\.baseOpen\(\)/.test(sync) && /if\(!open\) throw new Error/.test(sync));
t('Admin: a folder not fully locked = nobody given access', /if\(notLocked\.length\)\{ VENDSYNC=\{state:'notlocked', paths:notLocked\}; return; \}/.test(sync));
t('Admin: a list that didn’t read = no access changed', /syncBlocked\(\['ph_access','ph_people','ph_vendgrants'\]\)/.test(sync));
t('Admin: saving is switched on only after the lock and the access went through', sync.indexOf("PH_STORE.update('ph_vend_lock'") > sync.indexOf('PH_DOCS.vendSync('));
t('Admin: See = read on the companies folder only; Fill in = both; Everything = the roots too',
  /want\[b\]\[em\]=\(lvl==='view' \? 'read' : 'write'\)/.test(A) && /if\(lvl!=='view'\) want\[l\]\[em\]='write';/.test(A) && /if\(lvl==='manage'\)\{ want\[B\]\[em\]='write'; want\[L\]\[em\]='write'; \}/.test(A));
t('Admin: a folder access was ever given on stays in the sync (so it can be taken back)', /Object\.keys\(rec\|\|\{\}\)\.forEach\(p=>\{ if\(!want\[p\]\) want\[p\]=\{\}; \}\);/.test(A));
t('Admin: says what it is doing while it sets up, and says when the first setup is done',
  /if\(S\.state==='busy'\) return \{cls:'', html:'<b>Setting up Vendors in SharePoint…<\/b>/.test(A) && /S\.first \? \{cls:'es-ok', html:'<b>✓ Vendors is set up\.<\/b>/.test(A) && /first:!\(r && r\.unchanged\)/.test(A));
t('Admin: admin.html#access opens Teams & Access (where the setup shows)', /if\(location\.hash==='#access'\) setTimeout\(\(\)=>tabSet\('access'\), 0\);/.test(A) && /href="admin\.html#access"/.test(V));
t('Admin: offices come from Admin -> Locations', /function vendOffices\(\)\{ return \(PH\.officeNames \? PH\.officeNames\(\) : \[\]\)/.test(A));
t('Admin: the Vendors column (None / See / Fill in / Everything)', /vend:\['none','view','edit','manage'\]/.test(A) && /vend:\{view:'See',edit:'Fill in',manage:'Everything'\}/.test(A));

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
