/* A CHAT POP-UP ON EVERY PAGE (02/12/2026, Heather: "What if when I receive a message there was a little pop up that gave me
   the ability to see a preview of the message and reply from there. It would save us from having to click off of the screen
   we are working on"; Cory: "build it").
       node test/chatpop.test.js
   Runs user.js's own rules (which messages get a card, the words shown, the name in "Reply to ...") on made-up chats, and
   checks the page wiring. Made-up people only. */
const fs=require('fs'), path=require('path');
const U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fnOf=(src,name)=>{ const i=src.indexOf('function '+name+'('); if(i<0) return ''; let d=0, j=src.indexOf('{', i);
  for(let k=j;k<src.length;k++){ if(src[k]==='{') d++; else if(src[k]==='}'){ d--; if(!d) return src.slice(i, k+1); } } return ''; };
const lineOf=(src,name)=>{ const m=new RegExp('const '+name+'=[^\\n]*').exec(src); return m ? m[0] : ''; };
const R=new Function(lineOf(U,'POP_KEY')+'\n'+fnOf(U,'chatPopText')+'\n'+fnOf(U,'chatPopPick')+'\n'+(/const popFirst=function\(n\)\{[\s\S]*?\};/.exec(U)||[''])[0].replace(/^const popFirst=function/, 'function popFirst')+
  '\nreturn {pick:chatPopPick, text:chatPopText, first:popFirst, POP_AGE, POP_MAX};')();

const now=Date.parse('2026-12-02T18:00:00Z'), iso=ms=>new Date(ms).toISOString(), MIN=60e3;
const chat=(id, over, lp)=>Object.assign({id, chatType:'oneOnOne', tenantId:'tn', topic:null, viewpoint:{lastMessageReadDateTime:iso(now-60*MIN)},
  lastMessagePreview:Object.assign({id:id+'-m', createdDateTime:iso(now-1*MIN), messageType:'message', from:{user:{id:'u-q', displayName:'Quinn Quill'}}, body:{contentType:'html', content:'<p>hi</p>'}}, lp||{})}, over||{});
const chats=[
  chat('a'),                                                                                     // new from Quinn -> card
  chat('b', {viewpoint:{lastMessageReadDateTime:iso(now)}}),                                     // already read
  chat('c', {}, {from:{user:{id:'u-me', displayName:'Me'}}}),                                     // mine
  chat('d', {viewpoint:{isHidden:true}}),                                                        // hidden
  chat('e', {chatType:'meeting'}),                                                               // a meeting chat
  chat('f', {}, {isDeleted:true}),                                                               // deleted
  chat('g', {}, {createdDateTime:iso(now-11*MIN)}),                                              // too old (over 10 min)
  chat('h', {}, {messageType:'systemEventMessage'}),                                             // "X added Y"
  chat('i', {}, {from:{application:{id:'bot'}}}),                                                // an app, not a person
  chat('j', {chatType:'group', topic:'Carlsbad front desk'}, {createdDateTime:iso(now-3*MIN), from:{user:{id:'u-l', displayName:'Luis Ortega'}}}),
  chat('k', {}, {createdDateTime:iso(now-2*MIN)})];                                              // already shown (seen)
const got=R.pick(chats, 'u-me', {k:now-2*MIN}, now);
t('a card for: someone else’s message, not read yet, under 10 minutes old, not shown before - newest first',
  got.map(x=>x.chat).join()==='a,j' && R.POP_AGE===10*MIN);
t('...never for read, mine, hidden, meeting, deleted, older, Teams’ own notes, apps, or one already shown', got.length===2);
t('...a group card carries its name; a 1:1 doesn’t; the tenant (to mark it read) and the message id ride along',
  got[1].group===true && got[1].topic==='Carlsbad front desk' && got[1].who==='Luis Ortega' && got[0].group===false && got[0].tenant==='tn' && got[0].id==='a-m');
t('at most 3 cards', R.pick('lmnop'.split('').map((c,i)=>chat(c, {}, {createdDateTime:iso(now-(i+1)*MIN)})), 'u-me', {}, now).length===3 && R.POP_MAX===3);
t('a newer message in a chat already shown gets a card', R.pick([chat('k', {}, {createdDateTime:iso(now-1*MIN)})], 'u-me', {k:now-2*MIN}, now).length===1);

t('the words: tags gone, lines kept, entities read, emoji kept', R.text('<p>See you at <b>3</b> &amp; bring the forms</p><p>ok&nbsp;<emoji alt="👍"></emoji></p>')==='See you at 3 & bring the forms\nok 👍');
t('...a photo says so; nothing at all says to open the chat; long ones are cut', R.text('<img src="x">')==='📷 Sent a photo' && R.text('<p>look</p><img src="x">')==='📷 look' &&
  /open the chat/.test(R.text('')) && R.text('a'.repeat(2500)).length===2000);
t('...never HTML: what Teams sends is shown as text, escaped', !/</.test(R.text('<script>x</script><b onclick="y">z</b>').replace('x','')) && /esc\(p\.text\)/.test(fnOf(U,'chatPopShow')));
t('"Reply to Maya…", "Reply to Dr. Nair…" - never "Reply to Dr.…"', R.first('Maya Chen')==='Maya' && R.first('Dr. Priya Nair')==='Dr. Nair' && R.first('dr Sam Lee')==='dr Lee' && R.first('Cher')==='Cher');

const SHOW=fnOf(U,'chatPopShow'), REPLY=fnOf(U,'chatPopReply'), CHECK=fnOf(U,'chatUnreadCheck'), LAY=fnOf(U,'chatPopLayout');
t('found by the chat count’s own check (every minute on screen, 1.5 s after a chat alert), so it works with alerts off',
  /chatPopShow\(chatPopPick\(j\.value\|\|\[\], PROFILE\.id, chatPopSeen\(\), Date\.now\(\)\)\.map\(p=>Object\.assign\(p, \{who:knownName\(p\.uid, p\.who\)\}\)\)\);/.test(CHECK));
/* 08/12/2026, Cory: "In chat its saying Treatment Coordinator and not their name? ... I don't want that anywhere" */
{ const NN={}; let store='{}', cached=null;
  const ctx={localStorage:{getItem:k=>k==='ph_names'?store:null, setItem:(k,v)=>{ if(k==='ph_names') store=v; }}, window:{}, caches:null};
  const src=['namesGet','namesSave','namesNote','knownName'].map(n=>fnOf(U,n)).join('\n');
  const f=new Function('localStorage','window','NAMES_KEY', src+'\nreturn {namesNote, knownName, namesGet};');
  const L=f(ctx.localStorage, ctx.window, 'ph_names');
  L.namesNote('u1', 'Clovis Treatment Coordinator', 'Latricia Sanchez');
  t('a role’s mailbox: the pop-up card shows the person on the staff list, by Microsoft id or by Microsoft’s name',
    L.knownName('u1', 'Clovis Treatment Coordinator')==='Latricia Sanchez' && L.knownName('', 'Clovis Treatment Coordinator')==='Latricia Sanchez' && L.knownName('u9', 'Heather Beal')==='Heather Beal');
  t('...each card carries the sender’s Microsoft id for it', /uid:String\(from\.id\)/.test(fnOf(U,'chatPopPick')));
  const SW=require('fs').readFileSync(require('path').join(__dirname,'..','v1','sw.js'),'utf8');
  t('...and the phone alert’s title too (the service worker reads the same list from the cache store)',
    /function personTitle\(m\)/.test(SW) && /const run = \(\) => personTitle\(m\)\.then\(\(\) => seenBefore\(mid\)\)/.test(SW) && /e\.waitUntil\(mine\)/.test(SW) && /c\.put\('ph-names'/.test(fnOf(U,'namesSave')));
  const CGs=require('fs').readFileSync(require('path').join(__dirname,'..','v1','chatgraph.js'),'utf8');
  t('...and Chat itself: a chat’s people, the sender of each message, reactions and people search use the staff list’s name',
    /name:nameOf\(x\.email, x\.displayName\|\|'', x\.userId\|\|''\)/.test(CGs) && /from:\(fromU && byId\(fromU\.id, fromU\.displayName\)\)/.test(CGs) && /name:byId\(u\.id, \(r && r\.displayName\)/.test(CGs) && /name:nameOf\(u\.mail\|\|u\.userPrincipalName, u\.displayName/.test(CGs)); }
t('computers only (a phone has its own alert and the bottom bar); never on the chat page; never on top of another pop-up',
  /matchMedia\('\(min-width:761px\)'\)/.test(SHOW) && /chat\\\.html\$\/\.test\(location\.pathname\)\) return;/.test(SHOW) && /#ph-chathint, #ph-party, \.phfb-ov/.test(SHOW) && /@media \(max-width:760px\)\{#ph-pops\{display:none\}\}/.test(U));
t('it never takes the cursor: nothing is focused when a card appears', !/\.focus\(\)/.test(SHOW.replace("try{ ta.focus(); }catch(_){}", '')));
t('Enter sends, Shift+Enter a new line; Escape closes an empty card; ✕ closes', /e\.key==='Enter' && !e\.shiftKey/.test(SHOW) && /e\.key==='Escape' && !ta\.value\.trim\(\)\) close\(\)/.test(SHOW) && /\.ph-pop-x'\)\.onclick=close/.test(SHOW));
t('the newest card is full, the others one line each (click to open) - unless one is being typed in', /const mini=i>0 && !busy;/.test(LAY) && /document\.activeElement===ta \|\| ta\.value\.trim\(\)/.test(LAY));
t('remembered per chat on this device, so a card never comes back on the next page', /chatPopMark\(p\.chat, p\.at\)/.test(SHOW) && /localStorage\.setItem\(POP_KEY/.test(fnOf(U,'chatPopMark')));
t('the reply: sent as them (their own sign-in), the chat marked read, the others get the usual chat alert with the message id',
  /PH_AUTH\.tokenFor\(\['Chat\.ReadWrite'\]\)/.test(REPLY) && /\/messages', \{method:'POST'/.test(REPLY) && /content:esc\(text\)\.replace/.test(REPLY) &&
  /\/markChatReadForUser'/.test(REPLY) && /tag:A\.chatTag \? A\.chatTag\(p\.chat\) : 'hb-chat', mid:String\(j\.id\|\|''\)/.test(REPLY) && /x\.userId!==PROFILE\.id && x\.email/.test(REPLY));
t('a reply that fails says so and keeps the words (try again)', /'Not sent'\+/.test(SHOW) && /btn\.disabled=false; ta\.disabled=false;/.test(SHOW));
t('sandbox: one made-up message to try it, and nothing is really sent', /if\(env\(\)!=='live'\)\{ await new Promise/.test(REPLY) && /Sent \(sandbox - nothing really sent\)/.test(SHOW) && /who:'Maya Chen'/.test(fnOf(U,'chatPopDemo')));

t('a long message shows in full and scrolls inside the card (Cory 02/12: "I can’t see the entire chat nor scroll in pop up"), opened at the newest words; a small card stays one line',
  !/-webkit-line-clamp:4/.test(U) && /\.ph-pop-msgs\{[^}]*max-height:min\(260px,42vh\);overflow-y:auto;overscroll-behavior:contain/.test(U) &&
  /\.ph-pop\.mini \.ph-pop-msgs\{margin:0;max-height:none;overflow:hidden\}\.ph-pop\.mini \.ph-pop-m\{[^}]*-webkit-line-clamp:1;overflow:hidden/.test(U) &&
  /if\(!mini\)\{ const b=c\.querySelector\('\.ph-pop-msgs'\); if\(b\) b\.scrollTop=b\.scrollHeight; \}/.test(LAY) && /box\.scrollTop=box\.scrollHeight;/.test(SHOW));
console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
/* THE CARD'S PICTURE (08/12/2026, Cory: "you don't see the avatar photo of that person it just has their initials") */
const FACE=fnOf(U,'popFace'), PHOTO=fnOf(U,'popPhoto'), REFRESH=fnOf(U,'namesRefresh');
t('the card shows the person’s Home-Brace photo (the chat page’s photoFor), found by email', /popFace\(card\.querySelector\('\.ph-pop-av'\), p\);/.test(SHOW) && /now=em && photoFor\(em\)/.test(FACE) && /av\.style\.backgroundImage='url\('\+ph\+'\)'/.test(FACE));
t('...only a real photo is drawn (safePhoto), initials until then and for anyone without one', /ph=safePhoto\(ph\); if\(!ph\) return;/.test(FACE));
t('...the email: the one this device knows from the staff list’s look-up (every person, not only renamed ones)', /if\(em\) out\.mail\[u\.id\]=em;/.test(REFRESH) && /function knownMail\(id\)/.test(U));
t('...an old names list with no emails is looked up again at once, not tomorrow', /if\(!force && N\.mail && Date\.now\(\)-N\.at<NAMES_GAP\) return;/.test(REFRESH));
t('...else Microsoft is asked once for that id (names only permission) and it is remembered', /\/users\/'\+encodeURIComponent\(uid\)\+'\?\$select=id,mail,userPrincipalName'/.test(PHOTO) && /tokenFor\(\['User\.ReadBasic\.All'\]\)/.test(PHOTO) && /N\.mail\[uid\]=em; namesSave\(N\)/.test(PHOTO));
t('...a photo not on this device yet: read from that person’s two rows only, never a copy of their row kept (getAll, not get)', /PH_STORE\.getAll\(\[FACE_PRE\+em, 'ph_me_'\+em\]\)/.test(PHOTO) && !/PH_STORE\.get\(/.test(PHOTO));
t('...an admin-set photo wins over their own upload, as everywhere', /return face \|\| own;/.test(PHOTO));
t('...one look-up per person per page, and none in the sandbox', /POP_FACES\[p\.uid\]=POP_FACES\[p\.uid\] \|\| popPhoto\(p\.uid, em\)/.test(FACE) && /if\(env\(\)!=='live' \|\| !p\.uid\) return;/.test(FACE));
t('the phone alert a pop-up reply sends carries the person’s name, never a role’s mailbox name', /const meName=staffName\(String\(PROFILE\.mail\|\|PROFILE\.userPrincipalName\|\|''\)\.toLowerCase\(\), PROFILE\.displayName\)/.test(REPLY));

console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
