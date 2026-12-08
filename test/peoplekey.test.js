/* WHICH SLOT DOES A PERSON'S SETTINGS GO IN?
       node test/peoplekey.test.js

   17/09/2026. Heather: staff locations wrong on Admin, right on Team, and her fixes
   not sticking. The ph_people history showed why - one entry keyed by the literal
   string "emp:" whose office changed on nearly every save:

       47.0 22:16:19  emp: Lubbock      51.0 22:19:58  emp: Lubbock
       48.0 22:16:26  emp: Clovis       54.0 15:00:16  emp: All offices
       53.0 23:22:15  emp: Lubbock      55.0 15:00:41  emp: Carlsbad

   admin.html built that key as `email || 'emp:'+emp`. Anyone with NO email and NO
   employee id therefore collapsed to "emp:" - one shared slot for all of them. Editing
   one overwrote the last, and on load that single office was stamped onto every one of
   them, over the correct roster. The Team page was right because it never reads these.

   Two more things the same data exposed:
   - user.js looked these up by EMAIL ONLY, so for anyone whose roster row has no email
     an admin's team and office settings never reached their actual permissions.
   - an override can change a person's email and employee id, and the key was computed
     AFTER that - so editing someone could move their own slot. */
const fs=require('fs'), vm=require('vm'), path=require('path');
const V1=path.join(__dirname,'..','v1');

function load(ls){
  const LS=ls||{}, listeners={};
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
    fetch:(u)=>String(u).indexOf('_people.json')>=0
      ? Promise.resolve({ok:true, json:()=>Promise.resolve(
          JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8')))})
      : Promise.reject(new Error('offline'))};
  ctx.window=ctx; ctx.globalThis=ctx; ctx.self=ctx; ctx.addEventListener=ctx.document.addEventListener;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(V1,'_staff.js'),'utf8'),ctx,{filename:'_staff.js'});
  vm.runInContext(fs.readFileSync(path.join(V1,'user.js'),'utf8'),ctx,{filename:'user.js'});
  return ctx;
}

const ok=[],bad=[];
const t=(n,v)=>{ (v?ok:bad).push(n); };

const PH=load().PH;

t('PH.personKey exists', typeof PH.personKey==='function');
if(typeof PH.personKey!=='function'){
  console.log('  FAIL  PH.personKey exists\n\n0 passed, 1 failed');
  process.exit(1);
}

/* ---- 1. THE BUG: no email, no employee id. These are two different people. ---- */
const ghost1={name:'Jolene Jessup',    email:'', empId:''};
const ghost2={name:'Leah Langley',  email:'', empId:''};
const k1=PH.personKey(ghost1), k2=PH.personKey(ghost2);
t('two people with no email and no employee id get DIFFERENT slots', k1!==k2);
t('neither slot is the shared bucket "emp:"', k1!=='emp:' && k2!=='emp:');
t('neither slot is empty', !!k1 && !!k2);

/* ---- 2. The 21 entries already saved are keyed by email. They must still resolve. ---- */
t('someone with an email keys to that email, as already stored',
  PH.personKey({name:'Quinn Quill', email:'quinn@farnsworthorthodontics.com', empId:'k3x9pa'})
    === 'quinn@farnsworthorthodontics.com');
t('and case and spacing do not make a second slot',
  PH.personKey({name:'x', email:'  QUINN@Farnsworthorthodontics.COM '})
    === 'quinn@farnsworthorthodontics.com');

/* ---- 3. No email but a real employee id: their own slot, as before. ---- */
t('employee id gives its own slot',
  PH.personKey({name:'Jolene Jessup', email:'', empId:'m2b7qe'}) === 'emp:m2b7qe');
t('and six Hobbs staff get six different slots',
  new Set(['m2b7qe','v8c1rt','p5d0wy','h6f3zn','t9g4us','w1j8lk']
    .map(id=>PH.personKey({name:'n'+id, email:'', empId:id}))).size === 6);

/* ---- 4. Editing someone must not move their own slot. An override can change their
          email and employee id; the key was computed after that. ---- */
const before=PH.personKey({name:'Dr. Daniel Fairbanks', email:'', empId:''});
const after =PH.personKey({name:'Dr. Daniel Fairbanks', email:'', empId:''});
t('the slot is stable for the same person', before===after);
t('and it is derived from the roster, not from an edited field',
  PH.personKey({name:'Dr. Daniel Fairbanks', email:'', empId:''}) ===
  PH.personKey({name:'Dr. Daniel Fairbanks'}));

/* ---- 5. Every one of the 70 real people gets a unique slot. ---- */
{
  const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8')).people;
  const keys=rows.map(r=>PH.personKey(r));
  t('all 70 real staff get a slot', keys.every(k=>!!k));
  t('all 70 slots are unique', new Set(keys).size===rows.length);
  t('no real person lands in the shared bucket', keys.indexOf('emp:')<0);
}

/* ---- 6. THE PERMISSIONS GAP. An admin sets someone's team and office in Admin. That
          has to reach what the person actually sees when they sign in - including when
          their roster row has no email and the slot is therefore not their address. ---- */
function permissionsGap(){
  const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8')).people;
  const mia=rows.find(r=>r.name==='Jolene Jessup');
  const slot=PH.personKey(mia);
  const ovr={}; ovr[slot]={teams:['Office Managers'], locs:['Hobbs']};
  const E=load({ ph_people: JSON.stringify(ovr) });
  return E.PH.rosterReady.then(function(){
  // She signs in with a Microsoft address the roster does not list.
  E.PH.setProfile({displayName:'Jolene Jessup', mail:'marmenta@farnsworthorthodontics.com',
                   userPrincipalName:'marmenta@farnsworthorthodontics.com',
                   jobTitle:'', department:'', officeLocation:''});
  t('an admin-set office reaches the person even when their slot is not their email',
    JSON.stringify(E.PH.offices())==='["Hobbs"]');
  t('and so does the admin-set team',
    (E.PH.me().teams||[]).indexOf('Office Managers')>=0);
  });
}

/* ---- 7. A DOCTOR THE ROSTER HAS NO EMAIL FOR (11/11/2026). The real case: the roster says "Dr. <name>" with no
          address; Microsoft says "<name>" (no title); Heather types the address in Admin. Made-up doctor below. ---- */
function doctorNoEmail(){
  const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8')).people;
  const doc=rows.find(r=>r.name==='Dr. Daniel Fairbanks');
  const profile=(name, mail)=>({displayName:name, mail, userPrincipalName:mail, jobTitle:'', department:'', officeLocation:''});
  // a) Nothing typed in Admin: the name alone, without the "Dr.", finds the row.
  const A=load({});
  return A.PH.rosterReady.then(function(){
    A.PH.setProfile(profile('Daniel Fairbanks', 'daniel@example.com'));
    t('a doctor whose Microsoft name has no "Dr." still gets their roster team', (A.PH.me().teams||[]).indexOf('Executive Team')>=0);
    // b) Microsoft's name doesn't match at all, but an admin typed the address in Admin > People.
    const ovr={}; ovr[PH.personKey(doc)]={email:'dfairbanks@example.com'};
    const B=load({ ph_people: JSON.stringify(ovr) });
    return B.PH.rosterReady.then(function(){
      B.PH.setProfile(profile('DF', 'DFairbanks@example.com'));
      t('an email an admin typed in Admin links the person when they sign in', (B.PH.me().teams||[]).indexOf('Executive Team')>=0);
      // c) ...and what the admin set for them comes with it.
      const ovr2={}; ovr2[PH.personKey(doc)]={email:'dfairbanks@example.com', teams:['Executive Team'], locs:['All offices']};
      const C=load({ ph_people: JSON.stringify(ovr2) });
      return C.PH.rosterReady.then(function(){
        C.PH.setProfile(profile('DF', 'dfairbanks@example.com'));
        t('and so do the teams and offices the admin set', (C.PH.me().teams||[]).indexOf('Executive Team')>=0 && C.PH.offices()==='all');
        // d) A stranger is still nobody: no roster email, no admin email, no name.
        const D=load({ ph_people: JSON.stringify(ovr) });
        return D.PH.rosterReady.then(function(){
          D.PH.setProfile(profile('Nobody Known', 'nobody@example.com'));
          t('someone the roster and Admin don\'t know still gets least access', JSON.stringify(D.PH.me().teams)==='["Staff"]');
        });
      });
    });
  });
}

/* ---- 8. A ROLE'S NAME, NOT A PERSON'S (12/11/2026). The real case: a mailbox Microsoft calls "Clovis Treatment
          Coordinator" is one person's own address on the staff list, and the dashboard said "Clovis Treatment
          Coordinator last saved". Made-up people below. ---- */
function roleName(){
  const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','people.json'),'utf8')).people;
  const profile=(name, mail)=>({displayName:name, mail, userPrincipalName:mail, jobTitle:'', department:'', officeLocation:''});
  const A=load({});
  return A.PH.rosterReady.then(function(){
    A.PH.setProfile(profile('Carlsbad Treatment Coordinator', 'gabriela@farnsworthorthodontics.com'));
    const me=A.PH.me();
    t('a mailbox Microsoft names after the role shows the staff list’s name', A.PH.name(me)==='Gabriela Garrison' && me.first==='Gabriela');
    t('...and only the name changes: same teams and office as before', (me.teams||[]).indexOf('Office Managers')>=0 && JSON.stringify(A.PH.offices())==='["Carlsbad"]');
    const B=load({});
    return B.PH.rosterReady.then(function(){
      B.PH.setProfile(profile('Gabriela Smith', 'gabriela@farnsworthorthodontics.com'));
      t('a Microsoft name that shares a word with the list is kept (it may be the newer one)', B.PH.name(B.PH.me())==='Gabriela Smith');
      const C=load({});
      return C.PH.rosterReady.then(function(){
        C.PH.setProfile(profile('Lubbock Clinic', 'front.desk@example.com'));
        t('an account the staff list doesn’t have keeps Microsoft’s name', C.PH.name(C.PH.me())==='Lubbock Clinic');
        const C2=load({});
        return C2.PH.rosterReady.then(function(){
        C2.PH.setProfile(profile('Carlsbad Clinic', 'gabriela@farnsworthorthodontics.com'));
        t('a clinic login shows the person the staff list has for its address (Cory 08/12: "Always the person name")', C2.PH.name(C2.PH.me())==='Gabriela Garrison');
        const kel=rows.find(r=>/"Kel"/.test(r.name)), ovr={}; ovr[PH.personKey(kel)]={email:'kel.desk@example.com'};
        const D=load({ ph_people: JSON.stringify(ovr) });
        return D.PH.rosterReady.then(function(){
          D.PH.setProfile(profile('Hobbs Front Desk', 'kel.desk@example.com'));
          t('an email an admin typed counts too, and a nickname in quotes is the first name', D.PH.name(D.PH.me())==='Kel Nesbitt');
          const doc=rows.find(r=>r.name==='Dr. Daniel Fairbanks'), o2={}; o2[PH.personKey(doc)]={email:'dfairbanks@example.com'};
          const E=load({ ph_people: JSON.stringify(o2) });
          return E.PH.rosterReady.then(function(){
            E.PH.setProfile(profile('DF', 'dfairbanks@example.com'));
            t('"Dr." never becomes the first name', E.PH.me().first==='Daniel' && E.PH.name(E.PH.me())==='Daniel Fairbanks');
          });
        });
        });
      });
    });
  });
}

Promise.resolve(permissionsGap()).then(doctorNoEmail).then(roleName).then(function(){
  console.log(ok.map(s=>'  PASS  '+s).join('\n'));
  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
});
