/* VENDORS & BILLS STORAGE (21/12/2026) - two locked folders, one folder per office in each.
       node test/vendstore.test.js
   vendstore.js against a stand-in SharePoint that knows who may open which folder: an admin (everything), an office
   manager with "Fill in" (their office's folder in BOTH trees), someone with "See" (their office's companies folder
   only, never the logins), and someone with no access. The page never makes a folder; a folder that isn't there says
   "not set up"; no access says so (never an empty list); a save never writes over what it couldn't read; two saves at
   once both land; nothing is deleted. Made-up people and companies only. */
const ok=[], bad=[];
function t(name, cond){ (cond?ok:bad).push(name); }
const COS='Home-Brace Vendors', LOG='Home-Brace Vendor Logins';

function library(opts){
  opts=opts||{};
  const sp={items:{}, next:1, etagN:1, calls:[], who:opts.who||'admin'};
  const add=(parent, name, isFolder, text)=>{ const id=(isFolder?'F':'I')+(sp.next++); sp.items[id]={id, parent, name, folder:isFolder, text, eTag:'"e'+(sp.etagN++)+'"'}; return sp.items[id]; };
  const pathOf=it=>{ const out=[]; let x=it; while(x){ out.unshift(x.name); x=sp.items[x.parent]; } return out; };
  const findPath=parts=>{ let parent=null, it=null; for(const n of parts){ it=Object.values(sp.items).find(x=>x.parent===parent && x.name===n); if(!it) return null; parent=it.id; } return it; };
  // admin: all. 'fill:<Office>': both trees' office folder. 'see:<Office>': the companies folder only. 'none': nothing.
  const canSee=it=>{
    if(sp.who==='admin') return true;
    if(sp.who==='none') return false;
    const [kind, office]=sp.who.split(':'), p=pathOf(it);
    if(p[1]!==office) return false;
    return p[0]===COS || (kind==='fill' && p[0]===LOG);
  };
  const view=f=>({id:f.id, name:f.name, file:{}, eTag:f.eTag, '@microsoft.graph.downloadUrl':'https://download.test/'+f.id+'?v='+f.eTag});
  const R=(st,b)=>Promise.resolve({ok:st<300, status:st, statusText:'x', json:()=>Promise.resolve(b), text:()=>Promise.resolve(typeof b==='string'?b:JSON.stringify(b))});
  sp.fetch=async (url, o)=>{
    o=o||{}; const m=o.method||'GET';
    if(url.indexOf('https://download.test/')===0){
      const id=url.slice(22).split('?')[0]; sp.calls.push('DOWNLOAD '+id);
      if(o.headers && o.headers.Authorization) return R(400,'no auth header allowed on a download address');
      const f=sp.items[id]; if(!f || !canSee(f)) return R(404,'gone');
      if(opts.unreadable && f.name===opts.unreadable) return R(200,'{not json');
      return R(200, f.text);
    }
    const p=url.replace('https://graph.microsoft.com/v1.0',''); sp.calls.push(m+' '+p);
    if(m==='DELETE') return R(500,{error:{message:'no deletes expected'}});
    if(m==='POST') return R(500,{error:{message:'the page must never make a folder'}});
    if(p==='/sites/omegaorthodontics.sharepoint.com:/sites/Home-Brace?$select=id') return R(200,{id:'S1'});
    if(p==='/sites/S1/drive?$select=id') return R(200,{id:'D1'});
    let mm;
    if((mm=/^\/drives\/D1\/root:\/(.+)\?\$select=id,folder$/.exec(p))){
      const parts=mm[1].split('/').map(decodeURIComponent), it=findPath(parts);
      if(!it) return R(404,{error:{message:'itemNotFound'}});
      if(!canSee(it)) return R(sp.who==='none'?403:404,{error:{message:'accessDenied'}});
      return R(200,{id:it.id, folder:it.folder?{}:undefined});
    }
    if((mm=/^\/drives\/D1\/items\/(F\d+)\/children\?\$top=200$/.exec(p))){
      const F=sp.items[mm[1]]; if(!F) return R(404,{error:{message:'itemNotFound'}}); if(!canSee(F)) return R(403,{error:{message:'accessDenied'}});
      return R(200,{value:Object.values(sp.items).filter(x=>x.parent===F.id && !x.folder).map(view)});
    }
    if((mm=/^\/drives\/D1\/items\/(I\d+)$/.exec(p)) && m==='GET'){
      const f=sp.items[mm[1]]; if(!f) return R(404,{error:{message:'gone'}});
      if(opts.raceOnce && !sp.raced){ sp.raced=true; const before=view(f); const cur=JSON.parse(f.text); cur.e.push({at:'x', by:'Someone Else', act:'show', co:'c9', lg:'l9'}); f.text=JSON.stringify(cur); f.eTag='"e'+(sp.etagN++)+'"'; return R(200, before); }
      return R(200, view(f));
    }
    if(m==='PUT' && opts.busyPuts>0){ opts.busyPuts--; return R(503,{error:{message:'busy'}}); }
    if(m==='PUT' && (mm=/^\/drives\/D1\/items\/(F\d+):\/([^:]+):\/content\?@microsoft\.graph\.conflictBehavior=fail$/.exec(p))){
      const F=sp.items[mm[1]]; if(!canSee(F)) return R(403,{error:{message:'accessDenied'}});
      const name=decodeURIComponent(mm[2]); if(Object.values(sp.items).some(x=>x.parent===F.id && x.name===name)) return R(409,{error:{message:'nameAlreadyExists'}});
      return R(201, view(add(F.id, name, false, String(o.body.text ? await o.body.text() : o.body))));
    }
    if(m==='PUT' && (mm=/^\/drives\/D1\/items\/(I\d+)\/content$/.exec(p))){
      const f=sp.items[mm[1]]; const im=o.headers && o.headers['If-Match'];
      if(im && im!==f.eTag) return R(412,{error:{message:'changed since you read it'}});
      f.text=String(o.body.text ? await o.body.text() : o.body); f.eTag='"e'+(sp.etagN++)+'"';
      return R(200, view(f));
    }
    return R(400,{error:{message:'unexpected '+m+' '+p}});
  };
  sp.mk=(...parts)=>{ let parent=null; parts.forEach(n=>{ const ex=Object.values(sp.items).find(x=>x.parent===parent && x.name===n); parent=(ex||add(parent, n, true)).id; }); return parent; };
  sp.put=(parts, name, val)=>add(sp.mk(...parts), name, false, JSON.stringify(val));
  sp.file=(parts, name)=>{ const F=findPath(parts); const f=F && Object.values(sp.items).find(x=>x.parent===F.id && x.name===name); return f && JSON.parse(f.text); };
  return sp;
}

function fresh(sp){
  delete require.cache[require.resolve('../v1/vendstore.js')];
  global.fetch=sp.fetch;
  global.PH_AUTH={ token:()=>Promise.resolve('tok') };
  const V=require('../v1/vendstore.js'); V._reset(); return V;
}
const errOf=p=>p.then(()=>null, e=>e);

(async ()=>{
  // 1. reading an office's companies
  { const sp=library(); sp.put([COS,'Carlsbad'],'companies.json',{v:1, cos:[{id:'c1', name:'Copperleaf Property Group', cat:'rent'}], paid:{}, notHere:[]});
    const V=fresh(sp), f=await V.cos.at('Carlsbad').get('companies');
    t('an admin reads an office’s companies', f && f.cos[0].name==='Copperleaf Property Group');
    t('the file is read through its download address, never a sign-in header on it', sp.calls.some(c=>c.indexOf('DOWNLOAD')===0));
    t('the logins tree not made yet = "not set up", not an empty list', (await V.logins.at('Carlsbad').get('logins').catch(e=>'ERR:'+e.status))==='ERR:404');
    sp.mk(LOG,'Carlsbad'); V._reset();
    t('a folder with no file yet = undefined (nothing saved yet), not an error', (await V.logins.at('Carlsbad').get('logins'))===undefined);
  }
  // 2. a folder that isn't there: "not set up", and the page never makes one
  { const sp=library(); sp.mk(COS);
    const V=fresh(sp), e=await errOf(V.cos.at('Hobbs').get('companies'));
    t('an office folder that isn’t there says "isn’t set up yet"', e && e.status===404 && /isn’t set up yet/.test(e.message) && /opens Admin/.test(e.message));
    t('...and nothing tried to make a folder', !sp.calls.some(c=>c.indexOf('POST')===0));
    const e2=await errOf(V.cos.at('Hobbs').update('companies', cur=>({v:1, cos:[], paid:{}, notHere:[]})));
    t('...and a save there is refused the same way (no folder made)', e2 && e2.status===404 && !sp.calls.some(c=>c.indexOf('POST')===0));
  }
  // 3. who may open what
  { const sp=library({who:'fill:Carlsbad'}); sp.put([COS,'Carlsbad'],'companies.json',{v:1,cos:[],paid:{},notHere:[]}); sp.put([LOG,'Carlsbad'],'logins.json',{v:1,l:{c1:[{id:'l1', user:'office', pw:'demo-1'}]}}); sp.put([COS,'Hobbs'],'companies.json',{v:1,cos:[],paid:{},notHere:[]});
    const V=fresh(sp);
    t('"Fill in" at Carlsbad reads Carlsbad’s logins', (await V.logins.at('Carlsbad').get('logins')).l.c1[0].pw==='demo-1');
    const e=await errOf(V.cos.at('Hobbs').get('companies'));
    t('...but not another office’s companies (told, never an empty list)', e && e.status>=400 && /Hobbs/.test(e.message));
  }
  { const sp=library({who:'see:Carlsbad'}); sp.put([COS,'Carlsbad'],'companies.json',{v:1,cos:[{id:'c1',name:'X'}],paid:{},notHere:[]}); sp.put([LOG,'Carlsbad'],'logins.json',{v:1,l:{}});
    const V=fresh(sp);
    t('"See" at Carlsbad reads the companies', (await V.cos.at('Carlsbad').get('companies')).cos.length===1);
    const e=await errOf(V.logins.at('Carlsbad').get('logins'));
    t('...but never the logins', !!e && e.status>=400);
  }
  { const sp=library({who:'none'}); sp.put([COS,'Carlsbad'],'companies.json',{v:1,cos:[],paid:{},notHere:[]});
    const V=fresh(sp), e=await errOf(V.cos.at('Carlsbad').get('companies'));
    t('no access says so, in words that send them to their administrator', e && e.status===403 && /administrator/.test(e.message));
  }
  // 4. saving
  { const sp=library(); sp.mk(COS,'Carlsbad');
    const V=fresh(sp);
    const r=await V.cos.at('Carlsbad').update('companies', cur=>{ const f=cur||{v:1,cos:[],paid:{},notHere:[]}; f.cos.push({id:'c1', name:'Blue Mesa Electric Co-op'}); return f; });
    t('the first save makes the file (never replacing one)', r.value.cos.length===1 && sp.file([COS,'Carlsbad'],'companies.json').cos[0].name==='Blue Mesa Electric Co-op');
    await V.cos.at('Carlsbad').update('companies', cur=>{ cur.cos.push({id:'c2', name:'City Water Department'}); return cur; });
    t('the next save changes it, keeping what was there', sp.file([COS,'Carlsbad'],'companies.json').cos.map(c=>c.id).join()==='c1,c2');
    t('saves send If-Match (a change in between is never lost)', sp.calls.filter(c=>/^PUT .*\/items\/I\d+\/content$/.test(c)).length===1);
    const n=sp.calls.length; const r2=await V.cos.at('Carlsbad').update('companies', ()=>undefined);
    t('nothing to change = nothing written', r2.unchanged===true && !sp.calls.slice(n).some(c=>c.indexOf('PUT')===0));
  }
  { const sp=library({raceOnce:true}); sp.put([LOG,'Carlsbad'],'opened_2026.json',{v:1,e:[]});
    const V=fresh(sp);
    await V.logins.at('Carlsbad').update('opened_2026', cur=>{ cur.e.push({at:'now', by:'Gabriela Garrison', act:'show', co:'c1', lg:'l1'}); return cur; });
    const f=sp.file([LOG,'Carlsbad'],'opened_2026.json');
    t('two people opening a password at once: both are recorded', f.e.length===2 && f.e.some(x=>x.by==='Someone Else') && f.e.some(x=>x.by==='Gabriela Garrison'));
  }
  { const sp=library({unreadable:'logins.json'}); sp.put([LOG,'Carlsbad'],'logins.json',{v:1,l:{c1:[{id:'l1'}]}});
    const V=fresh(sp), before=JSON.stringify(sp.file([LOG,'Carlsbad'],'logins.json'));
    const e=await errOf(V.logins.at('Carlsbad').update('logins', cur=>({v:1,l:{}})));
    t('a file that can’t be read is never written over', e && e.status===422 && /not written over/.test(e.message) && JSON.stringify(sp.file([LOG,'Carlsbad'],'logins.json'))===before);
    t('...and nothing was sent', !sp.calls.some(c=>c.indexOf('PUT')===0));
  }
  { const sp=library({busyPuts:1}); sp.put([COS,'Carlsbad'],'companies.json',{v:1,cos:[],paid:{},notHere:[]});
    const V=fresh(sp);
    await V.cos.at('Carlsbad').update('companies', cur=>{ cur.notHere.push('gas'); return cur; });
    t('SharePoint busy: tried again and saved', sp.file([COS,'Carlsbad'],'companies.json').notHere[0]==='gas');
  }
  // 5. fences
  { const sp=library(); const V=fresh(sp);
    let threw=0; ['', 'a/b', '..', '.', 'x\\y'].forEach(s=>{ try{ V.cos.at(s); }catch(_){ threw++; } });
    t('a folder name with a slash, "." or ".." is refused before anything is sent', threw===5 && sp.calls.length===0);
    t('nothing in this file deletes', !/'DELETE'/.test(require('fs').readFileSync(require.resolve('../v1/vendstore.js'),'utf8')));
    t('nothing in this file makes a folder', !/'POST'/.test(require('fs').readFileSync(require.resolve('../v1/vendstore.js'),'utf8')));
  }

  ok.forEach(n=>console.log('  PASS  '+n)); bad.forEach(n=>console.log('  FAIL  '+n));
  console.log('\n'+ok.length+' passed, '+bad.length+' failed');
  process.exit(bad.length?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
