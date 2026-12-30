/* CHANGING A PERSON'S NAME IN HOME-BRACE.
       node test/rename.test.js

   01/12/2026. Heather: "Where can I change an employee's name? I don't see the option. One of our girls got divorced
   and wants to update her last name." Cory: "Its important they can change names and not rely on microsoft."
   Admin -> People now has First name / Last name / Goes by. The name is kept with the person's other settings
   (ph_people, in their own fixed slot) - never written into the staff list - so their slot, their dates and everything
   keyed to them stay theirs. Made-up people only (test/fixtures/people.json). */
const fs=require('fs'), vm=require('vm'), path=require('path');
const V1=path.join(__dirname,'..','v1');
const FILE=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8'));
function load(ls, shared, opts){
  const LS=ls||{}, listeners={}; shared=shared||{};
  const mk=()=>({style:{},classList:{add(){},remove(){},contains(){return false}},children:[],
    appendChild(c){this.children.push(c);return c},remove(){},setAttribute(){},getAttribute(){return null},
    querySelector(){return null},querySelectorAll(){return []},addEventListener(){},insertBefore(){},
    set innerHTML(v){this._h=v}, get innerHTML(){return this._h||''},
    set textContent(v){this._t=v}, get textContent(){return this._t||''}});
  const ctx={console,Promise,Date,JSON,Math,Object,Array,String,Number,RegExp,Set,
    isNaN,parseInt,parseFloat,setTimeout,clearTimeout,encodeURIComponent,decodeURIComponent,
    localStorage:{getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}},
    location:{hostname:'kind-hill-00da87410.3.azurestaticapps.net',pathname:'/v1/admin.html',
              search:'',origin:'https://x',assign(){},reload(){}},
    CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
    document:{readyState:'complete',documentElement:mk(),body:mk(),head:mk(),createElement:mk,
      getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],
      addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f)},
      dispatchEvent:e=>{(listeners[e.type]||[]).forEach(f=>f(e));return true}},
    navigator:{userAgent:'node'},
    fetch:(u,o)=>{
      if(String(u).indexOf('_people.json')>=0){ shared.__fileFetches=(shared.__fileFetches||0)+1;
        if(shared.__noFile) return Promise.resolve({ok:false});
        return Promise.resolve({ok:true, json:()=>Promise.resolve(FILE)}); }
      // Graph writes land in `shared`
      if(o && o.body){ const b=JSON.parse(o.body); const raw=b.Payload!==undefined?b.Payload:(b.fields&&b.fields.Payload);
        const title=(b.fields&&b.fields.Title)||shared.__lastKey; shared[title]=raw;
        if(title==='ph_roster') shared.__rosterWrites=(shared.__rosterWrites||0)+1; }
      return Promise.resolve({status:200,ok:true,json:()=>Promise.resolve({id:'1'})});
    }};
  ctx.window=ctx; ctx.globalThis=ctx; ctx.self=ctx; ctx.addEventListener=ctx.document.addEventListener;
  // A tiny Graph + store stand-in so PH_STORE.update() really reads then writes.
  ctx.PH_AUTH={ token:()=>Promise.resolve('t'), graph:p=>{
    if(/\/sites\/omega/.test(p)) return Promise.resolve({id:'site'});
    if(/lists\?/.test(p))        return Promise.resolve({value:[{id:'L',displayName:'HomeBraceData'}]});
    const vals=Object.keys(shared).filter(k=>k[0]!=='_').map((k,i)=>({id:String(i+1),
      lastModifiedDateTime:'2026-09-17T09:00:00Z', fields:{Title:k, Payload:shared[k]}}));
    // One row by id - how store.js reads a row's contents - or the list.
    const one=/\/items\/(\d+)\?/.exec(p);
    if(one){ const it=vals.find(v=>v.id===one[1]); return it?Promise.resolve(it):Promise.reject(new Error('Graph 404: itemNotFound')); }
    return Promise.resolve({value:vals});
  }};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(V1,'_staff.js'),'utf8'),ctx,{filename:'_staff.js'});
  // store.js first: the roster now comes from SharePoint, and user.js looks for PH_STORE
  // once every script has parsed (readyState is 'complete' here, so: immediately).
  vm.runInContext(fs.readFileSync(path.join(V1,'store.js'),'utf8'),ctx,{filename:'store.js'});
  if(opts && opts.profile) { /* set below, before user.js chains run */ }
  vm.runInContext(fs.readFileSync(path.join(V1,'user.js'),'utf8'),ctx,{filename:'user.js'});
  if(opts && opts.profile) ctx.PH.setProfile(opts.profile);
  // PATCH the stand-in so a PATCH to items/<id>/fields is recorded under the right key
  const origFetch=ctx.fetch;
  ctx.fetch=(u,o)=>{ const m=String(u).match(/items\/(\d+)\/fields/);
    if(m){ const keys=Object.keys(shared).filter(k=>k[0]!=='_'); shared.__lastKey=keys[Number(m[1])-1]; }
    return origFetch(u,o); };
  return {ctx, PH:ctx.PH, LS, shared,
          signIn:p=>{ ctx.PH.setProfile(p); ctx.document.dispatchEvent(new ctx.CustomEvent('ph-signed-in')); }};
}
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const settle=()=>new Promise(r=>setTimeout(r,30));
const read=f=>fs.readFileSync(path.join(V1,f),'utf8');

(async()=>{
  /* Brooke Barrow (employee id, no email) is now Brooke Hale; Dr. Daniel Fairbanks (neither) is now Dr. Dan Fairley */
  const OVR={'emp:f83fff':{teams:['Staff'], locs:['Carlsbad'], status:'Active', email:'', emp:'f83fff', role:'Clinical Asst', name:'Brooke Hale'},
             'name:dr. daniel fairbanks':{teams:['Doctors'], locs:['Hobbs'], status:'Active', email:'', emp:'', role:'', name:'Dr. Dan Fairley'}};
  const A=load({ph_people:JSON.stringify(OVR)}, {ph_people:JSON.stringify(OVR)});
  await A.PH.rosterReady; await A.PH.reloadPeople(); await settle();
  const row=A.PH.rosterRows().find(r=>r.empId==='f83fff'), view=A.PH.rosterView().find(r=>r.empId==='f83fff');
  t('the staff list itself is never changed (the name lives with the person’s settings)', row.name==='Brooke Barrow');
  t('everything that shows people shows the new name, and remembers the old one', view.name==='Brooke Hale' && view._was==='Brooke Barrow');
  t('...her slot does not move (employee id)', A.PH.personKey(view)===A.PH.personKey(row) && A.PH.personKey(row)==='emp:f83fff');
  const drRow=A.PH.rosterRows().find(r=>r.name==='Dr. Daniel Fairbanks'), drView=A.PH.rosterView().find(r=>r._was==='Dr. Daniel Fairbanks');
  t('someone with no email and no employee id keeps the slot their OLD name gave them', drView && drView.name==='Dr. Dan Fairley' && A.PH.personKey(drView)===A.PH.personKey(drRow) && A.PH.personKey(drRow)==='name:dr. daniel fairbanks');
  t('nobody else changes', A.PH.rosterView().filter(r=>r._was).length===2);

  /* signing in: Microsoft still has the old name - Home-Brace shows the new one */
  A.signIn({displayName:'Brooke Barrow', mail:'bbarrow@example.com', userPrincipalName:'bbarrow@example.com', jobTitle:'', department:'', officeLocation:''});
  await settle();
  t('signed in while Microsoft still says the old name: Home-Brace calls her Brooke Hale', A.PH.me().first==='Brooke' && A.PH.me().last==='Hale');
  t('...and she is still herself (her office from her settings)', JSON.stringify(A.PH.offices())==='["Carlsbad"]');
  const B=load({ph_people:JSON.stringify(OVR)}, {ph_people:JSON.stringify(OVR)});
  await B.PH.rosterReady; await B.PH.reloadPeople(); await settle();
  B.signIn({displayName:'Brooke Hale', mail:'bbarrow@example.com', userPrincipalName:'bbarrow@example.com', jobTitle:'', department:'', officeLocation:''});
  await settle();
  t('when Microsoft catches up with the new name she is still found (same office)', B.PH.me().last==='Hale' && JSON.stringify(B.PH.offices())==='["Carlsbad"]');

  /* celebrations: dates saved under the old slot are still hers */
  require(path.join(V1,'party.js')); const R=globalThis.PH_PARTY;
  t('celebrations: a renamed person with no email or id still matches the dates saved under their old name',
    R.keyOf(drView)==='name:dr. daniel fairbanks' && R.altKeys(drView).indexOf('name:dr. daniel fairbanks')>=0);

  /* Admin -> People */
  const AD=read('admin.html');
  t('Admin → People: First name, Last name and Goes by can be typed (no longer read-only "syncs from Microsoft")',
    /id="fFirst"[^>]*oninput="AD\.setName\(\\'first\\'/.test(AD) && /id="fLast"[^>]*oninput="AD\.setName\(\\'last\\'/.test(AD) && /id="fNick"/.test(AD) &&
    !/panel-lab">Person <span class="msbadge">SYNCS FROM MICROSOFT/.test(AD) && !/fldRO\('First name'/.test(AD));
  t('...saved with the person’s other settings, only when it differs from the staff list (putting it back clears it)',
    /access:u\.access, name:keepName\}/.test(AD) && /const keepName=newName===listName \? undefined : newName;/.test(AD) && /if\(!nm\.first\)\{ alert\('Type their first name\.'\)/.test(AD));
  t('...shown in Admin’s own list too, and the change is logged for admins', /if\(typeof o\.name==='string' && o\.name\.trim\(\)\)\{ const p=nameParts\(o\.name\)/.test(AD) && /'Name changed: '\+wasShown/.test(AD));
  { const a=AD.indexOf('function nameParts'), b=AD.indexOf('function applyOverride'); const S={}; vm.runInNewContext(AD.slice(a,b)+';S.nameParts=nameParts;S.nameJoin=nameJoin;', {S});
    const p=S.nameParts('Dr. Jane "JJ" Smith');
    t('a name in pieces and back: title, nickname and a two-part last name kept', p.dr && p.first==='Jane' && p.nick==='JJ' && p.last==='Smith' &&
      S.nameJoin(p)==='Dr. Jane "JJ" Smith' && S.nameJoin(S.nameParts('Ana de la Cruz'))==='Ana de la Cruz' && S.nameJoin({first:'Brooke', last:'Hale'})==='Brooke Hale'); }

  /* Payroll keeps its own list: a renamed person is never added a second time */
  const PAY=read('payroll.html');
  t('Payroll: a person renamed in Admin is matched by the old name too (never added twice, still suggested)',
    /nm\(r\._was\)/.test(PAY) && /r\._was && have\[String\(r\._was\)\.trim\(\)\.toLowerCase\(\)\]\) \|\| !key/.test(PAY) && /!\(r\._was && have\[String\(r\._was\)\.trim\(\)\.toLowerCase\(\)\]\) && !here\.some\(p=>PR\.sameName\(p, r\)\)\)/.test(PAY));

  /* Payroll follows Admin (Cory 01/12: "yes build it and deploy") - shown on top, Payroll's own list never rewritten */
  { const a=PAY.indexOf('function adminNames(){'), b=PAY.indexOf('const ownFirst=');
    const people=[{id:'a', first:'Brooke', last:'Barrow', email:''}, {id:'b', first:'Alex', last:'Rivera', email:'alex@x.com'},
                  {id:'c', first:'Sam', last:'Stone', email:''}, {id:'d', first:'Lexi', last:'Espinosa', email:''}];
    let ROSTER=[{name:'Brooke Hale', _was:'Brooke Barrow', email:''}, {name:'Alexandra Rivera-Cole', _was:'Alexandra Rivera', email:'alex@x.com'},
                {name:'Alexandra "Lexi" Hale', _was:'Alexandra "Lexi" Espinosa', email:''}];
    const PHX={rosterView:()=>ROSTER}, C={everyone:()=>people, PH:PHX, window:{PH:PHX}, PR:require(path.join(V1,'payrules.js')), LIVEPAY:true, S:{removed:{}}}; vm.createContext(C); vm.runInContext(PAY.slice(a,b)+';this.adminNames=adminNames;', C);
    const ch=C.adminNames();
    t('Payroll: a last name changed in Admin shows on the payroll sheet (matched by the old name)', ch && people[0].first==='Brooke' && people[0].last==='Hale');
    t('...matched by email, only the part that changed: Payroll\u2019s own "Alex" stays, the new last name shows', people[1].first==='Alex' && people[1].last==='Rivera-Cole');
    t('...matched through the nickname too (Payroll has "Lexi Espinosa")', people[3].first==='Lexi' && people[3].last==='Hale');
    t('...nobody else changes, and Payroll\u2019s own name is kept underneath', people[2].last==='Stone' && people[2]._pf===undefined && people[0]._pl==='Barrow' && people[1]._pf==='Alex');
    t('...running again changes nothing', C.adminNames()===false && people[0].last==='Hale');
    ROSTER=[]; C.adminNames();
    t('...put back in Admin = Payroll\u2019s own name again', people[0].last==='Barrow' && people[1].last==='Rivera' && people[3].last==='Espinosa');
    ROSTER=[{name:'Brooke Hale', _was:'Brooke Barrow', email:''}, {name:'Brooke Moss', _was:'Brooke Barrow', email:''}]; C.adminNames();
    t('...a name two staff-list people could own is left alone', people[0].last==='Barrow');
    t('Payroll: copying a person into another office\u2019s list writes Payroll\u2019s own name, never the shown one; the page redraws when Admin\u2019s names land late',
      /first:ownFirst\(p\), last:ownLast\(p\)/.test(PAY) && /first:ownFirst\(keep\), last:ownLast\(keep\)/.test(PAY) && /function render\(\)\{\n    adminNames\(\);/.test(PAY) && /else if\(LIVE\.ready && adminNames\(\)\) render\(\);/.test(PAY)); }

  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  ok.forEach(s=>console.log('  PASS  '+s));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})();
