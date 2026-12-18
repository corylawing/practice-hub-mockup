/* DOWNLOAD FOR GUSTO (11/12/2026). Cory: "We need to give Heather the ability to download the Payroll in format for
   Gusto so she can automatically upload" - "Excel download like we have and also Gusto Format Download".
       node test/paygusto.test.js
   Heather 11/12: "ER hours equal 1 per patient seen and are regular hours"; "leave doctors out".
   Gusto finds each person by worker_code = the staff list's Employee ID (Cory: "are you sure we don't have employee id
   somewhere?" - checked: the list's IDs are Gusto's codes). Made-up people and codes only. */
const fs=require('fs'), path=require('path');
const PR=require(path.join(__dirname,'..','v1','payrules.js'));
const H=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const U=fs.readFileSync(path.join(__dirname,'..','v1','user.js'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
const fn=(S,name)=>{ const i=S.indexOf('function '+name+'('); if(i<0) return ''; let d=0, j=S.indexOf('{', i);
  for(let k=j;k<S.length;k++){ if(S[k]==='{') d++; else if(S[k]==='}'){ d--; if(!d) return S.slice(i, k+1); } } return ''; };

const HEAD='last_name,first_name,title,worker_code,regular_hours,overtime_hours,double_overtime_hours,missed_break_hours,holiday_hours,vacation_hours,sick_hours,bonus,commission,paycheck_tips,cash_tips,correction_payment,reimbursement,personal_note';

/* ---- the rules (payrules.js) ---- */
const has=typeof PR.gustoRow==='function' && typeof PR.gustoCsv==='function' && typeof PR.gustoCode==='function' && typeof PR.gustoName==='function';
t('payrules has the Gusto rules', has);
if(has){
  t('the columns are exactly Gusto’s own file', PR.GUSTO_COLS.join(',')===HEAD);
  const p={first:'Avery', last:'Brooks'};
  const c={reg:70, ers:3, ot1:5, ot2:1.5, holH:0, pto:8, sick:0, total:275.5, reimb:38.76};
  const r=PR.gustoRow(p, c, 'ab12cd'), col=k=>r[PR.GUSTO_COLS.indexOf(k)];
  t('names and the worker code', col('last_name')==='Brooks' && col('first_name')==='Avery' && col('worker_code')==='ab12cd' && col('title')==='');
  t('regular hours = regular + ER hours (Heather: "are regular hours")', col('regular_hours')===73);
  t('overtime = week 1 + week 2', col('overtime_hours')===6.5);
  t('PTO goes in vacation hours, sick in sick hours, holiday hours in holiday hours (none = an empty cell)', col('vacation_hours')===8 && col('sick_hours')==='' && col('holiday_hours')==='');
  t('bonus = the row’s Total (one bonus column in Gusto)', col('bonus')===275.5);
  t('reimbursement = Reimburse', col('reimbursement')===38.76);
  t('double overtime, missed break, commission, tips, correction, note empty',
    ['double_overtime_hours','missed_break_hours','commission','paycheck_tips','cash_tips','correction_payment','personal_note'].every(k=>col(k)===''));
  const z=PR.gustoRow(p, {reg:0, ers:0, ot1:0, ot2:0, holH:16, pto:0, sick:4, total:0, reimb:0}, 'zz');
  t('nothing to pay: bonus and reimbursement empty; holiday hours for someone paid in hours',
    z[PR.GUSTO_COLS.indexOf('bonus')]==='' && z[PR.GUSTO_COLS.indexOf('reimbursement')]==='' && z[PR.GUSTO_COLS.indexOf('holiday_hours')]===16 && z[PR.GUSTO_COLS.indexOf('sick_hours')]===4);
  /* 18/12/2026, a payroll user after entering payroll in Gusto: "when the system generates an excel sheet it puts "0" if there is
     not other value. I erased all the zeros and left the box blank instead and it fixed the issue." */
  t('no cell in the Gusto file is ever 0 - a column with nothing in it is left blank (a 0 broke Gusto’s import)',
    z.every(x=>x!==0 && x!=='0') && r.every(x=>x!==0 && x!=='0') && !/,0(,|\r\n)/.test(PR.gustoCsv([z, r])) &&
    PR.gustoRow(p, {}, 'e').slice(4).every(x=>x===''));
  t('hours and money keep 2 decimals at most', PR.gustoRow(p, {reg:10.333333, ers:0, ot1:0, ot2:0, holH:0, pto:0, sick:0, total:10.005, reimb:0}, 'q')[PR.GUSTO_COLS.indexOf('regular_hours')]===10.33);

  const txt=PR.gustoCsv([r, PR.gustoRow({first:'Ana, Jr.', last:'O"Neil'}, c, 'x1')]);
  t('the file: Gusto’s header first, lines end CRLF, no BOM, a last CRLF', txt.indexOf(HEAD+'\r\n')===0 && txt.charCodeAt(0)!==0xFEFF && /\r\n$/.test(txt) && txt.split('\r\n').length===4);
  t('a name with a comma or a quote stays in its cell', txt.indexOf('"O""Neil","Ana, Jr."')>=0);
  t('a value starting with = + - @ can’t run as a formula', PR.gustoCsv([PR.gustoRow({first:'=cmd', last:'X'}, c, 'q')]).indexOf("'=cmd")>=0);

  /* the worker code from the staff list */
  const roster=[
    {name:'Avery Brooks', email:'avery@example.com', empId:'ab12cd'},
    {name:'Jordan Ellis', email:'', empId:'je34kl'},
    {name:'Sofia "Sofi" Navarro', email:'', empId:'sn56mn'},
    {name:'Marisol Rios', email:'', empId:''},
    {name:'Maria Lopez', email:'', empId:'ml1'}, {name:'Maria Lopez', email:'', empId:'ml2'},
    {name:'Dana Fox', _was:'Dana Smith', email:'', empId:'df9'},
    {name:'Kim Park', email:'', empId:'old1', empAdmin:'new1'},
    {name:'Lee Wu', email:'', empId:'lw1', empAdmin:''}
  ];
  const code=(p)=>PR.gustoCode(p, roster);
  t('by email first', code({first:'Ave', last:'Brooks', email:'AVERY@example.com'}).code==='ab12cd');
  t('else by name (case, accents and spaces don’t matter)', code({first:'jordan ', last:'ÉLLIS'}).code==='je34kl');
  t('…or the nickname', code({first:'Sofi', last:'Navarro'}).code==='sn56mn' && code({first:'Sofia', last:'Navarro'}).code==='sn56mn');
  t('…or the staff list’s name before Admin changed it', code({first:'Dana', last:'Smith'}).code==='df9' && code({first:'Dana', last:'Fox'}).code==='df9');
  t('Payroll’s own name can carry the nickname too: "Sofia (Sofi)" / \'Sofia "Sofi"\'',
    code({first:'Sofia (Sofi)', last:'Navarro'}).code==='sn56mn' && code({first:'Sofia "Sofi"', last:'Navarro'}).code==='sn56mn');
  t('on the list with no Employee ID: noid', code({first:'Marisol', last:'Rios'}).why==='noid' && !code({first:'Marisol', last:'Rios'}).code);
  t('two people with that name: never guessed', code({first:'Maria', last:'Lopez'}).why==='two' && !code({first:'Maria', last:'Lopez'}).code);
  t('not on the list: none', code({first:'Zed', last:'Nobody'}).why==='none');
  t('the Employee ID typed in Admin -> People wins; blanked in Admin = no ID', code({first:'Kim', last:'Park'}).code==='new1' && code({first:'Lee', last:'Wu'}).why==='noid');
  t('the file name: the company in Gusto’s style + the pay date',
    PR.gustoName(['Farnsworth Orthodontics, P.C. (Clovis)'], '2026-12-18')==='farnsworth-orthodontics-p-c-clovis-timesheet-2026-12-18.csv' &&
    PR.gustoName(['Ábc & Co', 'Two LLC'], '2027-01-01')==='abc-co-two-llc-timesheet-2027-01-01.csv');
}

/* ---- Admin's Employee ID reaches Payroll without changing any existing key ---- */
const rv=fn(U, 'rosterView');
t('rosterView passes Admin’s Employee ID as empAdmin (a new field)', /if\(typeof o\.emp==='string'\) v\.empAdmin=o\.emp\.trim\(\);/.test(rv));
t('…and never touches empId (celebrations and usage are keyed by it)', !/v\.empId\s*=/.test(rv) && !/v\.emp\s*=/.test(rv));

/* ---- the page ---- */
const gf=fn(H, 'gustoFiles');
t('the page builds one file per section (entered together = one file)', /sections\(\)/.test(gf) && /combEntries\(n, sent\)/.test(gf) && /entryCalc\(n, pr, en\)/.test(gf));
t('only sent sheets go in; doctors are never rows', /status==='sent'/.test(gf) && !/docRows|docs/.test(gf));
t('someone with no code is left out and listed, never a row with an empty worker code', /missing\.push/.test(gf) && /if\(!g\.code\)/.test(gf));
t('a button beside Download for Excel', /data-act="csv">⬇ Download for Excel<\/button>'\+\s*'<button class="btn ghost sm" data-act="gusto">⬇ Download for Gusto<\/button>/.test(H));
t('the dialog: one download per company, what’s left out, how to upload', /function gustoDlg\(/.test(H) && /data-act="gustodl"/.test(H) && /Import payroll data/.test(fn(H,'gustoDlg')) && /Admin → People → Employee ID/.test(fn(H,'gustoDlg')));
t('the acts are wired', /act==='gusto'\)\{ gustoDlg\(\); return; \}/.test(H) && /act==='gustodl'\)\{ gustoSave\(/.test(H));
t('Excel download unchanged: still its own columns and name', /function csv\(n\)\{/.test(H) && /a\.download='Payroll '\+lab\(n\)/.test(H));

/* run the page's gustoFiles on made-up sheets: two offices entered together, one not sent */
if(has && gf){
  const OFF={a:{k:'a',n:'Cruces FFO',co:'One LLC'}, b:{k:'b',n:'Cruces LCO',co:'Two LLC'}, c:{k:'c',n:'Clovis',co:'Three P.C.'}};
  const pe={x:{id:'x',first:'Elena',last:'Vega',email:'elena@example.com'}, y:{id:'y',first:'Shea',last:'Cole'}, z:{id:'z',first:'Rowan',last:'Pierce'}};
  const sheets={a:{status:'sent'}, b:{status:'sent'}, c:{status:'draft'}};
  const ents={'a,b':[{p:pe.x, parts:[{k:'a'},{k:'b'}]}, {p:pe.y, parts:[{k:'a'}]}], 'c':[{p:pe.z, parts:[{k:'c'}]}]};
  const roster=[{name:'Elena Vega', email:'elena@example.com', empId:'ev1'}, {name:'Rowan Pierce', email:'', empId:'rp1'}];
  const env=new Function('PR','OFF','sheets','ents','roster', `
    const sections=()=>[['a','b'],['c']], get=(n,k)=>sheets[k], P=()=>({pay:'2026-12-18', start:'2026-11-29'}),
      combEntries=(n,ks)=>ents[ks.join(',')]||[], entryCalc=(n,pr,en)=>({c:{reg:en.parts.length*30, ers:1, ot1:0, ot2:0, holH:0, pto:0, sick:0, total:100, reimb:0}}),
      LIVEPAY=true, PH={rosterView:()=>roster}, gustoRoster=()=>roster, demoCode=()=>'';
    ${gf}
    return gustoFiles;`)(PR, OFF, sheets, ents, roster);
  const files=env('2026-25');
  const f1=files[0], f2=files[1];
  t('two offices entered together = ONE file, named after both companies', files.length===2 && f1.ks.join()==='a,b' && f1.name==='one-llc-two-llc-timesheet-2026-12-18.csv');
  t('a person on both sheets = one row with the hours added (61 = 60 + 1 ER hour)', f1.rows.length===1 && /^Vega,Elena,,ev1,61,/.test(f1.csv.split('\r\n')[1]));
  t('someone with no Employee ID is left out and named', f1.missing.length===1 && f1.missing[0].p.id==='y' && f1.missing[0].why==='none');
  t('an office not sent: nothing from it, and it says so', f2.rows.length===0 && f2.notSent.join()==='c');
}

console.log(ok.length+' passed, '+bad.length+' failed'); bad.forEach(b=>console.log('  FAIL  '+b));
process.exitCode=bad.length?1:0;
