/* DOCUMENTS IN SHAREPOINT, RUN FROM THE HUB - and nothing lost on the way.

       node test/docs.test.js

   30/09/2026. Cory: Heather should create folders from Home-Brace, drag files in, link
   files she already has, and "be able to remove folders she already created". Also:
   "Don't make a mistake take your time" and, from before, never delete data.

   The stand-in SharePoint below keeps a real folder tree, refuses a duplicate folder
   (409) the way SharePoint does, renames a clashing upload, takes big files in pieces,
   pages long folders, answers "busy" when told to, and moves removed items to a recycle
   bin instead of destroying them. These hold docs.js to: never overwrite, never touch
   anything outside "Home-Brace Documents", and un-link rather than delete a file kept
   elsewhere. */
const fs=require('fs'), vm=require('vm'), path=require('path');
const SRC=fs.readFileSync(path.join(__dirname,'..','v1','docs.js'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };

function SharePoint(){
  const sp={items:{}, next:1, calls:[], recycle:[], sessions:{}, shares:{}, perms:{}, fail:[], pageSize:200};
  const root={id:'ROOT', name:'', folder:true, children:[], parent:null};
  sp.items.ROOT=root;
  const kids=it=>it.children.map(id=>sp.items[id]);
  const pathOf=it=>{ const parts=[]; let x=it; while(x && x.id!=='ROOT'){ parts.unshift(x.name); x=sp.items[x.parent]; } return parts.join('/'); };
  const view=it=>{ const par=sp.items[it.parent]; const pp=par.id==='ROOT'?'/drive/root:':'/drive/root:/'+pathOf(par).split('/').map(encodeURIComponent).join('/');
    const v={id:it.id, name:it.name, webUrl:'https://omegaorthodontics.sharepoint.com/sites/Home-Brace/Shared%20Documents/'+encodeURI(pathOf(it)),
      size:it.size||0, lastModifiedDateTime:'2026-09-30T10:00:00Z', lastModifiedBy:{user:{displayName:'Priya Tatum'}},
      parentReference:{driveId:'D1', id:par.id, path:pp}};
    if(it.folder) v.folder={childCount:it.children.length}; else v.file={mimeType:it.type||''};
    return v; };
  const find=p=>{ let cur=root; for(const seg of p.split('/').filter(Boolean)){ const k=kids(cur).find(c=>c.name.toLowerCase()===seg.toLowerCase()); if(!k) return null; cur=k; } return cur; };
  const taken=(par,nm)=>kids(par).some(c=>c.name.toLowerCase()===nm.toLowerCase());
  const gone=it=>{ for(let x=it; x && x.id!=='ROOT'; x=sp.items[x.parent]) if(sp.recycle.includes(x)) return true; return false; };   // in the bin, or inside something that is
  const free=(par,nm)=>{ if(!taken(par,nm)) return nm; const d=nm.lastIndexOf('.'), b=d>0?nm.slice(0,d):nm, e=d>0?nm.slice(d):''; for(let n=1;;n++){ const c=b+' '+n+e; if(!taken(par,c)) return c; } };
  sp.add=(par,nm,folder,extra)=>{ const it=Object.assign({id:'I'+(sp.next++), name:nm, parent:par.id, children:[], folder:!!folder}, extra||{}); sp.items[it.id]=it; par.children.push(it.id); return it; };
  sp.find=find; sp.root=root; sp.view=view;
  sp.removeBehind=it=>{ const par=sp.items[it.parent]; par.children=par.children.filter(x=>x!==it.id); sp.recycle.push(it); };   // someone, in SharePoint itself
  const resp=(status,body)=>({status, ok:status<300, json:()=>Promise.resolve(body)});
  sp.fetch=async (url,o)=>{
    const method=(o&&o.method)||'GET', headers=(o&&o.headers)||{};
    sp.calls.push({method,url,headers,body:(o && typeof o.body==='string')?o.body:''});
    if(sp.fail.length && sp.fail[0].test(method,url)){ const f=sp.fail.shift(); return resp(f.status,{error:{message:'busy'}}); }
    let m;
    if((m=/^https:\/\/upload\.test\/s\/(\d+)$/.exec(url))){           // an upload session piece
      const s=sp.sessions[m[1]]; const r=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(headers['Content-Range']||'');
      if(r && !s.total) s.total=+r[3];                                 // the size, from the first piece
      if(!r || +r[1]!==s.got || +r[3]!==s.total || o.body.size!==(+r[2]-(+r[1])+1)) return resp(400,{error:{message:'bad range'}});
      s.got=+r[2]+1; s.pieces++;
      if(s.got<s.total) return resp(202,{nextExpectedRanges:[s.got+'-']});
      if(s.replace){ const it=sp.items[s.replace]; it.size=s.total; it.versions=(it.versions||1)+1; return resp(200, view(it)); }   // a new version, same item
      const it=sp.add(sp.items[s.parent], free(sp.items[s.parent], s.name), false, {size:s.total});
      return resp(201, view(it));
    }
    const u=new URL(url); const p=decodeURIComponent(u.pathname.replace(/^\/v1\.0/,'')); const q=u.searchParams;
    if(p==='/sites/omegaorthodontics.sharepoint.com:/sites/Home-Brace') return resp(200,{id:'site1'});
    if(p==='/sites/site1/drive') return resp(200,{id:'D1', webUrl:'https://omegaorthodontics.sharepoint.com/sites/Home-Brace/Shared%20Documents'});
    if((m=/^\/drives\/D1\/root:\/(.+):\/children$/.exec(p))){
      const it=find(m[1]); if(!it || !it.folder) return resp(404,{error:{message:'itemNotFound'}});
      const all=kids(it).map(view), skip=+(q.get('skip')||0), page=all.slice(skip, skip+sp.pageSize);
      const out={value:page}; if(skip+sp.pageSize<all.length) out['@odata.nextLink']='https://graph.microsoft.com'+u.pathname+'?skip='+(skip+sp.pageSize);
      return resp(200,out);
    }
    if((m=/^\/drives\/D1\/root:\/(.+):\/permissions$/.exec(p)) && method==='GET'){
      const it=find(m[1]); if(!it) return resp(404,{error:{message:'itemNotFound'}});
      return resp(200,{value: sp.perms[it.id] || [{id:'INH', roles:['write'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}, inheritedFrom:{path:'/'}}]});
    }
    if((m=/^\/drives\/D1\/root:\/(.+)$/.exec(p)) && method==='GET'){ const it=find(m[1]); return it?resp(200,view(it)):resp(404,{error:{message:'itemNotFound'}}); }
    if(p==='/drives/D1/root/children' || (m=/^\/drives\/D1\/items\/([^/:]+)\/children$/.exec(p))){
      const par=p==='/drives/D1/root/children'?root:sp.items[m[1]];
      if(!par || gone(par)) return resp(404,{error:{message:'itemNotFound'}});
      if(method==='GET') return resp(200,{value:kids(par).map(view)});
      const b=JSON.parse(o.body);
      if(b['@microsoft.graph.conflictBehavior']!=='fail') return resp(400,{error:{message:'expected fail'}});
      if(taken(par,b.name)) return resp(409,{error:{code:'nameAlreadyExists',message:'exists'}});
      return resp(201, view(sp.add(par,b.name,true)));
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+):\/(.+):\/content$/.exec(p)) && method==='PUT'){
      const par=sp.items[m[1]]; const how=q.get('@microsoft.graph.conflictBehavior');
      if(!par || gone(par)) return resp(404,{error:{message:'itemNotFound'}});
      if(how!=='rename') return resp(400,{error:{message:'expected rename'}});
      const it=sp.add(par, free(par,m[2]), false, {size:o.body.size, type:headers['Content-Type']});
      return resp(201, view(it));
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)\/content$/.exec(p)) && method==='PUT'){            // new content for an existing file
      const it=sp.items[m[1]]; if(!it || gone(it) || it.folder) return resp(404,{error:{message:'itemNotFound'}});
      it.size=o.body.size; it.type=headers['Content-Type']; it.versions=(it.versions||1)+1; return resp(200, view(it));
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)\/createUploadSession$/.exec(p)) && method==='POST'){
      const it=sp.items[m[1]]; if(!it || gone(it) || it.folder) return resp(404,{error:{message:'itemNotFound'}});
      const id=String(sp.next++); sp.sessions[id]={replace:it.id, got:0, total:0, pieces:0}; return resp(200,{uploadUrl:'https://upload.test/s/'+id});
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+):\/(.+):\/createUploadSession$/.exec(p)) && method==='POST'){
      if(!sp.items[m[1]] || gone(sp.items[m[1]])) return resp(404,{error:{message:'itemNotFound'}});
      const b=JSON.parse(o.body); if(!b.item || b.item['@microsoft.graph.conflictBehavior']!=='rename') return resp(400,{error:{message:'expected rename'}});
      const id=String(sp.next++); sp.sessions[id]={parent:m[1], name:m[2], got:0, total:0, pieces:0};
      sp.pendingTotal=id; return resp(200,{uploadUrl:'https://upload.test/s/'+id});
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)$/.exec(p)) && method==='PATCH' && JSON.parse(o.body).name!==undefined){   // a rename: new name, same item
      const it=sp.items[m[1]]; if(!it || gone(it)) return resp(404,{error:{message:'itemNotFound'}});
      if(q.get('@microsoft.graph.conflictBehavior')!=='fail') return resp(400,{error:{message:'expected fail'}});
      const nm=JSON.parse(o.body).name, par=sp.items[it.parent];
      if(kids(par).some(c=>c!==it && c.name.toLowerCase()===nm.toLowerCase())) return resp(409,{error:{code:'nameAlreadyExists',message:'exists'}});
      it.name=nm; return resp(200, view(it));
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)$/.exec(p)) && method==='PATCH'){                       // a move: new parent, same item
      const it=sp.items[m[1]]; if(!it || gone(it)) return resp(404,{error:{message:'itemNotFound'}});
      const b=JSON.parse(o.body), to=b.parentReference && sp.items[b.parentReference.id];
      if(!to || gone(to) || !to.folder) return resp(404,{error:{message:'itemNotFound'}});
      if(taken(to, it.name)) return resp(409,{error:{code:'nameAlreadyExists',message:'exists'}});
      const from=sp.items[it.parent]; from.children=from.children.filter(x=>x!==it.id); to.children.push(it.id); it.parent=to.id;
      return resp(200, view(it));
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)$/.exec(p)) && method==='DELETE'){
      const it=sp.items[m[1]]; if(!it || gone(it)) return resp(404,{error:{message:'itemNotFound'}});
      const par=sp.items[it.parent]; par.children=par.children.filter(x=>x!==it.id); sp.recycle.push(it);   // to the bin, not destroyed
      return {status:204, ok:true, json:()=>Promise.resolve({})};
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)\/invite$/.exec(p)) && method==='POST'){
      const it=sp.items[m[1]]; if(!it || gone(it)) return resp(404,{error:{message:'itemNotFound'}});
      const b=JSON.parse(o.body), perm={id:'P'+(sp.next++), roles:b.roles.slice(), grantedToV2:{user:{email:b.recipients[0].email, displayName:'x'}}};
      (sp.invites=sp.invites||[]).push({item:it.id, body:b});
      // Real SharePoint keeps ONE permission per person on an item: a second grant joins the first.
      const mine=sp.onePerPerson && (sp.perms[it.id]||[]).find(x=>!x.link && x.grantedToV2 && x.grantedToV2.user && x.grantedToV2.user.email===b.recipients[0].email);
      if(mine){ b.roles.forEach(r=>{ if(mine.roles.indexOf(r)<0) mine.roles.push(r); }); return resp(200,{value:[mine]}); }
      (sp.perms[it.id]=sp.perms[it.id]||[]).push(perm);
      return resp(200,{value:[perm]});
    }
    if((m=/^\/drives\/D1\/items\/([^/:]+)\/permissions\/([^/]+)$/.exec(p)) && method==='DELETE'){
      const list=sp.perms[m[1]]||[], i=list.findIndex(x=>x.id===m[2]); if(i<0) return resp(404,{error:{message:'itemNotFound'}});
      const u=list[i].grantedToV2 && list[i].grantedToV2.user;
      if(sp.denyDeleteFor && u && u.email===sp.denyDeleteFor) return resp(403,{error:{message:'accessDenied'}});
      list.splice(i,1); return {status:204, ok:true, json:()=>Promise.resolve({})};
    }
    if((m=/^\/shares\/([^/]+)\/driveItem$/.exec(p))){ const it=sp.shares[m[1]]; return it?resp(200,it):resp(404,{error:{message:'itemNotFound'}}); }
    if((m=/^\/drives\/([^/]+)\/items\/([^/]+)\/permissions$/.exec(p))){ if(!sp.items[m[2]] && !(m[2] in sp.perms)) return resp(404,{error:{message:'itemNotFound'}}); const pr=sp.perms[m[2]]; return pr instanceof Error?resp(403,{error:{message:'denied'}}):resp(200,{value:pr||[]}); }
    return resp(400,{error:{message:'unexpected '+method+' '+p}});
  };
  return sp;
}
function load(sp){
  const store={data:{}, writes:0,
    get:k=>Promise.resolve(store.data[k]===undefined?null:JSON.parse(JSON.stringify(store.data[k]))),
    update:(k,mut)=>{ const cur=store.data[k]===undefined?undefined:JSON.parse(JSON.stringify(store.data[k])); const nx=mut(cur);
      if(nx===undefined) return Promise.resolve({unchanged:true}); store.data[k]=nx; store.writes++; return Promise.resolve({value:nx}); }};
  const ctx={console,Promise,JSON,Math,Date,Object,Array,String,Number,Error,RegExp,URL,Blob,TextEncoder,btoa,setTimeout,clearTimeout,
    encodeURIComponent,decodeURIComponent,
    PH_AUTH:{token:()=>Promise.resolve('tok')}, PH_STORE:store, fetch:sp.fetch};
  ctx.window=ctx; vm.createContext(ctx); vm.runInContext(SRC,ctx,{filename:'docs.js'});
  ctx.PH_DOCS.setRetryWaits([2,2,2]);
  return {D:ctx.PH_DOCS, store, sp, ctx};
}
const file=(name,size,type)=>new File([new Uint8Array(size||10)], name, {type:type||'application/pdf'});
const calls=(sp,re,method)=>sp.calls.filter(c=>re.test(c.url)&&(!method||c.method===method));

(async()=>{
  /* 1. Names SharePoint will take - changed only where it has to be. */
  { const {D}=load(SharePoint());
    t('a forbidden character becomes a dash, the rest of the name stays', D.clean('Invoice: May?.pdf')==='Invoice- May-.pdf');
    t('"Insurance / W-9" is ONE folder, "Insurance - W-9"', D.path('Insurance / W-9')==='Home-Brace Documents/Insurance - W-9');
    t('path() nests section and office', D.path('Office Docs','Carlsbad')==='Home-Brace Documents/Office Docs/Carlsbad');
    t('under() goes several levels down for a dropped folder', D.under('Home-Brace Documents/HR','New Hire/Texas')==='Home-Brace Documents/HR/New Hire/Texas');
    t('a trailing dot or space is dropped (SharePoint refuses them)', D.clean('Notes. ')==='Notes');
    t('a reserved name is made safe, not refused', D.clean('CON')==='_CON');
    t('a very long name is shortened but keeps its extension', (n=>n.length<=200 && /\.docx$/.test(n))(D.clean('x'.repeat(260)+'.docx')));
    t('an empty name is "Untitled", never blank', D.clean('   ')==='Untitled');
    t('a link id is URL-safe base64 behind "u!"', /^u![A-Za-z0-9_-]+$/.test(D.shareId('https://omegaorthodontics.sharepoint.com/:x:/g/personal/heather/EaBc?e=1'))); }

  /* 2. Reading: an unstarted section is simply empty; folders and files come back sorted. */
  { const sp=SharePoint(), {D}=load(sp);
    const r0=await D.list(D.path('HR'));
    t('a section nobody has used yet reads as empty, not an error', r0.missing===true && !r0.files.length && !r0.folders.length);
    const base=sp.add(sp.root,'Home-Brace Documents',true), hr=sp.add(base,'HR',true);
    ['Policy 10.pdf','Policy 2.pdf','.DS_Store','Thumbs.db'].forEach(n=>sp.add(hr,n,false,{size:5}));
    sp.add(hr,'New Hire',true);
    const r=await D.list(D.path('HR'));
    t('folders and files are told apart', r.folders.length===1 && r.folders[0].name==='New Hire');
    t('numbers sort the way people read them (2 before 10)', r.files.map(f=>f.name).join('|')==='Policy 2.pdf|Policy 10.pdf');
    t('Mac and Windows clutter (.DS_Store, Thumbs.db) is not shown', !r.files.some(f=>/DS_Store|Thumbs/.test(f.name)));
    for(let i=0;i<250;i++) sp.add(hr,'Form '+i+'.pdf',false);
    const big=await D.list(D.path('HR'));
    t('a folder with more than one page of files is read to the end (252 files)', big.files.length===252);
    sp.fail.push({test:(m,u)=>/children/.test(u), status:503});
    const again=await D.list(D.path('HR'));
    t('SharePoint busy once: tried again, and the list came back', again.files.length===252);
    t('the site and library are looked up once, then remembered', calls(sp,/\/sites\/omegaorthodontics/).length===1 && calls(sp,/\/sites\/site1\/drive/).length===1); }

  /* 3. Folders: made when needed, never twice, never over a file. */
  { const sp=SharePoint(), {D}=load(sp);
    await D.ensureFolder(D.path('Office Docs','Carlsbad'));
    t('the whole path is made, one level at a time', !!sp.find('Home-Brace Documents/Office Docs/Carlsbad'));
    const n=sp.calls.length; await D.ensureFolder(D.path('Office Docs','Carlsbad'));
    t('asking again costs nothing (remembered)', sp.calls.length===n);
    const {D:D2}=load(sp);                                 // a second person, same moment
    await D2.ensureFolder(D2.path('Office Docs','Carlsbad'));
    t('a folder that already exists is used, not duplicated', sp.find('Home-Brace Documents/Office Docs').children.length===1);
    const hr=sp.add(sp.find('Home-Brace Documents'),'Vendors',false);   // a FILE where a folder should go
    let e=null; try{ await D.ensureFolder(D.path('Vendors')); }catch(x){ e=x; }
    t('a file where the folder should go is reported, never replaced', e && e.blocked===true && sp.items[hr.id]);
    t('every folder is made with conflictBehavior=fail (never replace)', calls(sp,/children$/,'POST').every(c=>true) && !sp.calls.some(c=>/replace/.test(c.url)));
    const made=await D.newFolder(D.path('HR'),'New Hire');
    let dup=null; try{ await D.newFolder(D.path('HR'),'new hire'); }catch(x){ dup=x; }
    t('+ New folder makes it', made && made.name==='New Hire');
    t('the same name twice says so instead of making "New Hire 1"', dup && dup.exists===true && sp.find('Home-Brace Documents/HR').children.length===1); }

  /* 4. Uploading: small in one go, big in pieces, a clash is renamed - never overwritten. */
  { const sp=SharePoint(), {D}=load(sp);
    const a=await D.upload(D.path('HR'), file('Uniform Policy.pdf',100));
    t('a small file lands in its section folder', a.name==='Uniform Policy.pdf' && !!sp.find('Home-Brace Documents/HR/Uniform Policy.pdf'));
    const b=await D.upload(D.path('HR'), file('Uniform Policy.pdf',200));
    t('the same name again arrives as "Uniform Policy 1.pdf" - the first is untouched',
      b.name==='Uniform Policy 1.pdf' && sp.find('Home-Brace Documents/HR/Uniform Policy.pdf').size===100);
    const c=await D.upload(D.path('HR'), file('Invoice: May.pdf',10));
    t('a name SharePoint refuses is cleaned, not rejected', c.name==='Invoice- May.pdf');
    let last=0; const big=file('Handbook.pdf', 11*1024*1024+123);
    const d=await D.upload(D.path('HR'), big, f=>{ last=f; });
    const s=sp.sessions[Object.keys(sp.sessions)[0]];
    t('a big file goes in pieces (3 for 11 MB) and arrives whole', s.pieces===3 && d.size===big.size && d.name==='Handbook.pdf');
    t('progress reaches 100%', last===1);
    t('no Authorization header is sent to the upload session', calls(sp,/upload\.test/).every(x=>!x.headers.Authorization));
    t('uploads never ask to replace', !sp.calls.some(x=>/conflictBehavior=replace/.test(x.url)) && !sp.calls.some(x=>/"replace"/.test(String(x.body||'')))); }

  /* 5. Many files and whole folders; one failure does not stop the rest. */
  { const sp=SharePoint(), {D}=load(sp);
    const entries=[{file:file('a.pdf')},{file:file('.DS_Store')},{dir:'New Hire'},{dir:'New Hire/Texas'},
      {file:file('b.pdf'),dir:'New Hire/Texas'},{dir:'Empty One'},{file:file('c.pdf'),dir:'New Hire'}];
    sp.fail.push({test:(m,u)=>m==='PUT'&&/b\.pdf/.test(u), status:400});
    let lastP=null; const r=await D.uploadAll(D.path('HR'), entries, p=>{ lastP=p; });
    t('a dropped folder keeps its shape (HR/New Hire/Texas)', !!sp.find('Home-Brace Documents/HR/New Hire/Texas'));
    t('an empty folder in the drop is still made', !!sp.find('Home-Brace Documents/HR/Empty One'));
    t('clutter in a dropped folder is skipped', !sp.find('Home-Brace Documents/HR/.DS_Store'));
    t('one file refused, the others still went', r.failed.length===1 && r.failed[0].name==='b.pdf' && r.uploaded.length===2);
    t('progress ends at done = total', lastP && lastP.done===lastP.total && lastP.total===3);
    const fi=D.fromInput([Object.assign(file('x.pdf'),{}), (()=>{ const f=file('y.pdf'); Object.defineProperty(f,'webkitRelativePath',{value:'Policies/2026/y.pdf'}); return f; })()]);
    t('a chosen folder keeps its own name as the first level', fi[0].dir==='' && fi[1].dir==='Policies/2026'); }

  /* 5b. A drop: folders walked; files alone when the browser gives no folder entries. */
  { const {D}=load(SharePoint());
    const fe=(n)=>({isFile:true,isDirectory:false,name:n,file:(ok)=>ok(file(n))});
    const de=(n,kids)=>({isFile:false,isDirectory:true,name:n,createReader:()=>{ let sent=false; return {readEntries:(ok)=>{ const batch=sent?[]:kids; sent=true; setTimeout(()=>ok(batch),0); }}; }});
    const dt={items:[{webkitGetAsEntry:()=>de('Policies',[fe('a.pdf'),de('2026',[fe('b.pdf')])])},{webkitGetAsEntry:()=>fe('c.pdf')}], files:[]};
    const got=await D.fromDrop(dt);
    t('a dropped folder is walked to the bottom', got.some(e=>e.file&&e.file.name==='b.pdf'&&e.dir==='Policies/2026') && got.some(e=>e.dir==='Policies'&&!e.file) && got.some(e=>e.file&&e.file.name==='c.pdf'&&e.dir===''));
    const bare=await D.fromDrop({items:[{webkitGetAsEntry:()=>null}], files:[file('d.pdf')]});
    t('no folder entries from the browser: the plain files still come through', bare.length===1 && bare[0].file.name==='d.pdf'); }

  /* 6. REMOVE: only inside Home-Brace Documents, and only to the recycle bin. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true), hr=sp.add(base,'HR',true), nh=sp.add(hr,'New Hire',true);
    sp.add(nh,'packet.pdf',false); sp.add(nh,'w4.pdf',false); const deep=sp.add(nh,'Texas',true); sp.add(deep,'tx.pdf',false);
    const other=sp.add(sp.root,'Accounting',true);                       // someone else's folder in the same library
    const n=await D.tally(sp.view(nh));
    t('before removing, it says what is inside (3 files, 1 folder)', n.files===3 && n.folders===1);
    await D.remove(sp.view(nh));
    t('a folder inside a section is removed...', !sp.find('Home-Brace Documents/HR/New Hire'));
    t('...to the recycle bin, contents and all - not destroyed', sp.recycle.some(x=>x.id===nh.id) && sp.items[nh.id].children.length===3);
    const deletes=()=>calls(sp,/./,'DELETE').length, before=deletes();
    let e1=null; try{ await D.remove(sp.view(base)); }catch(x){ e1=x; }
    t('Home-Brace Documents itself can never be removed', e1 && e1.fenced && deletes()===before && !!sp.find('Home-Brace Documents'));
    let e2=null; try{ await D.remove(sp.view(other)); }catch(x){ e2=x; }
    t('a folder outside Home-Brace Documents can never be removed', e2 && e2.fenced && deletes()===before && !!sp.find('Accounting'));
    const onedrive={id:'OD1', name:'2026 PRODUCTION DASHBOARD (New).xlsx', parentReference:{driveId:'HEATHER-OD', path:'/drive/root:/Documents'}};
    let e3=null; try{ await D.remove(onedrive); }catch(x){ e3=x; }
    t('a file in someone\u2019s OneDrive can never be removed from here', e3 && e3.fenced && deletes()===before);
    let e4=null; try{ await D.remove({id:'x'}); }catch(x){ e4=x; }
    t('an item without its location is refused, not guessed at', e4 && e4.fenced && deletes()===before);
    /* 12/11/2026, Heather: removing a form "says it is locked" - it was open in Word. Plain words, nothing removed. */
    const form=sp.add(hr,'Referral.docx',false);
    sp.fail.push({test:(m,u)=>m==='DELETE', status:423});
    let e5=null; try{ await D.remove(sp.view(form)); }catch(x){ e5=x; }
    t('a file open in Word (SharePoint says locked): plain words, nothing removed', e5 && e5.locked && /open in Word/.test(e5.message) &&
      /Nothing was changed/.test(e5.message) && !!sp.find('Home-Brace Documents/HR/Referral.docx') && !sp.recycle.some(x=>x.id===form.id));
    await D.remove(sp.view(form));
    t('...and once it is closed, Remove works', !sp.find('Home-Brace Documents/HR/Referral.docx') && sp.recycle.some(x=>x.id===form.id));
    t('looking a folder up never makes it', (await D.item(D.path('Nope')))===null && !sp.find('Home-Brace Documents/Nope'));
    t('looking a folder up finds it with its location', (it=>it && it.id===hr.id && D.insideBase(it,'D1'))(await D.item(D.path('HR'))));
    /* 03/12/2026: the private-section lock (lockApply) adds two - both a PERMISSION on one item inside a section, never
       a file or folder: a grant Home-Brace gave (or copied down from a folder it gave), and a practice-wide group. */
    /* 21/12/2026: the Vendors lock (vendLock) adds one - the practice-wide groups on one of the Vendors folders only. */
    t('the source deletes only: an item, to the recycle bin (remove), one person\u2019s own grant (revokeEdit; tcRevoke on the TC Tracker folder), on a locked section\u2019s item a grant or the practice-wide group (lockApply), and the practice-wide group on a Vendors folder (vendLock) - and nothing permanently',
      (SRC.match(/'DELETE'/g)||[]).length===6 && SRC.indexOf("api('DELETE', '/drives/' + d.id + '/items/' + item.id)")>=0 &&
      (SRC.match(/api\('DELETE', vat \+ '\/permissions\/' \+ encodeURIComponent\(x\.id\)\)/g)||[]).length===1 &&
      (SRC.match(/'\/permissions\/' \+ encodeURIComponent\(x\.id\)/g)||[]).length===5 &&
      (SRC.match(/api\('DELETE', at \+ '\/permissions\/' \+ encodeURIComponent\(x\.id\)\)/g)||[]).length===2 && !/permanentDelete/.test(SRC)); }

  /* 6b. A folder the page already knew was removed since - here, or by someone in
         SharePoint itself. The next upload or new folder finds its way again. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true); sp.add(base,'HR',true);
    await D.upload(D.path('HR','New Hire','Texas'), file('a.pdf'));
    const nh=sp.find('Home-Brace Documents/HR/New Hire');
    await D.remove(sp.view(nh));
    await D.upload(D.path('HR','New Hire','Texas'), file('b.pdf'));
    t('removed here, then an upload to the same place: the folders are made again and it lands',
      !!sp.find('Home-Brace Documents/HR/New Hire/Texas/b.pdf') && sp.find('Home-Brace Documents/HR/New Hire').id!==nh.id);
    t('...and the removed folder is still whole in the recycle bin', sp.recycle.includes(nh) && sp.items[nh.id].children.length===1);
    sp.removeBehind(sp.find('Home-Brace Documents/HR'));
    await D.upload(D.path('HR','New Hire','Texas'), file('c.pdf'));
    t('removed in SharePoint behind the page’s back: the upload still lands', !!sp.find('Home-Brace Documents/HR/New Hire/Texas/c.pdf'));
    sp.removeBehind(sp.find('Home-Brace Documents/HR'));
    const made=await D.newFolder(D.path('HR','New Hire'), 'Forms');
    t('...and so does a new folder', made && !!sp.find('Home-Brace Documents/HR/New Hire/Forms'));
    sp.removeBehind(sp.find('Home-Brace Documents/HR'));
    const r=await D.uploadAll(D.path('HR'), [{dir:'New Hire'},{file:file('d.pdf'), dir:'New Hire'}]);
    t('...and so does dropping a folder in', !r.failed.length && !!sp.find('Home-Brace Documents/HR/New Hire/d.pdf'));
    t('none of that ever sent a DELETE of its own', calls(sp,/./,'DELETE').length===1); }

  /* 6c. REPLACE (07/10): Heather updates a master PDF - a new VERSION of that one file,
         same name, same place; SharePoint keeps the old one. Only inside Home-Brace
         Documents, only a file, only the same kind of file. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true), pol=sp.add(base,'Policies & Handbook',true);
    const hb=sp.add(pol,'Employee Handbook.pdf',false,{size:900}); sp.add(pol,'Uniform Policy.pdf',false,{size:300});
    const other=sp.add(sp.root,'Accounting',true), acc=sp.add(other,'Budget.pdf',false);
    const before=pol.children.length;
    const r=await D.replace(sp.view(hb), file('Employee Handbook (Oct).pdf', 1200));
    t('replacing gives the same file a new version', r.id===hb.id && sp.items[hb.id].versions===2 && sp.items[hb.id].size===1200);
    t('...same name and place - nothing added beside it', sp.items[hb.id].name==='Employee Handbook.pdf' && pol.children.length===before);
    const big=await D.replace(sp.view(hb), file('Handbook.pdf', 11*1024*1024));
    const pieceCalls=calls(sp,/upload\.test/,'PUT');
    t('a big new version goes up in pieces, with no Authorization header', big.id===hb.id && sp.items[hb.id].versions===3 && pieceCalls.length===3 && pieceCalls.every(c=>!c.headers.Authorization));
    const sent=()=>sp.calls.filter(c=>c.method!=='GET').length, n0=sent();
    let e1=null; try{ await D.replace(sp.view(pol), file('x.pdf')); }catch(x){ e1=x; }
    t('a folder can never be replaced', e1 && e1.fenced && sent()===n0);
    let e2=null; try{ await D.replace(sp.view(acc), file('Budget.pdf')); }catch(x){ e2=x; }
    t('a file outside Home-Brace Documents can never be replaced', e2 && e2.fenced && sent()===n0);
    let e3=null; try{ await D.replace({id:'OD1', name:'Dash.xlsx', parentReference:{driveId:'HEATHER-OD', path:'/drive/root:/Documents'}}, file('Dash.xlsx')); }catch(x){ e3=x; }
    t('a file in someone\u2019s OneDrive can never be replaced from here', e3 && e3.fenced && sent()===n0);
    let e4=null; try{ await D.replace(sp.view(hb), file('Employee Handbook.docx')); }catch(x){ e4=x; }
    t('only the same kind of file: a .docx can\u2019t replace a .pdf', e4 && e4.wrongType && sent()===n0 && sp.items[hb.id].versions===3);
    t('replace never deletes and never asks SharePoint to "replace" by name',
      !calls(sp,/./,'DELETE').length && !sp.calls.some(c=>/conflictBehavior/.test(c.url) && /items\/[^/:]+\/content/.test(c.url)) && !sp.calls.some(c=>/"replace"/.test(String(c.body||'')))); }

  /* 6d. MOVE (07/10): to another section or a folder inside one - the same item, so its
         history and "who can see it" go with it. Fenced at both ends. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true), pol=sp.add(base,'Policies & Handbook',true), emp=sp.add(base,'Employee Forms',true);
    const nm=sp.add(emp,'New Mexico New Hire',true); sp.add(nm,'Notices.pdf',false);
    const up=sp.add(pol,'Uniform Policy.pdf',false), w4=sp.add(emp,'W-4.pdf',false);
    const other=sp.add(sp.root,'Accounting',true), acc=sp.add(other,'Budget.pdf',false);
    const r=await D.move(sp.view(up), D.path('Employee Forms'));
    t('a file moves to another section - the same item, same name', r.id===up.id && !!sp.find('Home-Brace Documents/Employee Forms/Uniform Policy.pdf') && !sp.find('Home-Brace Documents/Policies & Handbook/Uniform Policy.pdf'));
    await D.move(sp.view(nm), D.path('Policies & Handbook'));
    t('a folder moves with everything in it', !!sp.find('Home-Brace Documents/Policies & Handbook/New Mexico New Hire/Notices.pdf') && !sp.find('Home-Brace Documents/Employee Forms/New Mexico New Hire'));
    await D.move(sp.view(w4), D.path('Policies & Handbook','New Mexico New Hire'));
    t('...and into a folder inside a section', !!sp.find('Home-Brace Documents/Policies & Handbook/New Mexico New Hire/W-4.pdf'));
    const sent=()=>sp.calls.filter(c=>c.method!=='GET').length; let n0;
    const tryMove=async(item,dest)=>{ n0=sent(); try{ await D.move(item,dest); return null; }catch(x){ return x; } };
    const w4now=()=>sp.view(sp.find('Home-Brace Documents/Policies & Handbook/New Mexico New Hire/W-4.pdf'));
    let e=await tryMove(sp.view(acc), D.path('Employee Forms'));
    t('nothing from outside Home-Brace Documents can be moved', e && e.fenced && sent()===n0);
    e=await tryMove(w4now(), 'Accounting');
    t('nothing goes outside Home-Brace Documents', e && e.fenced && sent()===n0);
    e=await tryMove(w4now(), D.path());
    t('nothing goes loose in the top folder, where no section would show it', e && e.fenced && sent()===n0);
    e=await tryMove(sp.view(sp.find('Home-Brace Documents/Policies & Handbook/New Mexico New Hire')), D.path('Policies & Handbook','New Mexico New Hire','Deeper'));
    t('a folder can\u2019t go inside itself', e && e.loop && sent()===n0);
    e=await tryMove(w4now(), D.path('Policies & Handbook','New Mexico New Hire'));
    t('moving to where it already is says so', e && e.same && sent()===n0);
    sp.add(emp,'W-4.pdf',false);
    e=await tryMove(w4now(), D.path('Employee Forms'));
    t('a name already taken there is refused - nothing renamed or replaced', e && e.exists && !!sp.find('Home-Brace Documents/Policies & Handbook/New Mexico New Hire/W-4.pdf'));
    t('moving never deletes', !calls(sp,/./,'DELETE').length); }

  /* 6d2. RENAME (09/12/2026 - Heather: rename what office managers uploaded): ONE file, same item (same place,
          versions, who can see it), same ending. Only inside Home-Brace Documents, never a folder, never over another file. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true), emp=sp.add(base,'Employee Forms',true);
    const scan=sp.add(emp,'Scan_0012.pdf',false,{size:500}); sp.add(emp,'W-4.pdf',false);
    const other=sp.add(sp.root,'Accounting',true), acc=sp.add(other,'Budget.pdf',false);
    const r=await D.rename(sp.view(scan), 'New Hire Checklist');
    t('rename: the same file gets the new name, its ending kept', r.id===scan.id && sp.items[scan.id].name==='New Hire Checklist.pdf' && emp.children.length===2);
    await D.rename(sp.view(sp.items[scan.id]), 'New Hire Checklist 2026.PDF');
    t('...typing the ending too doesn\u2019t double it', sp.items[scan.id].name==='New Hire Checklist 2026.pdf');
    await D.rename(sp.view(sp.items[scan.id]), 'Pay: Rules / 2026?');
    t('...characters SharePoint refuses become dashes', sp.items[scan.id].name==='Pay- Rules - 2026-.pdf');
    t('renameTo keeps the ending whatever is typed', D.renameTo('a.docx','Offer Letter')==='Offer Letter.docx' && D.renameTo('a.docx','Offer Letter.docx')==='Offer Letter.docx' && D.renameTo('a.pdf','Offer.docx')==='Offer.docx.pdf' && D.renameTo('README','Notes')==='Notes');
    t('renameTo: nothing typed = no name', D.renameTo('a.pdf','   ')==='' && D.renameTo('a.pdf','.pdf')==='' && D.renameTo('a.pdf',' ... ')==='');
    const sent=()=>sp.calls.filter(c=>c.method!=='GET').length; let n0;
    const tryRen=async(item,nm)=>{ n0=sent(); try{ await D.rename(item,nm); return null; }catch(x){ return x; } };
    let e=await tryRen(sp.view(sp.items[scan.id]), 'w-4');
    t('a name already used in that folder is refused - nothing replaced', e && e.exists && sp.items[scan.id].name==='Pay- Rules - 2026-.pdf' && !!sp.find('Home-Brace Documents/Employee Forms/W-4.pdf'));
    e=await tryRen(sp.view(emp), 'Staff Forms');
    t('a folder is never renamed', e && e.fenced && sent()===n0 && emp.name==='Employee Forms');
    e=await tryRen(sp.view(acc), 'Budget 2027');
    t('a file outside Home-Brace Documents is never renamed', e && e.fenced && sent()===n0 && acc.name==='Budget.pdf');
    e=await tryRen({id:'OD1', name:'Dash.xlsx', parentReference:{driveId:'HEATHER-OD', path:'/drive/root:/Documents'}}, 'Dash 2');
    t('a file in someone\u2019s OneDrive is never renamed from here', e && e.fenced && sent()===n0);
    e=await tryRen(sp.view(sp.items[scan.id]), '  ');
    t('an empty name sends nothing', e && e.empty && sent()===n0);
    e=await tryRen(sp.view(sp.items[scan.id]), 'Pay- Rules - 2026-');
    t('the same name sends nothing', e && e.same && sent()===n0);
    t('rename never deletes, never moves, always asks SharePoint to fail on a clash',
      !calls(sp,/./,'DELETE').length && calls(sp,/./,'PATCH').every(c=>/conflictBehavior=fail/.test(c.url) && !/parentReference/.test(c.body))); }

  /* 6e. EDIT RIGHTS FOLLOW TEAMS & ACCESS (07/10): one named person, Edit, on Home-Brace
         Documents or a folder inside it; taken back the same way - nothing else touched. */
  { const sp=SharePoint(), {D}=load(sp);
    const base=sp.add(sp.root,'Home-Brace Documents',true), pol=sp.add(base,'Policies & Handbook',true);
    t('not locked while Home-Brace Members can still edit', (await D.isLocked())===false);
    sp.perms[base.id]=[{id:'M', roles:['read'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}},{id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}},
      {id:'HB', roles:['write'], grantedToV2:{user:{displayName:'Priya Tatum',email:'heather@example.com'}, siteUser:{loginName:'i:0#.f|membership|heather@example.com'}}, grantedTo:{user:{displayName:'Priya Tatum',email:'heather@example.com'}}}];
    t('locked once Members can only read - Heather\u2019s own Edit (her sign-in name says "membership") is not the group', (await D.isLocked())===true);
    sp.perms[base.id][0].roles=['write'];
    t('...and not locked again if the Members group gets Edit back', (await D.isLocked())===false);
    sp.perms[base.id][0].roles=['read'];
    await D.grantEdit(D.path('Policies & Handbook'), ' Olivia@Example.com ');
    const inv=(sp.invites||[])[0]||{};
    t('a grant is Edit for one named person, with no email sent', inv.item===pol.id && JSON.stringify(inv.body.roles)==='["write"]' && inv.body.sendInvitation===false && inv.body.requireSignIn===true && inv.body.recipients.length===1 && inv.body.recipients[0].email==='olivia@example.com');
    const sent=()=>sp.calls.filter(c=>c.method!=='GET').length, n0=sent();
    let e1=null; try{ await D.grantEdit('Accounting', 'x@example.com'); }catch(x){ e1=x; }
    let e2=null; try{ await D.grantEdit('', 'x@example.com'); }catch(x){ e2=x; }
    let e3=null; try{ await D.grantEdit(D.path('Policies & Handbook'), ''); }catch(x){ e3=x; }
    t('never outside or above Home-Brace Documents, never without an email', e1&&e1.fenced && e2&&e2.fenced && e3&&e3.noEmail && sent()===n0);
    // the folder now carries: Olivia's grant, someone else's, an inherited one, a group's, a link
    sp.perms[pol.id].push({id:'Q', roles:['write'], grantedToV2:{user:{email:'sam@example.com'}}},
      {id:'INH2', roles:['write'], grantedToV2:{user:{email:'olivia@example.com'}}, inheritedFrom:{path:'/x'}},
      {id:'G', roles:['write'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}},
      {id:'LNK', roles:['write'], link:{scope:'organization'}, grantedToV2:{user:{email:'olivia@example.com'}}});
    const r=await D.revokeEdit(D.path('Policies & Handbook'), 'OLIVIA@example.com');
    const left=sp.perms[pol.id].map(x=>x.id).sort().join(',');
    t('taking back removes only that person\u2019s own Edit grant', r.removed===1 && left===['G','INH2','LNK','Q'].sort().join(','));
    t('...again finds nothing more to take', (await D.revokeEdit(D.path('Policies & Handbook'), 'olivia@example.com')).removed===0);
    t('a folder that has gone: nothing to take back, nothing sent', (await D.revokeEdit(D.path('Gone Section'), 'sam@example.com')).gone===true);
    let e4=null; try{ await D.revokeEdit('Accounting', 'sam@example.com'); }catch(x){ e4=x; }
    t('never takes anything back outside Home-Brace Documents', e4 && e4.fenced); }

  /* 6f. THE TC TRACKER'S FOLDER (17/10): beside Home-Brace Documents; locked = nothing inherited
         and no Members / Visitors in ANY role (patient details); one named person's read or edit,
         given and taken back - nothing else touched, and only on that one folder. */
  { const sp=SharePoint(), {D}=load(sp);
    sp.add(sp.root,'Home-Brace Documents',true);
    t('TC folder: not locked before it exists', (await D.tcLocked())===false);
    const id=await D.tcFolder(), tcf=sp.items[id];
    t('TC folder is made beside Home-Brace Documents, not inside it', tcf && tcf.name==='Home-Brace TC Tracker' && tcf.parent==='ROOT');
    t('...and is not locked while it inherits', (await D.tcLocked())===false);
    const O={id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}};
    sp.perms[id]=[{id:'M', roles:['read'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}}, O];
    t('not locked while Members can still READ it', (await D.tcLocked())===false);
    sp.perms[id]=[{id:'V', roles:['read'], grantedToV2:{siteGroup:{displayName:'Home-Brace Visitors'}}}, O];
    t('...nor while Visitors can', (await D.tcLocked())===false);
    sp.perms[id]=[O, {id:'L', roles:['read'], link:{scope:'organization'}}];
    t('...nor with a link the whole organisation can use', (await D.tcLocked())===false);
    sp.perms[id]=[O, {id:'E', roles:['read'], grantedToV2:{siteUser:{displayName:'Everyone except external users', loginName:'c:0-.f|rolemanager|spo-grid-all-users/abc'}}}];
    t('...nor while "Everyone except external users" can read it', (await D.tcLocked())===false);
    sp.perms[id]=[O, {id:'HB', roles:['write'], grantedToV2:{user:{displayName:'Hana Bell',email:'hana@example.com'}, siteUser:{loginName:'i:0#.f|membership|hana@example.com'}}}];
    t('locked: Owners and named people only ("membership" in a sign-in name is not the group)', (await D.tcLocked())===true);
    await D.tcGrant(' Tia@Example.com ', 'write'); await D.tcGrant('omar@example.com', 'read');
    const inv=sp.invites||[];
    t('a grant is one named person, edit or read, on the TC folder, with no email sent', inv.length===2 &&
      inv.every(x=>x.item===id && x.body.sendInvitation===false && x.body.requireSignIn===true && x.body.recipients.length===1) &&
      JSON.stringify(inv[0].body.roles)==='["write"]' && inv[0].body.recipients[0].email==='tia@example.com' && JSON.stringify(inv[1].body.roles)==='["read"]');
    let e1=null; try{ await D.tcGrant('', 'write'); }catch(x){ e1=x; }
    t('never without an email', e1 && e1.noEmail);
    sp.perms[id].push({id:'INH', roles:['write'], grantedToV2:{user:{email:'tia@example.com'}}, inheritedFrom:{path:'/x'}},
      {id:'G', roles:['write'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}},
      {id:'LNK', roles:['write'], link:{scope:'users'}, grantedToV2:{user:{email:'tia@example.com'}}});
    const before=sp.perms[id].map(x=>x.id), r=await D.tcRevoke('TIA@example.com', 'write'), left=sp.perms[id].map(x=>x.id);
    t('taking back removes only that person\u2019s own grant of that role', r.removed===1 && left.length===before.length-1 &&
      ['INH','G','LNK','HB','O'].every(k=>left.indexOf(k)>=0));
    t('...a read grant goes only when read is asked for', (await D.tcRevoke('omar@example.com','write')).removed===0 && (await D.tcRevoke('omar@example.com','read')).removed===1);
    const plan=D.tcPlan({'a@x.com':'write','b@x.com':'read','c@x.com':'write'}, {'b@x.com':'write','c@x.com':'write','d@x.com':'read'});
    t('plan: give the new, change a role, take back only what Home-Brace gave',
      JSON.stringify(plan.give)===JSON.stringify([{em:'a@x.com',role:'write'},{em:'b@x.com',role:'read'}]) &&
      JSON.stringify(plan.take)===JSON.stringify([{em:'b@x.com',role:'write'},{em:'d@x.com',role:'read'}]));
    t('plan from nothing given: nothing to take back', D.tcPlan({'a@x.com':'read'}, null).take.length===0); }

  /* 6g. THE TC SYNC AGAINST REAL SHAREPOINT BEHAVIOUR: one permission per person on a folder,
         so a changed role must be taken back BEFORE the new one is given - else the person is
         left with nothing. Made-up people. */
  { const sp=SharePoint(), {D}=load(sp); sp.onePerPerson=true;
    sp.add(sp.root,'Home-Brace Documents',true);
    const id=await D.tcFolder(), O={id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}};
    sp.perms[id]=[O];
    const roleOf=em=>{ const x=sp.perms[id].find(p=>p.grantedToV2 && p.grantedToV2.user && p.grantedToV2.user.email===em); return x ? x.roles.slice().sort().join('+') : 'none'; };
    let rec=D.tcRecord(null, await D.tcSync({'tia@x.com':'write','omar@x.com':'read'}, null));
    t('sync: first run gives each person their role', roleOf('tia@x.com')==='write' && roleOf('omar@x.com')==='read' &&
      JSON.stringify(rec)===JSON.stringify({'tia@x.com':'write','omar@x.com':'read'}));
    const d2=await D.tcSync({'tia@x.com':'read','omar@x.com':'write'}, rec); rec=D.tcRecord(rec, d2);
    t('sync: a DOWNGRADE (Log + calls -> See) leaves read access, not nothing', roleOf('tia@x.com')==='read');
    t('sync: an UPGRADE (See -> Log + calls) leaves edit access', roleOf('omar@x.com')==='write');
    t('...and the record says so', rec['tia@x.com']==='read' && rec['omar@x.com']==='write' && !d2.failed.length);
    const d3=await D.tcSync({'tia@x.com':'read'}, rec); rec=D.tcRecord(rec, d3);
    t('sync: someone taken off the TC Tracker loses access; nobody else touched', roleOf('omar@x.com')==='none' && roleOf('tia@x.com')==='read' &&
      sp.perms[id].some(p=>p.id==='O') && !('omar@x.com' in rec));
    t('sync: nothing changed - nothing sent', (await D.tcSync({'tia@x.com':'read'}, rec)).gave.length===0 && sp.invites.length===4);
    sp.denyDeleteFor='tia@x.com';
    const d4=await D.tcSync({'tia@x.com':'write','new@x.com':'read'}, rec), rec4=D.tcRecord(rec, d4);
    t('sync: one person failing never stops the rest', roleOf('new@x.com')==='read' && d4.failed.length===1 && d4.failed[0].verb==='take back');
    t('...and a take-back that failed stays on record, so the next run tries again', rec4['tia@x.com']==='read' && rec4['new@x.com']==='read');
    sp.denyDeleteFor=null;
    const d5=await D.tcSync({'tia@x.com':'write','new@x.com':'read'}, rec4);
    t('...which it does, and then it matches', roleOf('tia@x.com')==='write' && D.tcRecord(rec4, d5)['tia@x.com']==='write' && !d5.failed.length);
    t('record: a give that failed is not recorded (so it is tried again)', !('z@x.com' in D.tcRecord({}, {gave:[], took:[], failed:[{verb:'give', em:'z@x.com', role:'read'}]})));
    t('record: never takes the wrong role off the record', D.tcRecord({'a@x.com':'write'}, {took:[{em:'a@x.com', role:'read'}]})['a@x.com']==='write'); }

  /* 6g2. THE RECORD SAYS GIVEN, SHAREPOINT DOESN'T HAVE THEM (12/11/2026). Haley's real case: Payroll wouldn't open
          because her grant on her office folder was gone while Home-Brace's record still said "given" - so no sync
          ever gave it again. Now the sync checks the folder itself. Made-up people. */
  { const sp=SharePoint(), {D}=load(sp); sp.onePerPerson=true;
    sp.add(sp.root,'Home-Brace Documents',true);
    const id=await D.tcFolder(), O={id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}};
    sp.perms[id]=[O, {id:'K', roles:['write'], grantedToV2:{user:{email:'Kept.One@x.com'}}}];
    const roleOf=em=>{ const x=sp.perms[id].find(p=>p.grantedToV2 && p.grantedToV2.user && String(p.grantedToV2.user.email).toLowerCase()===em); return x ? x.roles.slice().sort().join('+') : 'none'; };
    const rec={'kept.one@x.com':'write', 'lost.sender@x.com':'write', 'left.long.ago@x.com':'read'};
    const want={'kept.one@x.com':'write', 'lost.sender@x.com':'write'};
    const n0=(sp.invites||[]).length, done=await D.tcSync(want, rec), rec2=D.tcRecord(rec, done);
    t('heal: someone the record says was given but SharePoint lost is given access again', roleOf('lost.sender@x.com')==='write' &&
      done.gave.length===1 && done.gave[0].em==='lost.sender@x.com' && !done.failed.length);
    t('heal: someone who still has it is not sent again (email case ignored)', (sp.invites||[]).length===n0+1 && roleOf('kept.one@x.com')==='write');
    t('heal: someone on record but no longer wanted is only cleared from the record - nothing given', roleOf('left.long.ago@x.com')==='none' &&
      !('left.long.ago@x.com' in rec2) && rec2['lost.sender@x.com']==='write' && rec2['kept.one@x.com']==='write');
    t('heal: the record passed in is not changed under the caller', rec['lost.sender@x.com']==='write' && Object.keys(rec).length===3);
    const again=await D.tcSync(want, rec2);
    t('heal: next run, all in step - nothing sent', again.gave.length===0 && again.took.length===0 && (sp.invites||[]).length===n0+1);
  }
  { const sp=SharePoint(), {D}=load(sp);
    sp.add(sp.root,'Home-Brace Documents',true);
    const id=await D.tcFolder();
    sp.perms[id]=[{id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}}];
    sp.fail.push({test:(m,u)=>m==='GET' && /:\/permissions$/.test(u), status:403});
    const done=await D.tcSync({'a@x.com':'write'}, {'a@x.com':'write'});
    t('heal: if SharePoint’s list can’t be read, the record is used as before (nothing sent, nothing taken)', done.gave.length===0 && done.took.length===0 && !(sp.invites||[]).length); }

  /* 6g3. A SHARED LIST THAT DIDN'T READ = CHANGE NO ACCESS (12/11/2026). The store hands back this browser's old copy
          when a read fails; a sync working from it took 8 office managers' payroll folders away. */
  { const sp=SharePoint(), {D,store,ctx}=load(sp), failed={};
    let roster=[{name:'Made Up', email:'made.up@x.com', teams:['Admin']}];
    store.readFailed=k=>!!failed[k];
    ctx.PH={rosterView:()=>roster};
    const K=['ph_access','ph_people','ph_pay_senders','ph_paygrants'];
    t('guard: every list read - the sync may go ahead', D.unreadForSync(K).length===0 && D.syncBlocked(K)===null);
    failed.ph_pay_senders=true;
    const e=D.syncBlocked(K);
    t('guard: "who sends each sheet" didn\u2019t read - stop, and say which', e instanceof Error && /who sends each office/.test(e.message) &&
      /no access was changed/.test(e.message) && e.unread.length===1);
    failed.ph_pay_senders=false; failed.ph_paygrants=true;
    t('guard: the access record didn\u2019t read - stop', /record of payroll access/.test((D.syncBlocked(K)||{}).message||''));
    failed.ph_paygrants=false; roster=[];
    t('guard: an empty team list - stop (it would take every manager away)', /the team list/.test((D.syncBlocked(K)||{}).message||''));
    roster=[{name:'Made Up', email:'made.up@x.com'}]; failed.ph_other=true;
    t('guard: only the lists asked about count', D.syncBlocked(K)===null);
    delete ctx.PH;
    t('guard: no Home-Brace identity loaded at all - stop', /the team list/.test((D.syncBlocked(K)||{}).message||'')); }
  { const AD=fs.readFileSync(path.join(__dirname,'..','v1','admin.html'),'utf8'), PAY=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
    // 17/11/2026: 800 (was 400) - the Payroll syncs now also keep every folder ever given access on, a few lines between
    const before=(src, sync)=>{ const i=src.indexOf(sync), g=src.lastIndexOf('syncBlocked(', i); return i>0 && g>0 && i-g<800; };
    t('guard is asked before every access sync: TC, Payroll and Sensitive Material in Admin, Payroll\u2019s own Settings',
      before(AD,'PH_DOCS.tcSync(w.want') && before(AD,'PH_DOCS.paySync(w.want') && before(AD,'PH_DOCS.sensSync(w.want') && before(PAY,'PH_DOCS.paySync(w.want') &&
      /syncBlocked\(\['ph_access','ph_people','ph_pay_senders','ph_paygrants', PAYRULES\.OFF_KEY\]\)/.test(AD) && /syncBlocked\(\['ph_access','ph_people','ph_pay_senders','ph_paygrants', PR\.OFF_KEY\]\)/.test(PAY)); }   // + Payroll's own office list (17/11/2026)
  /* 6h. SENSITIVE MATERIAL (20/10): inside Home-Brace Documents, but locked like the TC folder;
         access given and taken back only on that one folder; nothing moves in or out of it.
         Made-up people. */
  { const sp=SharePoint(), {D}=load(sp); sp.onePerPerson=true;
    sp.add(sp.root,'Home-Brace Documents',true);
    t('Sensitive Material sits inside Home-Brace Documents', D.SENS_PATH==='Home-Brace Documents/Sensitive Material' && D.inSens(D.SENS_PATH+'/Board') && !D.inSens(D.path('HR')));
    t('not locked before it exists', (await D.sensLocked())===false);
    const id=await D.sensFolder(), f=sp.items[id];
    t('its folder is made where Documents shows it', f && f.name==='Sensitive Material' && sp.items[f.parent].name==='Home-Brace Documents');
    t('...and is not locked while it inherits (everyone could read it)', (await D.sensLocked())===false);
    const O={id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}};
    sp.perms[id]=[O, {id:'M', roles:['read'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}}];
    t('not locked while Members can read it', (await D.sensLocked())===false);
    sp.perms[id]=[O, {id:'AD', roles:['write'], grantedToV2:{user:{email:'admin.one@example.com'}}}];
    t('locked: Owners and named people only', (await D.sensLocked())===true);
    const done=await D.sensSync({'admin.one@example.com':'write','dr.test@example.com':'read'}, null);
    const roleOf=em=>{ const x=sp.perms[id].find(q=>q.grantedToV2 && q.grantedToV2.user && q.grantedToV2.user.email===em); return x?x.roles.slice().sort().join('+'):'none'; };
    t('access is given on that folder only, no email sent', roleOf('dr.test@example.com')==='read' && (sp.invites||[]).every(x=>x.item===id && x.body.sendInvitation===false));
    t('who has their own access (for "not on this list" warnings)', JSON.stringify((await D.sensPeople()).sort())===JSON.stringify(['admin.one@example.com','dr.test@example.com']));
    const rec=D.tcRecord(null, done);
    await D.sensSync({'admin.one@example.com':'write'}, rec);
    t('taken off the list: their access goes; nobody else is touched', roleOf('dr.test@example.com')==='none' && roleOf('admin.one@example.com')==='write' && sp.perms[id].some(q=>q.id==='O'));
    // nothing moves in or out
    const hr=await D.ensureFolder(D.path('HR'));
    const pol=sp.add(sp.items[hr],'policy.pdf',false), sec=sp.add(f,'agreement.pdf',false);
    let e1=null; try{ await D.move(sp.view(sec), D.path('HR')); }catch(x){ e1=x; }
    t('a sensitive file can never be moved out to another section', e1 && e1.sensitive && sp.items[sec.id].parent===f.id);
    let e2=null; try{ await D.move(sp.view(pol), D.SENS_PATH); }catch(x){ e2=x; }
    t('...nor anything moved in (add it there instead)', e2 && e2.sensitive && sp.items[pol.id].parent===hr);
    const sub=await D.ensureFolder(D.SENS_PATH+'/Board');
    const r=await D.move(sp.view(sec), D.SENS_PATH+'/Board');
    t('moving within Sensitive Material is fine', sp.items[sec.id].parent===sub);
    t('the TC Tracker folder is still its own (the shared code keeps them apart)', D.TC_BASE==='Home-Brace TC Tracker' && D.SENS_PATH!==D.TC_BASE); }

  /* 7. Links to files kept elsewhere: checked, saved once, un-linked (never deleted). */
  { const sp=SharePoint(), {D,store}=load(sp);
    let e=null; try{ await D.resolveLink('https://www.dropbox.com/s/abc/file.pdf'); }catch(x){ e=x; }
    t('a link that is not SharePoint/OneDrive is explained without asking Microsoft', e && e.badLink && !calls(sp,/\/shares\//).length);
    const url='https://omegaorthodontics-my.sharepoint.com/:x:/g/personal/heather/EaBc?e=abc';
    const od={id:'OD1', name:'2026 PRODUCTION DASHBOARD (New).xlsx', webUrl:url, parentReference:{driveId:'HEATHER-OD', id:'P', path:'/drive/root:'}};
    sp.shares[D.shareId(url)]=od;
    const item=await D.resolveLink(url);
    t('a OneDrive link resolves to the file', item.name===od.name);
    sp.perms.OD1=[{grantedToV2:{group:{displayName:'Home-Brace Members'}}, roles:['write']}];
    t('shared with the Home-Brace group: everyone can open it', (await D.whoCanOpen(item))===true);
    sp.perms.OD1=[{link:{scope:'organization'}, roles:['read']}];
    t('shared with the whole practice: everyone can open it', (await D.whoCanOpen(item))===true);
    sp.perms.OD1=[{grantedToV2:{user:{displayName:'Sabrina Varga'}}, roles:['write']}];
    t('shared with named people only: says so, so the page can warn', (await D.whoCanOpen(item))===false);
    sp.perms.OD1=new Error('nope');
    t('when the check itself is refused, it says "don\u2019t know", not "fine"', (await D.whoCanOpen(item))===null);
    t('a file already in the Home-Brace library needs no check', (await D.whoCanOpen({id:'z', parentReference:{driveId:'D1'}}))===true);
    let bad=null; try{ await D.resolveLink('https://omegaorthodontics.sharepoint.com/:w:/s/x/nothere'); }catch(x){ bad=x; }
    t('a link to something you cannot see says what to do', bad && bad.badLink && /share the file/.test(bad.message));
    await D.addLink('hr','',item,true,'Priya Tatum');
    await D.addLink('hr','',item,true,'Priya Tatum');
    const L=await D.links();
    t('the same link twice is one entry', L.length===1 && L[0].name===od.name && L[0].sec==='hr');
    await D.unlink(L[0].id,'Priya Tatum');
    const L2=await D.links();
    t('un-linking hides it and keeps the record - nothing deleted', L2.length===1 && L2[0].hidden===true && L2[0].hiddenBy==='Priya Tatum');
    await D.addLink('hr','',item,true,'Priya Tatum');
    t('linking it again brings it back', (await D.links())[0].hidden===false);
    const w=store.writes; await D.unlink('no-such-link');
    t('un-linking something that is not there writes nothing', store.writes===w); }

  /* 8. "Only certain people": saved for exactly the items, only when it says something. */
  { const sp=SharePoint(), {D,store}=load(sp);
    await D.setAudience(['I1','I2'],{teams:['Office Managers'],offices:['Carlsbad']},'Priya Tatum');
    const m=await D.meta();
    t('who can see it is saved for each item', m.I1 && m.I2 && m.I1.teams[0]==='Office Managers' && m.I2.offices[0]==='Carlsbad');
    const w=store.writes; await D.setAudience(['I3'],{teams:[],offices:[]});
    t('"everyone who can open the folder" writes nothing', store.writes===w && !(await D.meta()).I3); }

  /* 9. Who can see one item, changed later (07/10): set it, then back to everyone. */
  { const sp=SharePoint(), {D,store}=load(sp);
    await D.setAudience(['F1','F2'], {teams:['Office Managers'], offices:[]}, 'Priya Tatum');
    await D.clearAudience(['F1']);
    const m=store.data.ph_docmeta;
    t('back to everyone takes off only that item\u2019s entry', !m.F1 && m.F2 && m.F2.teams[0]==='Office Managers');
    const w=store.writes; await D.clearAudience(['F1']); await D.clearAudience(['nope']); await D.clearAudience([]);
    t('nothing to take off writes nothing', store.writes===w); }

  /* 10. VENDORS & BILLS (21/12/2026): two folder trees beside Home-Brace Documents, locked by Home-Brace itself. */
  { const sp=SharePoint(), {D}=load(sp);
    let fenced=0; ['Home-Brace Documents','Home-Brace Vendors/a/b','Home-Brace Vendors/..','Home-Brace Vendorsx/Carlsbad','Home-Brace Payroll/Carlsbad','Home-Brace Vendors/'].forEach(p=>{ try{ D.vendFolder(p); }catch(e){ if(e.fenced) fenced++; } });
    t('Vendors: only the two roots and one office folder inside each are ever touched', fenced===6 && !!D.vendFolder('Home-Brace Vendors') && !!D.vendFolder('Home-Brace Vendor Logins/Carlsbad'));
    const e=await D.vendLock('Home-Brace Documents/HR').then(()=>null, x=>x);
    t('...and the lock refuses anything else before a single call', e && e.fenced && !sp.calls.length);
    const r=await D.vendLock('Home-Brace Vendors');
    const root=sp.find('Home-Brace Vendors');
    t('locking makes the folder if it isn\u2019t there', !!root && root.folder);
    sp.perms[root.id]=[{id:'M', roles:['write'], grantedToV2:{siteGroup:{displayName:'Home-Brace Members'}}},
      {id:'V', roles:['read'], grantedToV2:{siteGroup:{displayName:'Home-Brace Visitors'}}},
      {id:'O', roles:['owner'], grantedToV2:{siteGroup:{displayName:'Home-Brace Owners'}}},
      {id:'P', roles:['write'], grantedToV2:{user:{email:'priya@example.com', displayName:'Priya Tatum'}}}];
    const r2=await D.vendLock('Home-Brace Vendors');
    const left=sp.perms[root.id].map(x=>x.id).join();
    t('locking takes off Members and Visitors only - Owners and named people stay', r2.locked===true && r2.removed===2 && left==='O,P');
    t('...and nothing else was deleted', calls(sp,/./,'DELETE').length===2 && calls(sp,/permissions\/(M|V)$/,'DELETE').length===2);
    const r3=await D.vendLock('Home-Brace Vendors');
    t('a folder already locked: nothing to take off, still locked', r3.locked===true && r3.removed===0 && calls(sp,/./,'DELETE').length===2);
    sp.perms[root.id].push({id:'L', roles:['read'], link:{scope:'organization'}});
    t('an organisation-wide link counts as NOT locked (named, never deleted here)', (await D.vendLock('Home-Brace Vendors')).locked===false && calls(sp,/./,'DELETE').length===2);
    const done=await D.vendSync({'Home-Brace Vendors/Carlsbad':{'gabriela@example.com':'write'}, 'Home-Brace Vendor Logins/Carlsbad':{'gabriela@example.com':'write'}, 'Home-Brace Payroll/Carlsbad':{'x@example.com':'write'}}, {});
    t('the sync gives an office folder in each tree', done['Home-Brace Vendors/Carlsbad'].gave.length===1 && done['Home-Brace Vendor Logins/Carlsbad'].gave.length===1 && !!sp.find('Home-Brace Vendor Logins/Carlsbad'));
    t('...and refuses a folder that isn\u2019t a Vendors one, touching nothing there', done['Home-Brace Payroll/Carlsbad'].failed.length===1 && !sp.find('Home-Brace Payroll')); }
  /* A Vendors folder someone deleted in SharePoint while Admin was open: the next lock makes it again (it used to stop on
     "itemNotFound" until the page was reloaded - the folder's id was remembered). */
  { const sp=SharePoint(), {D}=load(sp);
    await D.vendLock('Home-Brace Vendors/Carlsbad');
    const old=sp.find('Home-Brace Vendors/Carlsbad'), par=sp.items[old.parent];
    par.children=par.children.filter(id=>id!==old.id); delete sp.items[old.id];
    const r=await D.vendLock('Home-Brace Vendors/Carlsbad').then(x=>x, e=>({err:e.message}));
    const now=sp.find('Home-Brace Vendors/Carlsbad');
    t('Vendors: a folder deleted in SharePoint while Admin is open is made again on the next run', !r.err && r.locked===true && !!now && now.id!==old.id); }

  console.log(ok.map(s=>'  PASS  '+s).join('\n'));
  if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})().catch(e=>{ console.log('  FAIL  crashed: '+(e&&e.stack||e)); console.log('\n0 passed, 1 failed'); process.exit(1); });
