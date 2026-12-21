/* PRIVATE SECTIONS AND "ONLY CERTAIN PEOPLE", LOCKED IN SHAREPOINT TOO.

       node test/seclock.test.js

   03/12/2026. Cory: an employee files section "where only the OMs for that specific location and admins can see the
   folders" - "they are also completely secure ...?" They weren't: every Home-Brace member could still open them in
   SharePoint. "We should do that automatically", "build it in the sandbox but make sure it works", and "she does share
   with just some OMs" (item by item, "Only certain people").
   Part 1 holds the PLAN (seclock.js) to exactly what Documents shows each person - made-up people and offices only.
   Part 2 holds docs.js lockApply to its fence against a stand-in SharePoint that, like the real one, copies the folder
   above's people onto an item the moment it gets its own permissions: only practice-wide groups and what Home-Brace gave
   are ever taken off; a named person it never gave, a link, Home-Brace Documents itself, Sensitive Material and anything
   outside a section are never touched. Part 3 checks Admin is wired to it. */
const fs=require('fs'), vm=require('vm'), path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };

/* ---------- Part 1: the plan ---------- */
const box={}; vm.createContext(box); vm.runInContext(read('seclock.js'), box, {filename:'seclock.js'});
const L=box.PH_SECLOCK;
const RANK={none:0,view:1,add:2,edit:3,manage:4};
const GRID={
  'Admin':{admin:'manage', hr:'manage', officedocs:'manage', sec_emp:'manage', sec_mgr:'manage', sec_open:'manage', sec_brand:'manage', sec_some:'manage'},
  'Office Managers':{hr:'view', officedocs:'edit'},
  'Staff':{hr:'view'},
  'Executive Team':{hr:'edit'},
};
const BASE='Home-Brace Documents';
const ctx={
  offices:['Lehi','Provo','Draper'], brandOf:{Lehi:'FFO', Provo:'FFO', Draper:'SUN'},
  levelForTeams:(teams,k)=>teams.reduce((best,tm)=>{ const l=(GRID[tm]||{})[k]||'none'; return RANK[l]>RANK[best]?l:best; },'none'),
  teamsSeeAll:teams=>teams.indexOf('Executive Team')>=0,
  path:(f,s)=>BASE+'/'+f+(s?'/'+s:''),
};
const P=(name,email,teams,offices,access)=>({name,email,teams,offices,access});
const people=[
  P('Ava Admin','ava@x.test',['Admin'],['All offices']),
  P('Olivia OM','olivia@x.test',['Office Managers'],['Lehi']),
  P('Oscar OM','oscar@x.test',['Office Managers'],['Provo']),
  P('Sam Staff','sam@x.test',['Staff'],['Lehi']),
  P('Sara Staff','sara@x.test',['Staff'],['Provo']),
  P('Erin Exec','erin@x.test',['Executive Team'],[]),
  P('Nate Noemail','',['Staff'],['Lehi']),
  P('Pia Override','pia@x.test',['Staff'],['Lehi'],{sec_emp:'manage'}),
  P('Zed Blocked','zed@x.test',['Office Managers'],['Lehi'],{officedocs:'none'}),
];
const S={
  hr:{k:'hr',n:'HR',folder:'HR',structure:'plain'},
  officedocs:{k:'officedocs',n:'Office Docs',folder:'Office Docs',structure:'byLocation'},
  sec_emp:{k:'sec_emp',n:'Employee Files',folder:'Employee Files',structure:'byLocation',teamMode:'all',teams:[]},
  sec_mgr:{k:'sec_mgr',n:'Managers Only',folder:'Managers Only',structure:'plain',teamMode:'some',teams:['office managers']},
  sec_open:{k:'sec_open',n:'Open',folder:'Open',structure:'plain',teamMode:'all'},
  sec_brand:{k:'sec_brand',n:'By Brand',folder:'By Brand',structure:'byBrand',teamMode:'all'},
  sec_some:{k:'sec_some',n:'Provo Only',folder:'Provo Only',structure:'plain',teamMode:'all',locMode:'some',locs:['Provo']},
  sensitive:{k:'sensitive',n:'Sensitive Material',folder:'Sensitive Material',structure:'plain'},
};
const secs=Object.values(S);
const pth=(...a)=>[BASE].concat(a).join('/');
const keys=o=>Object.keys(o||{}).sort().join(',');

// Which sections are private
t('HR (everyone sees it whole) is not private', !L.foldersPrivate(S.hr,people,ctx));
t('Office Docs (OMs only, per office) is private', L.foldersPrivate(S.officedocs,people,ctx));
t('a per-office section everyone sees is private: each office sees only its own folder', L.foldersPrivate(S.sec_emp,people,ctx));
t('a section only some teams see is private (teams matched without caring about capitals)', L.foldersPrivate(S.sec_mgr,people,ctx));
t('a section everyone sees whole is not private', !L.foldersPrivate(S.sec_open,people,ctx));
t('a per-brand section is private (Lehi staff see FFO, not SUN)', L.foldersPrivate(S.sec_brand,people,ctx));
t('a section only some offices see is private', L.foldersPrivate(S.sec_some,people,ctx));

// Levels mirror Documents
const lv=(name,sec)=>L.level(L.person(people.find(p=>p.name===name),ctx),sec,ctx);
t('a person\'s own Admin -> People setting beats the team grid', lv('Pia Override',S.sec_emp)==='manage' && lv('Zed Blocked',S.officedocs)==='none');
t('a custom section the grid gives nothing to falls back to its own "who can see it"', lv('Sam Staff',S.sec_emp)==='view' && lv('Sam Staff',S.sec_mgr)==='none' && lv('Olivia OM',S.sec_mgr)==='view');
t('outside a section\'s offices: nothing (unless admin or every office)', lv('Sam Staff',S.sec_some)==='none' && lv('Sara Staff',S.sec_some)==='view' && lv('Erin Exec',S.sec_some)==='view' && lv('Ava Admin',S.sec_some)==='manage');

// Nothing happens to a section nobody said yes to
{ const pl=L.plan(secs,people,{},ctx,[]);
  t('no section locked: nothing planned at all', !Object.keys(pl.want).length);
  t('...but it still says which are private', pl.secs.officedocs.private && !pl.secs.hr.private && !pl.secs.sensitive); }

// Office Docs, locked
{ const pl=L.plan(secs,people,{officedocs:{}},ctx,[]);
  t('locked per-office section: its own folder only for people who see every office', keys(pl.want[pth('Office Docs')])==='ava@x.test');
  t('Lehi folder: Lehi\'s office manager (edit -> write) and admins - not Lehi staff, not Provo\'s OM, not someone set to None',
    keys(pl.want[pth('Office Docs','Lehi')])==='ava@x.test,olivia@x.test' && pl.want[pth('Office Docs','Lehi')]['olivia@x.test']==='write');
  t('Provo folder: Provo\'s OM and admins', keys(pl.want[pth('Office Docs','Provo')])==='ava@x.test,oscar@x.test');
  t('Draper folder (no OM): admins only - still locked', keys(pl.want[pth('Office Docs','Draper')])==='ava@x.test');
  t('only the locked section is planned', Object.keys(pl.want).every(p=>p.indexOf(pth('Office Docs'))===0));
  t('every folder is marked as the section\'s', Object.keys(pl.want).every(p=>pl.pathSec[p]==='officedocs') && pl.secs.officedocs.folders.length===4); }

// A teams-only section: view -> read
{ const pl=L.plan(secs,people,{sec_mgr:{}},ctx,[]);
  const w=pl.want[pth('Managers Only')];
  t('teams-only section: OMs read, admin write, nobody else', keys(w)==='ava@x.test,olivia@x.test,oscar@x.test,zed@x.test' && w['olivia@x.test']==='read' && w['ava@x.test']==='write');
  t('the executive team (not on it) doesn\'t get it', !w['erin@x.test']); }

// Per brand
{ const pl=L.plan(secs,people,{sec_brand:{}},ctx,[]);
  t('per-brand: FFO folder for Lehi and Provo people, not Draper-only ones', !!pl.want[pth('By Brand','FFO')]['sam@x.test'] && !!pl.want[pth('By Brand','FFO')]['sara@x.test']);
  t('per-brand: SUN folder not for Lehi staff', !pl.want[pth('By Brand','SUN')]['sam@x.test'] && !!pl.want[pth('By Brand','SUN')]['erin@x.test']);
  t('per-brand: the section folder itself only for every-office people', keys(pl.want[pth('By Brand')])==='ava@x.test,erin@x.test'); }

// No email
{ const pl=L.plan(secs,people,{sec_emp:{}},ctx,[]);
  t('someone with no email is named, never given a blank', pl.noEmail.indexOf('Nate Noemail')>=0 && !Object.keys(pl.want).some(p=>pl.want[p]['']!==undefined)); }

// Sensitive Material is never planned (it has its own list)
{ const pl=L.plan(secs,people,{sensitive:{}},ctx,[{id:'S1',path:pth('Sensitive Material','x'),aud:{teams:['Admin']}}]);
  t('Sensitive Material is never planned here', !Object.keys(pl.want).length); }

// "Only certain people" - Heather's employee folders
const EMP=[
  {id:'E1', path:pth('Employee Files','Lehi','Sam Staff'), aud:{teams:['Office Managers'], offices:['Lehi']}},
  {id:'E2', path:pth('Employee Files','Provo','Sara Staff'), aud:{teams:['office managers'], offices:['Provo']}},
  {id:'E3', path:pth('Employee Files','Lehi','Sam Staff','Reviews'), aud:null},                 // locked before, setting since taken off
  {id:'R1', path:pth('Employee Files','Lehi'), aud:{teams:['Office Managers']}},                 // an office's own folder: never an item lock
  {id:'X1', path:'Somewhere Else/file.pdf', aud:{teams:['Staff']}},                               // outside every section
];
{ const pl=L.plan(secs,people,{sec_emp:{}},ctx,EMP);
  const e1=pl.want[pth('Employee Files','Lehi','Sam Staff')];
  t('an employee folder: Lehi\'s OMs (read), admins and the section\'s managers (write) - nobody else',
    keys(e1)==='ava@x.test,olivia@x.test,pia@x.test,zed@x.test' && e1['olivia@x.test']==='read' && e1['ava@x.test']==='write' && e1['pia@x.test']==='write');
  t('...not the employee\'s office staff, not another office\'s OM', !e1['sam@x.test'] && !e1['oscar@x.test']);
  t('...and not the executive team: Home-Brace doesn\'t show it to them either (they aren\'t on its teams)', !e1['erin@x.test']);
  t('team names on an item match without caring about capitals', keys(pl.want[pth('Employee Files','Provo','Sara Staff')])==='ava@x.test,oscar@x.test');
  t('an item inside a folder set to "Only certain people" follows that folder\'s setting too',
    keys(pl.want[pth('Employee Files','Lehi','Sam Staff','Reviews')])===keys(e1));
  t('the items are locked by id', pl.ids[pth('Employee Files','Lehi','Sam Staff')]==='E1' && pl.ids[pth('Employee Files','Lehi','Sam Staff','Reviews')]==='E3');
  t('an office\'s own folder is never an item lock; anything outside a section is ignored',
    pl.ids[pth('Employee Files','Lehi')]===undefined && !pl.want['Somewhere Else/file.pdf']);
  t('the section counts its items set to "Only certain people"', pl.secs.sec_emp.items===2);
  t('the office folders are locked too: Lehi for Lehi\'s people (and every-office people), not Provo\'s',
    !!pl.want[pth('Employee Files','Lehi')]['sam@x.test'] && !pl.want[pth('Employee Files','Lehi')]['sara@x.test'] && !!pl.want[pth('Employee Files','Lehi')]['erin@x.test']); }

// Items in a section that is NOT private: only the items are locked
{ const items=[{id:'H1', path:pth('HR','Write-ups'), aud:{teams:['Office Managers']}}];
  const p0=L.plan(secs,people,{},ctx,items);
  t('items in a section nobody said yes to: counted, not planned', p0.secs.hr.items===1 && !Object.keys(p0.want).length);
  const pl=L.plan(secs,people,{hr:{}},ctx,items);
  t('HR locked: the folder itself is left alone (everyone sees it), only the item is locked', !pl.want[pth('HR')] && pl.secs.hr.folders.length===0);
  t('the item: OMs and admins - not staff, not the exec team (Edit is not Manage)', keys(pl.want[pth('HR','Write-ups')])==='ava@x.test,olivia@x.test,oscar@x.test,zed@x.test'); }

// Who would lose access (the question before an admin says yes)
{ const r=L.losers(S.officedocs,people,ctx,0);
  t('losers: everyone Home-Brace doesn\'t show Office Docs to, by name, A-Z',
    r.none.join('|')==='Erin Exec|Nate Noemail|Pia Override|Sam Staff|Sara Staff|Zed Blocked' && r.see===3);
  const e=L.losers(S.sec_emp,people,ctx,64);
  t('losers: a section everyone sees loses nobody outright; the items are counted', e.none.length===0 && e.items===64 && e.partial>0); }

// Records
{ const pl=L.plan(secs,people,{officedocs:{}},ctx,[]);
  const m=L.managed(pl,{[pth('Old')]:{'a@x.test':'read'}});
  t('managed: everything planned plus anywhere Home-Brace gave before', m[pth('Office Docs','Lehi')] && m[pth('Old')] && !m[pth('HR')]);
  const mg=L.migrate({[pth('Office Docs','Lehi')]:['Olivia@x.test'], [pth('HR')]:['b@x.test']}, m);
  t('the Documents sync\'s edit rights on a locked folder move to the lock\'s record as write; the rest stay',
    mg.moved[pth('Office Docs','Lehi')]['olivia@x.test']==='write' && mg.keep[pth('HR')][0]==='b@x.test' && !mg.keep[pth('Office Docs','Lehi')]);
  const f=L.follow({'A/old':{'a@x.test':'read'}, 'B':{'b@x.test':'write'}}, {E1:'A/old'}, {E1:'A/new'});
  t('an item moved since it was locked: its record follows it', keys(f)==='A/new,B' && f['A/new']['a@x.test']==='read');
  t('follow is pure (the record passed in is unchanged)', (g=>{ L.follow(g,{E1:'x'},{E1:'y'}); return !!g.x; })({x:{a:'read'}})); }

/* ---------- Part 2: docs.js lockApply against a SharePoint that copies permissions down ---------- */
function SP(){
  const sp={items:{}, next:1, calls:[]};
  const grp=(id,name,role)=>({id, roles:[role], grantedToV2:{siteGroup:{displayName:name}}});
  const usr=(id,em,role)=>({id, roles:[role], grantedToV2:{user:{email:em, displayName:em}}});
  sp.grp=grp; sp.usr=usr;
  const root={id:'ROOT', name:'', folder:true, children:[], parent:null, own:[grp('OWN','Home-Brace Owners','owner'), grp('MEM','Home-Brace Members','write')]};
  sp.items.ROOT=root;
  sp.add=(par,name,folder,own)=>{ const it={id:'I'+(sp.next++), name, parent:par.id, children:[], folder:folder!==false, own:own||null}; sp.items[it.id]=it; par.children.push(it.id); return it; };
  const pathOf=it=>{ const a=[]; for(let x=it; x && x.id!=='ROOT'; x=sp.items[x.parent]) a.unshift(x.name); return a.join('/'); };
  const find=p=>{ let cur=root; for(const s of p.split('/').filter(Boolean)){ cur=cur.children.map(id=>sp.items[id]).find(c=>c.name.toLowerCase()===s.toLowerCase()); if(!cur) return null; } return cur; };
  const eff=it=>it.own ? it.own : eff(sp.items[it.parent]);
  // Like SharePoint: the first change on an item that inherits gives it its own copy of the permissions above.
  const breakIt=it=>{ if(!it.own) it.own=JSON.parse(JSON.stringify(eff(sp.items[it.parent]))); };   // same ids (a group's id is its name, live)
  const view=it=>{ const par=sp.items[it.parent]; return {id:it.id, name:it.name, folder:it.folder?{childCount:it.children.length}:undefined,
    file:it.folder?undefined:{}, parentReference:{driveId:'D1', id:par.id, path:par.id==='ROOT'?'/drive/root:':'/drive/root:/'+pathOf(par).split('/').map(encodeURIComponent).join('/')}}; };
  sp.find=find; sp.root=root; sp.eff=eff; sp.pathOf=pathOf;
  const resp=(status,body)=>({status, ok:status<300, json:()=>Promise.resolve(body)});
  const none=()=>({status:204, ok:true, json:()=>Promise.resolve({})});
  sp.fetch=async (url,o)=>{
    const method=(o&&o.method)||'GET'; sp.calls.push({method,url,body:(o&&o.body)||''});
    const u=new URL(url), p=decodeURIComponent(u.pathname.replace(/^\/v1\.0/,'')); let m;
    if(p==='/sites/omegaorthodontics.sharepoint.com:/sites/Home-Brace') return resp(200,{id:'site1'});
    if(p==='/sites/site1/drive') return resp(200,{id:'D1'});
    if((m=/^\/drives\/D1\/root:\/(.+):\/permissions$/.exec(p)) && method==='GET'){ const it=find(m[1]); return it?resp(200,{value:JSON.parse(JSON.stringify(eff(it)))}):resp(404,{error:{message:'itemNotFound'}}); }
    if((m=/^\/drives\/D1\/root:\/(.+)$/.exec(p)) && method==='GET'){ const it=find(m[1]); return it?resp(200,view(it)):resp(404,{error:{message:'itemNotFound'}}); }
    if((m=/^\/drives\/D1\/(?:root|items\/([^/]+))\/children$/.exec(p)) && method==='POST'){
      const par=m[1]?sp.items[m[1]]:root, b=JSON.parse(o.body); if(!par) return resp(404,{error:{message:'itemNotFound'}});
      if(par.children.some(id=>sp.items[id].name.toLowerCase()===b.name.toLowerCase())) return resp(409,{error:{message:'exists'}});
      return resp(201, view(sp.add(par,b.name,true)));
    }
    if((m=/^\/drives\/D1\/items\/([^/]+)\/permissions$/.exec(p)) && method==='GET'){ const it=sp.items[m[1]]; return it?resp(200,{value:JSON.parse(JSON.stringify(eff(it)))}):resp(404,{error:{message:'itemNotFound'}}); }
    if((m=/^\/drives\/D1\/items\/([^/]+)\/permissions\/([^/]+)$/.exec(p)) && method==='DELETE'){
      const it=sp.items[m[1]]; if(!it) return resp(404,{error:{message:'itemNotFound'}});
      breakIt(it); const i=it.own.findIndex(x=>x.id===m[2]); if(i<0) return resp(404,{error:{message:'itemNotFound'}});
      it.own.splice(i,1); return none();
    }
    if((m=/^\/drives\/D1\/items\/([^/]+)\/invite$/.exec(p)) && method==='POST'){
      const it=sp.items[m[1]]; if(!it) return resp(404,{error:{message:'itemNotFound'}});
      breakIt(it); const b=JSON.parse(o.body), out=[];
      b.recipients.forEach(r=>{
        const mine=it.own.find(x=>x.grantedToV2 && x.grantedToV2.user && x.grantedToV2.user.email===r.email && !x.link);
        if(mine){ b.roles.forEach(ro=>{ if(mine.roles.indexOf(ro)<0) mine.roles.push(ro); }); out.push(mine); return; }   // one permission per person
        const g=usr('P'+(sp.next++), r.email, b.roles[0]); it.own.push(g); out.push(g);
      });
      return resp(200,{value:out});
    }
    if((m=/^\/drives\/D1\/items\/([^/]+)$/.exec(p)) && method==='GET'){ const it=sp.items[m[1]]; return it?resp(200,view(it)):resp(404,{error:{message:'itemNotFound'}}); }
    return resp(400,{error:{message:'unexpected '+method+' '+p}});
  };
  return sp;
}
function loadDocs(sp){
  const store={get:()=>Promise.resolve(null), update:()=>Promise.resolve({unchanged:true})};
  const c={console,Promise,JSON,Math,Date,Object,Array,String,Number,Error,RegExp,URL,setTimeout,clearTimeout,encodeURIComponent,decodeURIComponent,
    PH_AUTH:{token:()=>Promise.resolve('tok')}, PH_STORE:store, fetch:sp.fetch};
  c.window=c; vm.createContext(c); vm.runInContext(read('docs.js'),c,{filename:'docs.js'});
  c.PH_DOCS.setRetryWaits([1,1]);
  return c.PH_DOCS;
}
const writes=sp=>sp.calls.filter(c=>c.method!=='GET');
const emails=list=>list.filter(x=>x.grantedToV2&&x.grantedToV2.user).map(x=>x.grantedToV2.user.email).sort().join(',');
const hasGroup=(list,n)=>list.some(x=>x.grantedToV2&&x.grantedToV2.siteGroup&&x.grantedToV2.siteGroup.displayName===n);

(async()=>{
  const sp=SP(), D=loadDocs(sp);
  const base=sp.add(sp.root,BASE,true,[sp.grp('OWN','Home-Brace Owners','owner'), sp.grp('MEM','Home-Brace Members','read'), sp.grp('VIS','Home-Brace Visitors','read'), sp.usr('C1','cory@x.test','write')]);
  const emp=sp.add(base,'Employee Files',true), lehi=sp.add(emp,'Lehi',true), samF=sp.add(lehi,'Sam Staff',true), rev=sp.add(samF,'Reviews',true);
  const sens=sp.add(base,'Sensitive Material',true,[sp.grp('OWN','Home-Brace Owners','owner')]);
  sp.add(sp.root,'Elsewhere',true);

  // The fence
  t('inSection: a folder inside a section yes; Home-Brace Documents itself, Sensitive Material, outside, ".." no',
    D.inSection(BASE+'/Employee Files/Lehi') && !D.inSection(BASE) && !D.inSection(BASE+'/') && !D.inSection(BASE+'/Sensitive Material/x') &&
    !D.inSection(BASE+'/Sensitive Material') && !D.inSection('Elsewhere/x') && !D.inSection(BASE+'/a/../b') && !D.inSection(BASE+'/a//b'));
  for(const bad of [BASE, BASE+'/Sensitive Material', BASE+'/Sensitive Material/x', 'Elsewhere', BASE+'/../Elsewhere']){
    let refused=false; try{ await D.lockApply({path:bad},{'a@x.test':'read'},{},{}); }catch(e){ refused=!!e.fenced; }
    t('refused, nothing changed: '+bad, refused);
  }
  { let refused=false; try{ await D.lockApply({path:BASE+'/Employee Files/Lehi', id:base.id},{},{},{}); }catch(e){ refused=!!e.fenced; }
    t('refused when the id given is Home-Brace Documents itself, whatever the path says', refused); }
  t('nothing was written by any refused call', writes(sp).length===0);
  t('Home-Brace Documents is open to the practice', await D.baseOpen());

  // An office's folder
  const r1=await D.lockApply({path:BASE+'/Employee Files/Lehi'}, {'olivia@x.test':'write','sam@x.test':'read','ava@x.test':'write'}, {}, {});
  const lp=sp.eff(lehi);
  t('the office folder: the people given, the whole-practice groups off', emails(lp).indexOf('olivia@x.test')>=0 && emails(lp).indexOf('sam@x.test')>=0 && !hasGroup(lp,'Home-Brace Members') && !hasGroup(lp,'Home-Brace Visitors'));
  t('...site owners kept', hasGroup(lp,'Home-Brace Owners'));
  t('...a named person Home-Brace didn\'t give is kept and named (a site owner decides)', emails(lp).indexOf('cory@x.test')>=0 && r1.others.indexOf('cory@x.test')>=0);
  t('...reported locked, 3 given, 2 groups off', r1.locked && r1.gave.length===3 && r1.removed===2);
  t('...in ONE invite for the two editors and one for the reader', sp.calls.filter(c=>/\/invite$/.test(c.url)).length===2);
  t('Home-Brace Documents itself is untouched: the practice can still open it', await D.baseOpen() && hasGroup(base.own,'Home-Brace Members') && base.own.length===4);
  t('the section folder above is untouched (still inherits)', emp.own===null);

  // An employee's folder, set to "Only certain people" - SharePoint copies Lehi's people onto it
  const before=writes(sp).length;
  const r2=await D.lockApply({path:BASE+'/Employee Files/Lehi/Sam Staff', id:samF.id}, {'olivia@x.test':'read','ava@x.test':'write'},
    {}, {'olivia@x.test':true,'sam@x.test':true,'ava@x.test':true});
  const sp2=sp.eff(samF);
  t('the employee folder: the employee\'s office staff (copied down from Lehi) are taken off', emails(sp2).indexOf('sam@x.test')<0);
  t('...the OM and admin stay; the OM keeps the role Home-Brace wants', emails(sp2).indexOf('olivia@x.test')>=0 && emails(sp2).indexOf('ava@x.test')>=0);
  t('...a named person Home-Brace never gave stays (and is named)', emails(sp2).indexOf('cory@x.test')>=0 && r2.others.indexOf('cory@x.test')>=0);
  t('...Lehi itself still has its staff', emails(sp.eff(lehi)).indexOf('sam@x.test')>=0);
  t('...it\'s locked', r2.locked && samF.own!==null);
  t('...took back only the copied-down staff member', r2.took.length===1 && r2.took[0].em==='sam@x.test' && r2.took[0].above===true && writes(sp).length>before);

  // The same again: nothing to do = one read, no writes
  const w0=writes(sp).length, g0=sp.calls.length;
  const r3=await D.lockApply({path:BASE+'/Employee Files/Lehi/Sam Staff', id:samF.id}, {'olivia@x.test':'read','ava@x.test':'write'},
    {'olivia@x.test':'read','ava@x.test':'write'}, {'olivia@x.test':true,'sam@x.test':true,'ava@x.test':true});
  t('run again with nothing to change: no writes', writes(sp).length===w0 && r3.locked && !r3.gave.length && !r3.took.length);
  t('...and just one look at the item', sp.calls.slice(g0).filter(c=>/\/permissions$/.test(c.url)).length===1);

  // A change of role: take back first, then give
  const c0=sp.calls.length;
  const r4=await D.lockApply({path:BASE+'/Employee Files/Lehi/Sam Staff', id:samF.id}, {'olivia@x.test':'write','ava@x.test':'write'},
    {'olivia@x.test':'read','ava@x.test':'write'}, {});
  const seq=sp.calls.slice(c0).filter(c=>c.method!=='GET').map(c=>/invite$/.test(c.url)?'give':'take');
  t('a new role: the old one taken back BEFORE the new one is given', seq.join(',')==='take,give' && r4.gave.length===1 && r4.took.length===1);
  t('...and she ends with edit', sp.eff(samF).some(x=>x.grantedToV2.user && x.grantedToV2.user.email==='olivia@x.test' && x.roles.indexOf('write')>=0));

  // A share link is never removed - only reported
  samF.own.push({id:'LNK', roles:['read'], link:{scope:'organization', type:'view'}});
  const r5=await D.lockApply({path:BASE+'/Employee Files/Lehi/Sam Staff', id:samF.id}, {'olivia@x.test':'write','ava@x.test':'write'},
    {'olivia@x.test':'write','ava@x.test':'write'}, {});
  t('an organisation-wide share link is never removed: named, and the item is not called locked', samF.own.some(x=>x.id==='LNK') && r5.links===1 && !r5.locked);
  samF.own=samF.own.filter(x=>x.id!=='LNK');                                    // (a site owner removed it)

  // Gone
  const r6=await D.lockApply({path:BASE+'/Employee Files/Lehi/Gone', id:'NOPE'}, {'a@x.test':'read'}, {}, {});
  t('an item that went (deleted, recycle bin): reported gone, nothing made, nothing thrown', r6.gone===true && !sp.find(BASE+'/Employee Files/Lehi/Gone'));

  // A folder not there yet is made (an office folder for a new office) - an item never is
  const r7=await D.lockApply({path:BASE+'/Employee Files/Draper'}, {'ava@x.test':'write'}, {}, {});
  t('an office folder not there yet is made, then locked', !!sp.find(BASE+'/Employee Files/Draper') && r7.locked);

  // Ten at a time
  const many={}; for(let i=0;i<12;i++) many['p'+i+'@x.test']='read';
  const c1=sp.calls.length;
  await D.lockApply({path:BASE+'/Employee Files/Lehi'}, Object.assign({}, many), {}, {});
  t('twelve people: two invites (ten, then two)', sp.calls.slice(c1).filter(c=>/invite$/.test(c.url)).length===2);

  // Where items are, by id
  const info=await D.itemInfo([rev.id, 'NOPE']);
  t('itemInfo: an item\'s path now, by id', info[rev.id] && info[rev.id].path===BASE+'/Employee Files/Lehi/Sam Staff/Reviews' && info[rev.id].folder===true);
  t('itemInfo: one that went is null', info.NOPE===null);
  t('itemInfo only reads', sp.calls.filter(c=>/items\/(NOPE|I\d+)\?/.test(c.url)).every(c=>c.method==='GET'));

  // The guard Admin checks
  base.own=base.own.filter(x=>x.id!=='MEM');
  t('baseOpen says so when the practice can no longer open Home-Brace Documents', !(await D.baseOpen()));
  t('Sensitive Material was never touched', sens.own.length===1);

  /* ---------- Part 3: Admin is wired to it ---------- */
  const A=read('admin.html'), ST=read('store.js');
  t('Admin loads seclock.js after docs.js', /docs\.js\?v=[^"]+"><\/script>\s*<script src="seclock\.js\?v=/.test(A));
  t('every Teams & Access change also re-runs the lock (syncEdit -> syncLocks)', /function syncEdit\(\)\{[\s\S]{0,300}syncLocks\(\);/.test(A));
  t('the "Private sections" panel is on Document Sections', /sensHTML\(\)\+lockPanelHTML\(\)/.test(A));
  t('Teams & Access says when something private is still open in SharePoint (desktop and phone)', (A.match(/paySyncHTML\(\)\+(vendSyncHTML\(\)\+)?lockNoticeHTML\(\)/g)||[]).length===2);
  t('the lock asks before an existing section (Lock it -> a yes in a dialog)', /function lockGo\(\)/.test(A) && /AD\.lockGo\(\)/.test(A) && /lockAsk,lockClose,lockGo,lockSyncNow/.test(A));
  t('a NEW private section locks itself', /if\(made\) lockIfNewPrivate\(made\)/.test(A));
  t('the lock never runs on a list that didn\'t read', /syncBlocked\(KEYS\)/.test(A) && /'ph_docmeta'\]/.test(A));
  t('the Documents edit sync leaves the lock\'s folders alone', /const owned=lockManaged\(\)\|\|\{\}/.test(A) && /if\(!owned\[pth\]\) want\[pth\]/.test(A) && /if\(!owned\[pth\]\) \(rec\[pth\]/.test(A));
  t('...and stops when the lock\'s records didn\'t read', /syncBlocked\(\[LOCK_KEY,LOCK_GIVEN\]\)/.test(A));
  t('folders before items, shallowest first, with the Home-Brace Documents check after each level', /P\.ids\[p\]\?'1':'0'/.test(A) && /PH_DOCS\.baseOpen\(\)\.then\(still=>\{ if\(!still\) alarm=true; \}\)/.test(A));
  t('the records it shrinks are allowed to shrink (store housekeeping)', /'ph_lockgrants', 'ph_seclocks'/.test(ST));

  console.log(bad.length ? bad.map(n=>'  FAIL '+n).join('\n') : '');
  console.log(ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})().catch(e=>{ console.log('  FAIL crashed: '+(e&&e.stack||e)); process.exit(1); });
