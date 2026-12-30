/* ADMIN -> PEOPLE AND PAYROLL ARE LINKED (30/12/2026).
       node test/paylink.test.js
   Heather: "when I remove someone from Home brace they do not automatically get removed from payroll. I also noticed that if
   I update someone's name on the admin side, it does not update on the payroll side ... would it be okay to link them?" and
   "I can't change last names on the payroll side of things at all."
   The page's own code, with user.js and payrules.js as they are. Made-up people only. */
const fs=require('fs'), path=require('path');
const V1=path.join(__dirname,'..','v1'), PR=require(path.join(V1,'payrules.js'));
const H=fs.readFileSync(path.join(V1,'payroll.html'),'utf8'), U=fs.readFileSync(path.join(V1,'user.js'),'utf8'), A=fs.readFileSync(path.join(V1,'admin.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fnIn=(S,name)=>{ const i=S.indexOf('function '+name+'('); if(i<0) return ''; let d=0; for(let k=S.indexOf('{',S.indexOf(')',i));k<S.length;k++){ if(S[k]==='{') d++; else if(S[k]==='}'){ d--; if(!d) return S.slice(i,k+1); } } return ''; };
const cut=(a,b)=>{ const i=H.indexOf(a), j=H.indexOf(b,i); if(i<0||j<0) throw new Error('missing '+a); return H.slice(i,j); };

/* ---------- names ---------- */
const nm=(f,l,was,now)=>{ const r=PR.shownName(f, l, was ? {name:now, _was:was} : {name:now}); return r.first+'|'+r.last; };
t('a new last name', nm('Brooke','Barrow','Brooke Barrow','Brooke Hale')==='Brooke|Hale');
t('…with Payroll’s own nickname kept: "Annabel (Annie)"', nm('Annabel (Annie)','Barrow','Annabel (Annie) Barrow','Annabel "Annie" Hale')==='Annabel (Annie)|Hale');
t('…two first names, the way Payroll splits them ("Mary Ann" + "Smith")', nm('Mary Ann','Smith','Mary Ann Smith','Mary Ann Jones')==='Mary Ann|Jones' && nm('Mary Ann','Smith','Mary Ann Smith','Mary Beth Smith')==='Mary Beth|Smith');
t('…a two-part last name', nm('Ana','Cruz','Ana Cruz','Ana de la Cruz')==='Ana|de la Cruz');
t('a new first name; a changed nickname; both names', nm('Kris','Moss','Kris Moss','Kristen Moss')==='Kristen|Moss' && nm('Ana (Annie)','Moss','Ana (Annie) Moss','Ana "Nan" Moss')==='Ana (Nan)|Moss' && nm('Ana (Annie)','Moss','Ana (Annie) Moss','Anna "Annie" Moss')==='Anna (Annie)|Moss' && nm('Kris','Moss','Kris Moss','Kristen Hale')==='Kristen|Hale');
t('Payroll’s own shorter first name stays when only the last name changed', nm('Lexi','Moss','Alexandra "Lexi" Moss','Alexandra "Lexi" Hale')==='Lexi|Hale');
t('nothing changed in Admin = Payroll’s own name, to the character', nm('Annabel (Annie)','Barrow','','Annabel "Annie" Barrow')==='Annabel (Annie)|Barrow' && JSON.stringify(PR.shownName('A','B',null))==='{"first":"A","last":"B"}');

/* ---------- who is who ---------- */
const T=[{name:'Annabel "Annie" Hale', _was:'Annabel (Annie) Barrow', email:''}, {name:'Sam Stone', email:'sam@x.com'}, {name:'Sam Stone', email:''}];
t('found with a nickname and no email (this is what didn’t work: her new last name never reached Payroll)', PR.teamRow({first:'Annabel (Annie)', last:'Barrow', email:''}, T)===T[0]);
t('the email decides between two people with one name; without it, nobody is guessed', PR.teamRow({first:'Sam', last:'Stone', email:'SAM@x.com'}, T)===T[1] && PR.teamRow({first:'Sam', last:'Stone', email:''}, T)===null);
const LV=[{name:'Kim Park', email:'', _left:'2026-12-30'}, {name:'Lee Wu', email:'', _left:''}, {name:'Sam Stone', email:'', _left:'2026-12-01'}];
t('removed in Admin: found, with the day', PR.leftRow({first:'Kim', last:'Park'}, T, LV).on==='2026-12-30' && PR.leftRow({first:'Lee', last:'Wu'}, T, LV).on==='');
t('…never someone still on the team list, even if a namesake was removed or two could be them', PR.leftRow({first:'Sam', last:'Stone'}, T, LV)===null && PR.leftRow({first:'Never', last:'There'}, T, LV)===null);

/* ---------- on the sheets: the page's own code ---------- */
function page(o){
  const P=n=>Object.assign({}, PR.period(n-20), {n}), CUR=27, NEXT=28;       // #27 = 2027-01, ended Dec 26; #28 = Dec 27 - Jan 9
  const people=o.people.map(p=>Object.assign({email:'', offices:['clovis'], n:p.first+' '+p.last}, p)), saved=[], S={removed:o.removed||{}, added:[], bonus:{}}, rows=o.rows||{};
  const PH={rosterView:()=>o.team, leftView:()=>o.left||[], email:()=>'h@x.com', me:()=>({})};
  const box={enf:{value:''}, enl:{value:''}, enerr:{textContent:''}}, says=[];
  return new Function('PR','PH','P','CUR','NEXT','people','S','rows','saved','box','says','o', `
    const window={PH}, LIVEPAY=true, BEFORE=false, TODAY='2026-12-30', OFF={clovis:{n:'Clovis',k:'clovis'}}, OFFICES=[OFF.clovis];
    const everyone=()=>people, who=id=>people.find(p=>p.id===id), byLast=(a,b)=>(a.last+' '+a.first).localeCompare(b.last+' '+b.first), disp=p=>p.last+', '+p.first, esc=s=>String(s), fmt=d=>d, lab=n=>'#'+n, R=()=>({ro:!!o.ro});
    const num=v=>parseFloat(v)||0, typedRow=x=>!!x && (num(x.w1)>0 || !!x.notes), get=(n,k)=>({rows:(rows[n]||{})});
    const el=id=>box[id], openDlg=h=>{ box.html=h; box.enf.value=(h.match(/id="enf"[^>]*value="([^"]*)"/)||[])[1]; box.enl.value=(h.match(/id="enl"[^>]*value="([^"]*)"/)||[])[1]; }, top=x=>x, closeDlg=()=>{ box.closed=true; }, render=()=>{ adminNames(); }, save=()=>{}, toast=m=>says.push(m), nowISO=()=>'2026-12-30T10:00';
    const livePerson=(id,fn)=>{ const q=Object.assign({}, o.people.find(p=>p.id===id)); fn(q); saved.push(q); };
    box.enl.focus=box.enl.select=()=>{};
    ${cut('  function adminNames(){','  const ownFirst=p=>')}
    ${cut('  const ownFirst=p=>','  const bonusOf=')}
    ${cut('  const activeAt=(o,n)=>','\n')}
    ${fnIn(H,'rowPeople')}
    ${cut('  const nameCan=p=>','\n')} ${fnIn(H,'nameDlg')} ${fnIn(H,'nameSave')}
    const goneRow=${'`'}+${'`'}; const act=(act,v)=>{ ${cut("    if(act==='rmpok'){","    if(act==='adddoc'){")} };
    const settings=()=>{ const gone=everyone().filter(p=>isOff(p)).sort(byLast); return ''+${cut("      gone.map(p=>{ const m=lastOn(p)","      '</tbody></table></div></div>';\n    const docs=").trim().replace(/\+$/,'')}; };
    adminNames();
    return {on:n=>rowPeople(n,'clovis').map(p=>p.id).join(), names:()=>people.map(disp), pill:(id,n)=>leftPill(who(id),n), settings, act, again:()=>adminNames(), can:id=>nameCan(who(id)), dlg:id=>nameDlg(who(id)), saveName:id=>nameSave(who(id)), saved, box, says, S, people};`)(PR,PH,P,CUR,NEXT,people,S,rows,saved,box,says,o);
}
const TEAM=[{name:'Avery Stone', email:''}, {name:'Annabel "Annie" Hale', _was:'Annabel (Annie) Barrow', email:''}];
const PPL=[{id:'a', first:'Avery', last:'Stone'}, {id:'k', first:'Kim', last:'Park'}, {id:'b', first:'Annabel (Annie)', last:'Barrow'}];
{ const p=page({people:PPL, team:TEAM, left:[{name:'Kim Park', _left:'2026-12-30'}]});
  t('a last name changed in Admin shows in Payroll', p.names().join('; ')==='Stone, Avery; Park, Kim; Hale, Annabel (Annie)');
  t('removed in Admin on Dec 30: still on the pay period they left in (Dec 27 - Jan 9), for their last hours', p.on(28)==='b,k,a');
  t('…and says so beside the name, only on their last sheet', /pill p-late left"[^>]*>Left 2026-12-30</.test(p.pill('k',28)) && p.pill('k',27)==='' && p.pill('a',28)==='');
  t('…off by itself from the next one', p.on(29)==='b,a');
  t('…Settings says it, with "Take off now" and "Keep on payroll"', /Park, Kim<[\s\S]*Removed in Admin 2026-12-30 — still on #28 for their last hours, off after that[\s\S]*data-act="rmp" data-v="k">Take off now<[\s\S]*data-act="backp" data-v="k">Keep on payroll</.test(p.settings()) && !/Stone, Avery/.test(p.settings()));
  t('nothing is written to anyone’s file for any of it, and running again changes nothing', p.saved.length===0 && p.again()===false && p.S.removed.k===undefined);
  p.act('backp','k'); p.again();
  t('"Keep on payroll": stays, from then on, and it is kept in their file', p.on(29)==='b,k,a' && p.saved.length===1 && p.saved[0].stay==='2026-12-30' && !p.saved[0].gone);
}
{ const L=[{name:'Kim Park', _left:'2026-12-20'}];
  t('removed during the pay period that just ended: on that sheet, not on the one in progress', (p=>p.on(27)==='b,k,a' && p.on(28)==='b,a' && /Left/.test(p.pill('k',27)))(page({people:PPL, team:TEAM, left:L})));
  t('…anything already typed for them keeps its row (nobody’s hours disappear)', page({people:PPL, team:TEAM, left:L, rows:{28:{k:{w1:12}}}}).on(28)==='b,k,a');
  t('…past sheets are never changed', page({people:PPL, team:TEAM, left:L, rows:{26:{k:{w1:40}, a:{w1:40}}}}).on(26)==='k,a');
  t('…removed before the day was kept: off, unless something is typed', (p=>p.on(28)==='b,a' && p.on(27)==='b,a')(page({people:PPL, team:TEAM, left:[{name:'Kim Park', _left:''}]})) && page({people:PPL, team:TEAM, left:[{name:'Kim Park', _left:''}], rows:{27:{k:{w1:9}}}}).on(27)==='b,k,a');
  t('…put back in Admin = back on payroll by itself', page({people:PPL, team:TEAM.concat([{name:'Kim Park', email:''}]), left:L}).on(28)==='b,k,a');
  t('…kept on payroll once, then removed again later: off again', page({people:PPL.map(p=>p.id==='k' ? Object.assign({}, p, {stay:'2026-12-01'}) : p), team:TEAM, left:L}).on(28)==='b,a');
  t('taken off in Payroll itself works as before', (p=>p.on(28)==='b,k' && /Taken off 2026-12-29 — their past sheets are kept/.test(p.settings()) && />Bring back</.test(p.settings()))(page({people:PPL, team:TEAM, left:[], removed:{a:'2026-12-29'}})));
}
{ const none=page({people:PPL, team:[], left:[]});
  t('Admin’s list didn’t load: nobody goes off, no name changes, no Edit name', none.on(28)==='b,k,a' && none.names()[2]==='Barrow, Annabel (Annie)' && !none.can('k'));
}
/* ---------- a name changed in Payroll ---------- */
{ const p=page({people:PPL, team:TEAM, left:[]});
  t('Edit name: only for someone who isn’t in Admin (everyone else has one place to change it)', p.can('k') && !p.can('a') && !p.can('b') && !page({people:PPL, team:TEAM, left:[], ro:true}).can('k'));
  p.dlg('k'); t('…the window has both names', p.box.enf.value==='Kim' && p.box.enl.value==='Park' && />Save</.test(p.box.html));
  p.box.enl.value='  '; p.saveName('k'); t('…never saved without a last name', p.box.enerr.textContent==='Their first and last name, please.' && !p.saved.length);
  p.box.enl.value=' Lane '; p.saveName('k');
  t('…saved, shown at once, and the name before is kept in their file', p.names()[1]==='Lane, Kim' && p.saved.length===1 && p.saved[0].last==='Lane' && p.saved[0].names.length===1 && p.saved[0].names[0].last==='Park' && p.saved[0].names[0].till==='2026-12-30T10:00');
}
/* ---------- Admin and the shared list ---------- */
{ const x=new Function(fnIn(U,'cleanExtra')+' return cleanExtra;')();
  t('the removed list keeps the day; an older record still reads; the copy given out is never the kept one', (r=>r.left.k==='2026-12-30' && r.removed[0]==='k')(x({added:[], removed:['k'], left:{k:'2026-12-30'}})) && JSON.stringify(x({added:[1], removed:['k']}))==='{"added":[1],"removed":["k"],"left":{}}' && JSON.stringify(x(null))==='{"added":[],"removed":[],"left":{}}' && (o=>{ x(o).left.z=1; return !o.left.z; })({left:{}}));
  t('…read the same way everywhere (this browser’s copy, SharePoint’s, and a save)', (U.match(/ROSTER_EXTRA=cleanExtra\(/g)||[]).length===2 && /const ex=cleanExtra\(cur\);/.test(U) && /leftView,removedRows,/.test(U));
  t('Admin → Remove writes the day, Restore clears it, and the question says what happens in Payroll', /ex\.removed\.push\(key\); ex\.left\[key\]=day; return ex;/.test(fnIn(A,'removePerson')) && /delete ex\.left\[key\]; return ex;/.test(fnIn(A,'restorePerson')) && /they stay on the pay period/.test(fnIn(A,'removePerson')));
  t('Gusto’s file: someone who left keeps their worker code for the last pay; a namesake still here isn’t counted twice', /team\.concat\(left\.filter\(r=>!team\.some\(q=>PR\.sameName\(\{first:q\.name\}, r\)\)\)\)/.test(fnIn(H,'gustoRoster')));
}
console.log(ok.map(s=>'  PASS  '+s).join('\n'));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
