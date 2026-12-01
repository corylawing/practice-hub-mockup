/* "CHAT IS HERE" - A ONE-TIME POP-UP.
       node test/chathint.test.js
   01/12/2026. Cory: "Can we bring users attention to it?" ... "Like a banner pop-up next time someone logs in (that hasn't
   used it)?" Once per person, only to someone whose own visit record has never opened or sent in chat. */
const fs=require('fs'), path=require('path');
const U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
t('on (CHAT_HINT), and only on a page with the chat button, never on the chat page itself (opening chat = never shown)',
  /var CHAT_HINT=true, chatHintTried=false;/.test(U) && /if\(\/chat\\\.html\$\/\.test\(location\.pathname\)\)\{ mark\(\); return; \}/.test(U) && /if\(!document\.querySelector\('\.ph-chat'\)\) return;/.test(U));
t('never while signing in is still settling, never while an admin views as someone', /if\(isLive\(\) && \(!SIGNED_IN \|\| stillLearning\(\)\)\) return;\n    if\(impersonating\(\)\) return;/.test(U));
t('"hasn’t used it" = their OWN visit record, any device: never opened chat and never sent in it',
  /PH_STORE\.get\(key\)/.test(U) && /return \(x\.p && x\.p\.chat>0\) \|\| \(x\.w && x\.w\.chat>0\);/.test(U));
t('a record that didn’t read = not shown (tried again on the next page), never a guess', /if\(r===undefined\)\{ chatHintTried=false; return; \}/.test(U) && /readFailed\(key\)\) \? undefined/.test(U));
t('once: remembered in their record (hint.chat) and on this device as soon as it shows - whichever button they press',
  /x\.hint=Object\.assign\(\{\}, \(cur\.hint && typeof cur\.hint==='object'\) \? cur\.hint : \{\}, \{chat:new Date\(\)\.toISOString\(\)\}\)/.test(U) &&
  /if\(!cur \|\| cur\.off\) return undefined;/.test(U) && /function showChatHint\(em, mark, rec, live\)\{\n    if\(document\.getElementById\('ph-chathint'\)\) return;\n    mark\(\);/.test(U));
t('never over the celebration pop-up (waits for it to close)', /if\(document\.getElementById\('ph-party'\) && waits\+\+<40\) return setTimeout\(go, 1500\);/.test(U));
t('what it says: their first name, one person or a group, files (no Teams line - Cory: "thats useless"); Open chat / Not now; Esc and a click outside close it; a bottom sheet on a phone',
  /', chat is here' : 'Chat is here'/.test(U) && /<li>Photos, videos, PDFs and Excel files<\/li>/.test(U) && !/Teams chat/.test(U.slice(U.indexOf('function showChatHint'), U.indexOf('function showChatHint')+6000)) &&
  /<a class="ph-ch-go" href="chat\.html">Open chat<\/a><button type="button" class="ph-ch-no">Not now<\/button>/.test(U) && /if\(e\.key==='Escape'\) close\(\);/.test(U) &&
  /@media \(max-width:520px\)\{\.ph-ch-ov\{align-items:flex-end/.test(U) && /@media \(prefers-reduced-motion:reduce\)\{\.ph-ch-ov,\.ph-ch-card\{animation:none\}\}/.test(U));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
ok.forEach(s=>console.log('  PASS  '+s));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
