/* NO FIXED PERSON'S NAME ON SCREEN (Cory 01/12/2026: "It shouldn't always be send to heather what if the COO ever
   changes then we need to change each button etc. thats not scalable"). Buttons, toasts, hints and notes say the ROLE
   ("whoever manages payroll", "the production Excel", "admins"); a name only where the app recorded who did it
   (entered by, saved by, reminder from = the signed-in person). Monthly has its own check in monthly.test.js.
   Left alone on purpose: sandbox mock-up personas/ribbons, made-up sample records, code comments, and past facts in
   review.js WORK (who asked, what she did before). The payroll managers' folder was "Heather" too - it is "Payroll
   managers" now, renamed in place by paystore.js (02/12/2026; see paystore.test.js). Run: node test/noname.test.js */
const fs=require('fs'), path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'..','v1',f),'utf8');
const ok=[], bad=[]; const t=(n,c)=>(c?ok:bad).push(n);
const PAY=rd('payroll.html'), PRULES=rd('payrules.js'), PSTORE=rd('paystore.js'), PADM=rd('prodadmin.js'), PROD=rd('production.html'),
      REV=rd('review.js'), OF=rd('orthofi.html'), OFJ=rd('orthofi.js'), TC=rd('tc.html'), INS=rd('insights.html'), GP=rd('guide-production.html');

t('Payroll: the send button, its dialog and toasts name nobody',
  /'Send the changes':'Send the sheet'/.test(PAY) && /'Send the sheet\?'/.test(PAY) && /\(again\?'Changes sent ✓':'Sent ✓'\)/.test(PAY) &&
  !/Send to Heather|Sent to Heather|Changes sent to Heather|Send the changes to Heather/.test(PAY));
t('...the rules, hints and notes say "the payroll manager" / "whoever manages payroll"',
  /<summary>Payroll rules, in short<\/summary>/.test(PAY) && /Overtime needs the payroll manager’s OK first/.test(PAY) && /placeholder="What payroll should know"/.test(PAY) &&
  !/Heather’s rules|Heather’s OK|What Heather should know|Heather sets their|Heather sees it|until Heather enters|Heather would ask|Heather adds it|into Heather’s Extra|goes to Heather with|her main Excel/.test(PAY));
t('...a reminder is from whoever sends it (the signed-in person), never a fixed name',
  /'Reminder from '\+PH\.name\(PH\.me\(\)\)/.test(PAY) && !/Reminder from Heather/.test(PAY));
t('...on the live site "entered by" is the person who ticked it - no fixed name filled in when it is unknown',
  /by:LIVEPAY \? \(\(PH\.name && PH\.name\(PH\.me\(\)\)\) \|\| ''\) : 'Heather'\}/.test(PAY) && /\|\| 'The payroll manager'\)\+' has entered '/.test(PAY) &&
  (PAY.match(/' — Entered in payroll'\+\(e\.by\?' by '\+esc\(e\.by\):''\)/g)||[]).length===2);
t('...the sheet Zihua Partners is "filled in by whoever manages payroll"; an unreadable private folder is named by its role',
  /k:'zihua'[^\n]*by:'whoever manages payroll', self:true/.test(PRULES) && /sub === PRIVATE \? 'the payroll manager’s folder' : sub/.test(PSTORE));
const code=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/[^\n]*/g,'$1');     // on-screen text, not comments
t('Production (admin + Enter Production): "the production Excel", not "Heather’s Excel" / "her Excel"',
  !/Heather’s Excel|Heather\\u2019s Excel|[Hh]er Excel|her save of|Her save of|after she saves|nothing she typed/.test(code(PADM)) &&
  !/Heather\\u2019s Excel|her Excel/.test(code(PROD)) && /Keep the production Excel up to date too/.test(PADM) && /Keep the production Excel up to date too/.test(GP));
t('Monthly review: what each app is for and the value calculator say a role',
  /use:'Every office sends its payroll sheet to whoever manages payroll, each pay period\.'/.test(REV) && /for leadership and the doctors\.'/.test(REV) &&
  /<p class="sub">Admins set the numbers;/.test(REV) && !/Heather and Jessica set|for Heather and the doctors|payroll to Heather|Heather decides|Heather gets one/.test(REV));
t('OrthoFi check: "the monitor reports", not a person; TC tour and insights say a role',
  /Check a month against the monitor reports/.test(OF) && !/Heather’s numbers|Heather’s Excel|Heather’s monitor|>Heather<\/th>|matches Heather/.test(OF) &&
  !/Heather’s rule/.test(OFJ) && !/Heather, Selene and leadership/.test(TC) && !/to be set with Heather/.test(INS));
/* THE PAYROLL MANAGERS' FOLDER (02/12/2026, Cory: "rename the Heather payroll folder too"): named for the role in both
   files that know it, and Admin's access sync never gives it to anyone - under its new name or the old one. */
{
  const vm=require('vm');
  globalThis.PH={isLive:()=>false}; const PS=require('../v1/paystore.js');
  const ctx={console,Promise,JSON,Math,Date,Object,Array,String,Number,Error,RegExp,URL,Blob,TextEncoder,btoa,setTimeout,clearTimeout,encodeURIComponent,decodeURIComponent,
    PH_AUTH:{token:()=>Promise.resolve('tok')}, PH_STORE:{get:()=>Promise.resolve(null), update:()=>Promise.resolve({})}, fetch:()=>Promise.reject(new Error('no network'))};
  ctx.window=ctx; vm.createContext(ctx); vm.runInContext(rd('docs.js'), ctx, {filename:'docs.js'});
  const D=ctx.PH_DOCS, fenced=n=>{ try{ D.payFolder('Home-Brace Payroll/'+n); return false; }catch(e){ return !!(e && /Not a payroll office folder/.test(e.message)); } };
  t('the payroll managers’ folder is “Payroll managers” in paystore.js and docs.js alike (was “Heather”)',
    PS.PRIVATE==='Payroll managers' && D.PAY_PRIVATE===PS.PRIVATE && JSON.stringify(Array.from(D.PAY_OLD_PRIVATE))===JSON.stringify(PS.OLD_PRIVATE) && PS.OLD_PRIVATE.indexOf('Heather')>=0);
  t('...Admin’s access sync never gives it to anyone, by its new name or its old one; an office folder still can be',
    fenced('Payroll managers') && fenced('Heather') && !fenced('Carlsbad'));
}
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log(ok.map(s=>'  PASS  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
