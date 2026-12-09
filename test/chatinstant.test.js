/* INSTANT CHAT ALERTS (18/11/2026, Cory: "build instant chat alerts").
       node test/chatinstant.test.js
   The server side (api-push/chatkeys.js, chatseal, chatnote) is run for real, with a made-up certificate and messages
   encrypted the way Microsoft encrypts them; the page side (v1/alerts.js chatLink) is run against a pretend Microsoft.
   Nothing leaves this machine. Made-up people. */
const fs=require('fs'), path=require('path'), vm=require('vm'), crypto=require('crypto');
let pass=0, fail=0; const t=(n,ok)=>{ if(ok) pass++; else { fail++; console.log('  FAIL  '+n); } };
const API=path.join(__dirname,'..','api-push');

/* ---------- the server side, with stand-ins for the sign-in check and the push sender ---------- */
const sent=[];
require.cache[require.resolve(path.join(API,'idtoken.js'))]={exports:{ verify:async idt=>{ if(idt!=='GOOD') throw new Error('not signed in'); return {who:'priya.tatum@example.com', oid:'u-me'}; } }};
const realPush=require(path.join(API,'webpush.js'));
require.cache[require.resolve(path.join(API,'webpush.js'))]={exports:Object.assign({}, realPush, { send:async (sub, msg)=>{ sent.push({sub, msg}); return {status:201}; } })};
const K_=require(path.join(API,'chatkeys.js'));
const {publicKey, privateKey}=crypto.generateKeyPairSync('rsa', {modulusLength:2048});
K_._set({seal:crypto.randomBytes(32), cert:'TESTCERT', certId:'hb-chat-test', priv:privateKey, alert:{publicKey:'x', privateKey:'y'}});
const K=K_.keys();
const seal=require(path.join(API,'chatseal','index.js')), note=require(path.join(API,'chatnote','index.js'));
const LIVE='https://kind-hill-00da87410.3.azurestaticapps.net';
const SUB={endpoint:'https://fcm.googleapis.com/fcm/send/abc123', keys:{p256dh:'BPpk', auth:'au'}};
const run=async (fn, req)=>{ const ctx={}; await fn(ctx, req); return ctx.res; };
const graphEncrypt=obj=>{   // exactly as Microsoft does it
  const key=crypto.randomBytes(32), c=crypto.createCipheriv('aes-256-cbc', key, key.subarray(0,16));
  const data=Buffer.concat([c.update(JSON.stringify(obj),'utf8'), c.final()]);
  return {data:data.toString('base64'), dataSignature:crypto.createHmac('sha256', key).update(data).digest('base64'),
    dataKey:crypto.publicEncrypt({key:publicKey, padding:crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash:'sha1'}, key).toString('base64'),
    encryptionCertificateId:'hb-chat-test', encryptionCertificateThumbprint:'x'};
};
const message=(fromId, name, html, extra)=>Object.assign({id:'1', messageType:'message', chatId:'19:abc@thread.v2', from:{user:{id:fromId, displayName:name}}, body:{contentType:'html', content:html}, attachments:[], hostedContents:[]}, extra||{});

(async ()=>{
  let r=await run(seal, {method:'POST', headers:{origin:'https://evil.example'}, body:JSON.stringify({idt:'GOOD', sub:SUB})});
  t('seal: only the live Home-Brace site may ask', r.status===403);
  r=await run(seal, {method:'POST', headers:{origin:LIVE}, body:JSON.stringify({idt:'BAD', sub:SUB})});
  t('seal: only someone signed in to the practice', r.status===401 && JSON.parse(r.body).signin===true);
  r=await run(seal, {method:'POST', headers:{origin:LIVE}, body:JSON.stringify({idt:'GOOD', sub:{endpoint:'https://evil.example/x', keys:SUB.keys}})});
  t('seal: only a real phone/browser alert address', r.status===400);
  r=await run(seal, {method:'POST', headers:{origin:LIVE}, body:JSON.stringify({idt:'GOOD', sub:SUB})});
  const S=JSON.parse(r.body), d=decodeURIComponent((S.url.split('?d=')[1]||''));
  t('seal: the address Microsoft will call, a check value, our PUBLIC certificate',
    r.status===200 && S.ok && S.url.indexOf(LIVE+'/api/chatnote?d=')===0 && S.clientState.length===43 && S.cert==='TESTCERT' && S.certId==='hb-chat-test');
  const box=K_.open(d, K);
  t('seal: inside it, sealed - who it is (from their sign-in, not from the page) and this device’s address', box && box.u==='u-me' && box.s.endpoint===SUB.endpoint && box.s.keys.p256dh==='BPpk');
  t('seal: nobody else can read or change it (a changed byte = nothing)', K_.open(d.slice(0,-2)+(d.slice(-2)==='AA'?'BB':'AA'), K)===null && K_.open('junk', K)===null);

  r=await run(note, {method:'POST', query:{validationToken:'hello-microsoft'}, body:''});
  t('note: answers Microsoft’s "is this you?" with the token, as plain text', r.status===200 && r.body==='hello-microsoft' && r.headers['Content-Type']==='text/plain');
  const post=async (values, q)=>{ sent.length=0; const res=await run(note, {method:'POST', query:Object.assign({d}, q||{}), body:JSON.stringify({value:values})}); return res; };
  const n=(msg, over)=>Object.assign({subscriptionId:'s1', changeType:'created', clientState:S.clientState, tenantId:K_.TENANT,
    resource:"chats('19:abc@thread.v2')/messages('1')", encryptedContent:graphEncrypt(msg)}, over||{});
  r=await post([n(message('u-q','Quinn Quill','<p>See you at <b>3</b> &amp; bring the forms</p>'))]);
  t('note: a message from someone else -> ONE alert to that device: who, the words, opens that chat, the message id (one alert per message - sw.js)',
    r.status===202 && sent.length===1 && sent[0].sub.endpoint===SUB.endpoint && sent[0].msg.title==='Quinn Quill' && sent[0].msg.body==='See you at 3 & bring the forms' &&
    sent[0].msg.url==='/v1/chat.html#chat='+encodeURIComponent('19:abc@thread.v2') && sent[0].msg.tag===K_.chatTag('19:abc@thread.v2') && /^hb-chat-[0-9a-z]+$/.test(sent[0].msg.tag) && sent[0].msg.mid==='1');
  await post([n(message('u-me','Priya Tatum','my own words'))]);
  t('note: their OWN message -> no alert', sent.length===0);
  /* 09/12/2026: Microsoft's held-back notices (up to 4 h) and second tries reached phones long after Home-Brace's own alert */
  const D=require('../api-push/diag');
  await post([n(message('u-q','Quinn Quill','from this morning', {id:'old1', createdDateTime:new Date(Date.now()-31*60e3).toISOString()}))]);
  t('note: a message over 30 minutes old (Microsoft catching up) -> no alert, noted as old', sent.length===0 && D._ring.some(e=>e.k==='note' && e.st==='old' && e.age>=31*60));
  await post([n(message('u-q','Quinn Quill','a few minutes late', {id:'late1', createdDateTime:new Date(Date.now()-5*60e3).toISOString()}))]);
  t('note: a few minutes late still alerts', sent.length===1);
  t('flight recorder: no names, no words - only scrambles, times and answers', !JSON.stringify(D._ring).match(/Quinn|morning|late|u-q/));
  await post([n(message('u-q','Quinn Quill','hi'), {clientState:'wrong'})]);
  t('note: a wrong check value (not Microsoft about this link) -> nothing', sent.length===0);
  const bad=n(message('u-q','Quinn Quill','hi')); bad.encryptedContent.dataSignature='AAAA';
  await post([bad]);
  t('note: a message that doesn’t match its signature -> nothing', sent.length===0);
  await post([n(message('u-q','Quinn Quill','hi'), {tenantId:'another-company'})]);
  t('note: another company’s Microsoft -> nothing', sent.length===0);
  await post([n(message('u-q','Quinn Quill','edited'), {changeType:'updated'}), n(message('u-q','Quinn Quill','gone'), {changeType:'deleted'})]);
  t('note: an edit or a delete -> no alert (new messages only)', sent.length===0);
  await post([n(message('u-q','Quinn Quill','added you', {messageType:'systemEventMessage'}))]);
  t('note: Teams’ own "X added Y" notes -> no alert', sent.length===0);
  r=await post([n(message('u-q','Quinn Quill','hi'))], {l:'1'});
  t('note: a lifecycle notice ("renew me", "removed") -> answered, nothing sent (the page renews on the next visit)', r.status===202 && sent.length===0);
  r=await post([n(message('u-q','Quinn Quill','hi'))], {d:(d[0]==='x'?'y':'x')+d.slice(1)});   // always a different first character (it's random)
  t('note: a tampered address -> nothing', r.status===202 && sent.length===0);
  t('preview: emoji, line breaks and entities read as words; a photo says so; long words are cut',
    K_.preview(message('u','x','Done <emoji alt="👍"></emoji><br>ok&nbsp;now'))==='Done 👍 ok now' &&
    K_.preview(message('u','x','<img src="../hostedContents/1/$value">'))==='📷 Sent a photo' &&
    K_.preview(message('u','x','<p>layout</p><div><img src="x"></div>'))==='📷 layout' &&
    K_.preview(message('u','x','', {attachments:[{name:'clip.mp4'}]}))==='🎥 Sent a video' &&
    K_.preview(message('u','x','a'.repeat(300))).length===140);

  /* ---------- the page side: v1/alerts.js chatLink against a pretend Microsoft ---------- */
  const SRC=fs.readFileSync(path.join(__dirname,'..','v1','alerts.js'),'utf8');
  function page(opts){
    const LS=Object.assign({ph_alert_sub:JSON.stringify(SUB)}, opts.ls||{}), calls=[], timers=[], heard={};
    const w={console:{warn(){}, log(){}}, Promise, JSON, Date, Math, URL, setTimeout, clearTimeout, encodeURIComponent, decodeURIComponent, atob:s=>Buffer.from(s,'base64').toString('binary'),
      setInterval:(f,ms)=>{ timers.push(ms); return timers.length; },
      Uint8Array, location:{origin:LIVE, href:LIVE+'/v1/home.html', hostname:'kind-hill-00da87410.3.azurestaticapps.net'},
      localStorage:{getItem:k=>k in LS?LS[k]:null, setItem:(k,v)=>{LS[k]=String(v);}, removeItem:k=>{delete LS[k];}},
      navigator:{userAgent:'Mozilla/5.0 (Macintosh)', maxTouchPoints:0}, Notification:{permission:'granted'},
      document:{addEventListener(n){ heard[n]=(heard[n]||0)+1; }, visibilityState:'visible'},
      PH:{isLive:()=>true, chatPilotMe:()=>opts.pilot!==false, chatPilotKnown:()=>true, profileOf:()=>({id:'u-me'}),
        email:p=>p.mail, realMe:()=>({mail:'priya.tatum@example.com', first:'Priya'})},
      PH_AUTH:{tokenFor:()=>Promise.resolve('TOK'), idToken:()=>Promise.resolve('GOOD')},
      fetch:async (url, o)=>{ o=o||{}; calls.push({url, method:o.method||'GET', body:o.body});
        const R=(st,b)=>({ok:st>=200&&st<300, status:st, json:async()=>b});
        if(/\/api\/chatseal$/.test(url)) return R(200, {ok:true, url:LIVE+'/api/chatnote?d=SEALED', clientState:'CS', cert:'CERT', certId:'hb-chat-test'});
        if(/\/subscriptions$/.test(url)) return R(201, {id:'sub-1', expirationDateTime:new Date(Date.now()+3*864e5-15*60e3).toISOString()});
        if(/\/subscriptions\//.test(url) && o.method==='PATCH') return (opts.gone || (opts.goneIds||[]).indexOf(decodeURIComponent(url.split('/subscriptions/')[1]))>=0) ? R(404, {error:{message:'gone'}}) : R(200, {expirationDateTime:new Date(Date.now()+3*864e5).toISOString()});
        if(/\/subscriptions\//.test(url) && o.method==='DELETE') return R(204, {});
        return R(404, {}); }};
    w.window=w; w.self=w; w.PushManager=function(){}; const reg={pushManager:{getSubscription:async()=>({toJSON:()=>SUB, endpoint:SUB.endpoint, unsubscribe:async()=>true})}};
    w.navigator.serviceWorker={getRegistration:async()=>reg, register:async()=>reg, ready:Promise.resolve(reg)};
    if(opts.rec){ const db={'ph_alertdev_priya.tatum@example.com':JSON.parse(JSON.stringify(opts.rec))};
      w.PH_STORE={get:async k=>db[k] ? JSON.parse(JSON.stringify(db[k])) : null, readFailed:()=>false,
        update:async (k, fn)=>{ const nx=fn(db[k] ? JSON.parse(JSON.stringify(db[k])) : null); if(nx!==undefined) db[k]=nx; return nx; }};
      w._db=db; }
    vm.createContext(w); vm.runInContext(SRC, w);
    return {A:w.PH_ALERTS, LS, calls, timers, heard, db:w._db};
  }
  /* 09/12/2026: the sender stays awake while Home-Brace is open - a knock every few minutes, empty, nothing done with it */
  { const k=page({}); const a=await k.A.warmServer(), b=await k.A.warmServer();
    const knocks=k.calls.filter(c=>c.url===LIVE+'/api/chatnote');
    t('keep awake: one empty knock at the sender, not again within 4 minutes', a==='knocked' && b==='fine' && knocks.length===1 && knocks[0].method==='POST' && knocks[0].body==='');
    sent.length=0; const r0=await run(note, {method:'POST', query:{}, body:''});
    t('keep awake: the sender answers an empty knock at once and sends nothing', r0.status===202 && sent.length===0); }
  let p=page({});
  let x=await p.A.chatLink();
  const made=p.calls.find(c=>/\/subscriptions$/.test(c.url)), mb=made && JSON.parse(made.body);
  t('page: a pilot member with alerts on gets a link: sealed by the sender, then asked of Microsoft with their own sign-in', x==='made' &&
    p.calls.findIndex(c=>/\/api\/chatseal$/.test(c.url)) < p.calls.indexOf(made) && JSON.parse(p.calls.find(c=>/chatseal/.test(c.url)).body).idt==='GOOD');
  t('page: Microsoft is asked for THEIR chats only, new messages only, encrypted to our certificate, with the renew notices',
    mb && mb.resource==='/users/u-me/chats/getAllMessages' && mb.changeType==='created' && mb.includeResourceData===true && mb.encryptionCertificate==='CERT' &&
    mb.encryptionCertificateId==='hb-chat-test' && mb.clientState==='CS' && mb.notificationUrl===LIVE+'/api/chatnote?d=SEALED' && mb.lifecycleNotificationUrl===LIVE+'/api/chatnote?d=SEALED&l=1');
  t('page: for just under 3 days (Microsoft’s longest), kept on this device', Date.parse(mb.expirationDateTime)-Date.now() < 3*864e5 && Date.parse(mb.expirationDateTime)-Date.now() > 2.9*864e5 &&
    JSON.parse(p.LS.ph_chat_link).id==='sub-1' && JSON.parse(p.LS.ph_chat_link).ep===SUB.endpoint);
  const n0=p.calls.length; x=await p.A.chatLink();
  t('page: the next visit with more than 2 days left asks nothing', x==='fine' && p.calls.length===n0);
  p=page({ls:{ph_chat_link:JSON.stringify({id:'sub-1', exp:Date.now()+864e5, ep:SUB.endpoint})}});
  x=await p.A.chatLink();
  t('page: under 2 days left -> renewed (PATCH), nothing new made', x==='renewed' && p.calls.some(c=>c.method==='PATCH') && !p.calls.some(c=>/\/subscriptions$/.test(c.url)));
  p=page({gone:true, ls:{ph_chat_link:JSON.stringify({id:'sub-old', exp:Date.now()+864e5, ep:SUB.endpoint})}});
  x=await p.A.chatLink();
  t('page: it had run out at Microsoft -> a new one is made', x==='made' && JSON.parse(p.LS.ph_chat_link).id==='sub-1');
  p=page({ls:{ph_chat_link:JSON.stringify({id:'sub-old', exp:Date.now()+2.5*864e5, ep:'https://fcm.googleapis.com/fcm/send/OLD'})}});
  x=await p.A.chatLink();
  t('page: this device’s alert address changed -> the old link is removed and a new one made', x==='made' && p.calls.some(c=>c.method==='DELETE' && /sub-old/.test(c.url)));
  p=page({pilot:false, ls:{ph_chat_link:JSON.stringify({id:'sub-1', exp:Date.now()+2.5*864e5, ep:SUB.endpoint})}});
  x=await p.A.chatLink();
  t('page: no longer in the pilot (or a guest) -> the link is removed at Microsoft', x==='removed' && p.calls.some(c=>c.method==='DELETE' && /sub-1/.test(c.url)) && !p.LS.ph_chat_link);
  p=page({pilot:false}); x=await p.A.chatLink();
  t('page: not in the pilot -> nothing asked of anyone', x==='off' && p.calls.length===0);
  /* ---------- KEEP EVERY LINK AWAKE (02/12/2026, Cory: chat alerts "sometimes" don't come - "it should be the same for everyone") ---------- */
  const MIN=60e3;
  p=page({ls:{ph_chat_link:JSON.stringify({id:'sub-1', exp:Date.now()+2.9*864e5, ep:SUB.endpoint, chk:Date.now()-30*MIN})}});
  x=await p.A.chatLink();
  t('awake: a link renewed under 45 minutes ago is left alone (nothing asked of Microsoft)', x==='fine' && p.calls.length===0 && p.A.AWAKE===45*MIN);
  p=page({ls:{ph_chat_link:JSON.stringify({id:'sub-1', exp:Date.now()+2.9*864e5, ep:SUB.endpoint, chk:Date.now()-46*MIN})}});
  x=await p.A.chatLink();
  t('awake: 45 minutes on, this device’s link is renewed (renewing = confirmed with a fresh sign-in) - it used to wait 12 hours',
    x==='renewed' && p.calls.some(c=>c.method==='PATCH' && /sub-1/.test(c.url)) && JSON.parse(p.LS.ph_chat_link).chk>Date.now()-MIN);
  await p.A.chatLink();
  t('awake: a round every 5 minutes while a page is open - started once, on screen or not - and again on coming back', p.timers.join()===String(5*MIN) && p.heard.visibilitychange===1);
  const PHONE={endpoint:'https://fcm.googleapis.com/fcm/send/phone', keys:{p256dh:'P', auth:'A'}}, OLDP={endpoint:'https://web.push.apple.com/old', keys:{p256dh:'P', auth:'A'}};
  p=page({rec:{v:1, d:[{s:SUB, k:'Windows computer', at:'a'}]}});
  await p.A.chatLink(); await new Promise(r=>setTimeout(r, 5));
  const me1=p.db['ph_alertdev_priya.tatum@example.com'].d[0];
  t('awake: a new link is written on this device’s entry - until when (ci) and its id (li) - so their other devices can keep it awake', me1.li==='sub-1' && Date.parse(me1.ci)>Date.now()+2.9*864e5);
  p=page({goneIds:['sub-old'], ls:{ph_chat_link:JSON.stringify({id:'sub-1', exp:Date.now()+2.9*864e5, ep:SUB.endpoint, chk:Date.now()})},
    rec:{v:1, d:[{s:SUB, k:'Windows computer', at:'a', li:'sub-1', ci:'x'}, {s:PHONE, k:'Android phone', at:'b', li:'sub-ph', ci:'y'}, {s:OLDP, k:'iPhone', at:'c', li:'sub-old', ci:'z'}]}});
  x=await p.A.linksAwake();
  const pat=p.calls.filter(c=>c.method==='PATCH').map(c=>decodeURIComponent(c.url.split('/subscriptions/')[1])).sort().join();
  const d2=p.db['ph_alertdev_priya.tatum@example.com'].d;
  t('awake: an open page renews ALL the person’s OTHER devices’ links (their phone stays awake while their work computer has Home-Brace open)', x==='renewed 1' && pat==='sub-old,sub-ph');
  t('awake: a link Microsoft says is gone is taken off its entry (that device makes a new one when it opens Home-Brace); the rest untouched',
    !d2[2].li && !d2[2].ci && d2[1].li==='sub-ph' && d2[0].li==='sub-1' && d2.length===3);
  const n2=p.calls.length; x=await p.A.linksAwake();
  t('awake: ...then nothing again for 45 minutes', x==='fine' && p.calls.length===n2);
  t('awake: a device saving itself again keeps its link id', p.A._rec.addDevice({v:1, d:[{s:SUB, k:'Mac', at:'a', ci:'c', li:'sub-9'}]}, SUB, 'Mac', 'b', 'i1').d[0].li==='sub-9');
  p=page({pilot:false, rec:{v:1, d:[{s:PHONE, k:'Android phone', at:'b', li:'sub-ph'}]}}); x=await p.A.linksAwake();
  t('awake: someone without chat -> nothing asked of anyone', x==='off' && p.calls.length===0);

  /* ---------- ONE ALERT PER CHAT MESSAGE (the phone's side, v1/sw.js) ---------- */
  { const SW=fs.readFileSync(path.join(__dirname,'..','v1','sw.js'),'utf8'), store={}, shown=[], badges=[];
    const caches={ open:()=>Promise.resolve({ match:k=>Promise.resolve(k in store ? {text:()=>Promise.resolve(store[k])} : undefined), put:(k,r)=>r.text().then(v=>{ store[k]=v; }) }) };
    class Resp{ constructor(b){ this.b=b; } text(){ return Promise.resolve(this.b); } }
    const worker=()=>{ const L={}; const self={ addEventListener:(n,f)=>{ L[n]=f; }, navigator:{ setAppBadge:n=>{ badges.push(n); return Promise.resolve(); } }, caches,
      registration:{ showNotification:(title, o)=>{ shown.push(Object.assign({title}, o)); return Promise.resolve(); }, scope:'https://x/v1/' }, clients:{ matchAll:()=>Promise.resolve([]), claim:()=>Promise.resolve() }, skipWaiting:()=>{} };
      vm.runInNewContext(SW, { self, caches, Response:Resp, Promise, URL, console, Math, String, parseInt, JSON, Set, Array, setTimeout });
      return async m=>{ let w; L.push({ data:{ json:()=>m }, waitUntil:q=>{ w=q; } }); await w; }; };
    let push=worker();
    await Promise.all([push({title:'Quinn', body:'hi', tag:'hb-chat', mid:'m1'}), push({title:'Quinn Quill', body:'hi', tag:'hb-chat', mid:'m1'})]);
    t('sw: the same message twice (from Home-Brace AND from Microsoft, even arriving together) -> ONE alert: the second only quietly re-shows it',
      shown.length===2 && shown.filter(x=>x.renotify===true && !x.silent).length===1 && shown.filter(x=>x.silent===true && x.renotify===false).length===1 && badges.join()==='1');
    push=worker();                                                     // the phone put the worker to sleep in between
    await push({title:'Quinn', body:'hi', tag:'hb-chat', mid:'m1'});
    t('sw: ...remembered after the phone has put the worker to sleep', shown[2].silent===true && badges.join()==='1');
    await push({title:'Quinn', body:'next one', tag:'hb-chat', mid:'m2'}); await push({title:'Payroll', body:'due', tag:'hb-pay'}); await push({title:'Payroll', body:'due', tag:'hb-pay'});
    t('sw: a new message alerts; alerts without an id (payroll, tasks...) always alert', shown[3].renotify===true && !shown[3].silent && !shown[4].silent && !shown[5].silent && badges.join()==='1,2,3,4');
    t('sw: the ids it remembers are only chat message ids', JSON.parse(store['ph-seen-mids']).join()==='m1,m2'); }
  /* AN IPHONE DOESN'T REPLACE (04/12/2026): the repeat closes the alert it repeats, so one stays on the screen. */
  { const SW=fs.readFileSync(path.join(__dirname,'..','v1','sw.js'),'utf8'), store={}, screen=[]; let slow=0;
    const caches={ open:()=>Promise.resolve({ match:k=>Promise.resolve(k in store ? {text:()=>Promise.resolve(store[k])} : undefined), put:(k,r)=>r.text().then(v=>{ store[k]=v; }) }) };
    class Resp{ constructor(b){ this.b=b; } text(){ return Promise.resolve(this.b); } }
    const L={}; const self={ addEventListener:(n,f)=>{ L[n]=f; }, navigator:{}, caches,
      registration:{ scope:'https://x/v1/',
        showNotification:(title, o)=>{ const n=Object.assign({title, open:true}, o); n.close=()=>{ n.open=false; };            // an iPhone: a new one is ADDED, same tag or not
          return new Promise(r=>setTimeout(()=>{ screen.push(n); r(); }, slow)); },                                                // ...and it is on the screen a moment later
        getNotifications:()=>Promise.resolve(screen.filter(n=>n.open)) },
      clients:{ matchAll:()=>Promise.resolve([]), claim:()=>Promise.resolve() }, skipWaiting:()=>{} };
    vm.runInNewContext(SW, { self, caches, Response:Resp, Promise, URL, console, Math, String, parseInt, JSON, Set, Array, setTimeout });
    const push=async m=>{ let w; L.push({ data:{ json:()=>m }, waitUntil:q=>{ w=q; } }); await w; };
    const open=()=>screen.filter(n=>n.open);
    await push({title:'Heather', body:'Yes for sure', tag:'hb-chat', mid:'x1'});
    await push({title:'Heather', body:'Yes for sure', tag:'hb-chat', mid:'x1'});
    t('sw (iPhone): the same message twice -> ONE alert on the screen (the repeat replaces the first)', open().length===1 && screen.length===2 && open()[0].silent===true);
    await push({title:'Heather', body:'And this', tag:'hb-chat', mid:'x2'});
    t('sw (iPhone): a different message stays as its own alert', open().length===2 && open().some(n=>n.data.mid==='x1') && open().some(n=>n.data.mid==='x2'));
    await push({title:'Payroll', body:'due', tag:'hb-pay'}); await push({title:'Payroll', body:'due', tag:'hb-pay'});
    t('sw (iPhone): alerts without an id never close anything', open().length===4);
    t('sw: every push still shows an alert (an iPhone stops delivering otherwise)', screen.length===5);
    /* 09/12/2026 (Cory: double alerts, both "now"; a repeat 10 minutes later DID replace the first on his iPhone): two copies
       arriving TOGETHER - the second looked for the first before the phone had put it on the screen, found nothing, and
       both stayed. */
    slow=30;
    await Promise.all([push({title:'Heather', body:'Ok cool', tag:'hb-chat-a', mid:'y1'}), push({title:'Heather', body:'Ok cool', tag:'hb-chat-a', mid:'y1'})]);
    t('sw (iPhone): the same message twice AT THE SAME MOMENT -> still ONE alert on the screen', open().filter(n=>n.data.mid==='y1').length===1 && screen.filter(n=>n.data.mid==='y1').length===2);
    await Promise.all([push({title:'Quinn', body:'one', tag:'hb-chat-b', mid:'y2'}), push({title:'Avery', body:'two', tag:'hb-chat-c', mid:'y3'})]);
    t('sw (iPhone): two DIFFERENT messages at the same moment -> both stay', open().some(n=>n.data.mid==='y2') && open().some(n=>n.data.mid==='y3')); }
  { const PUSH=fs.readFileSync(path.join(API,'push','index.js'),'utf8'), CH=fs.readFileSync(path.join(__dirname,'..','v1','chat.html'),'utf8');
    t('sender: passes the message id on (capped)', /if \(b\.mid\) message\.mid = clip\(b\.mid, 120\);/.test(PUSH));
    t('chat page: every message and forward alerts with its id, to every device (no more skipping the instant-link phone)',
      /tag:A\.chatTag \? A\.chatTag\(c\.id\) : 'hb-chat', mid:String\(mid\|\|''\)\}\)\.catch/.test(CH) && /\(m\.text\|\|''\), got\.id\|\|''\);/.test(CH) && /text, \(sent && sent\.id\)\|\|''\);/.test(CH) && !/skipInstant/.test(CH+SRC)); }

  const AL=SRC, U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
  t('page: turning alerts off removes the link first; turning them on makes it; every page keeps it up for a pilot member',
    /async function disable\(\)\{\n\s*await chatUnlink\(\);/.test(AL) && /await saveMine\(j\);\n\s*chatLink\(\);/.test(AL) &&
    /if\(chatPilotMe\(\)\)\{ alertsReady\(\)\.then\(function\(A\)\{ if\(A && A\.chatLink\) A\.chatLink\(\); \}\); chatUnreadStart\(\); \}/.test(U) && /chatPilotKnown:\(\)=>CHATPILOT!==null/.test(U));
  t('page: the live site only; only with alerts on on this device', /function chatLinkWanted\(\)\{ return ON && LIVE && CHAT_INSTANT && !!\(global\.PH && PH\.chatPilotMe && PH\.chatPilotMe\(\)\) && state\(\)==='on' && !!saved\(\); \}/.test(AL));
  const DEP=fs.readFileSync(path.join(__dirname,'..','deploy','deploy-production.sh'),'utf8'), GI=fs.readFileSync(path.join(__dirname,'..','.gitignore'),'utf8');
  t('deploy: ships the certificate next to the sender and refuses without it; the private key is never in git',
    /\[ -f "\$REPO\/deploy\/\.chatcert\.json" \] \|\| \{/.test(DEP) && /cp "\$REPO\/deploy\/\.chatcert\.json" "\$API\/chatcert\.json"/.test(DEP) && /deploy\/\.chatcert\.json/.test(GI) && /api-push\/chatcert\.json/.test(GI));
  t('server: no Microsoft secret, no app permission - the person’s own sign-in asks Microsoft; the sender only keeps its own keys',
    !/client_secret|clientSecret|\.default/.test(fs.readFileSync(path.join(API,'chatkeys.js'),'utf8')+fs.readFileSync(path.join(API,'chatnote','index.js'),'utf8')+fs.readFileSync(path.join(API,'chatseal','index.js'),'utf8')));
  console.log(pass+' passed, '+fail+' failed'); process.exit(fail?1:0);
})().catch(e=>{ console.log('  FAIL  crashed: '+(e && e.stack || e)); process.exit(1); });
