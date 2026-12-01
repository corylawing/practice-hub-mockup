/* PAYROLL - MY NOTES.
       node test/paynotes.test.js
   01/12/2026. A payroll user: "I've got some future payroll notes I'd like to keep in HB and my payroll section so I don't
   forget, but I only have the "next" payroll sheet available ... What do you think about like a subsection to payroll with
   a "notes for self" or "future payroll notes" type thing? We could add that whole January paycheck date thing on it too." */
const fs=require('fs'), path=require('path');
const P=fs.readFileSync(path.join(__dirname,'..','v1','payroll.html'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
t('a "📝 My notes" tab for everyone who uses Payroll (senders and whoever runs it), with how many are open',
  /\.concat\(\[\['notes','📝 My notes'\+\(myNotesOpen\(\) \? ' \('\+myNotesOpen\(\)\+'\)' : ''\)\]\]\);/.test(P) && /tab==='notes' \? viewMyNotes\(\)/.test(P));
t('a note can be tied to one of the next pay periods (about a year: this one + 26) or be for any time',
  /for\(let n=CUR;n<=CUR\+26;n\+\+\) opts\.push\(n\);/.test(P) && /<option value="">Any time \(no pay period\)<\/option>/.test(P));
t('...and shows at the top of that pay period’s sheet when it comes up, with Done',
  /if\(tab==='sheet'\) el\('view'\)\.insertAdjacentHTML\('afterbegin', myNotesDue\(\)\);/.test(P) && /const due=\(MYN\|\|\[\]\)\.filter\(n=>!n\.done && n\.n===per\);/.test(P) && /<b>Your note for this pay period:<\/b>/.test(P));
t('only the person: their own file (notes_<email>) in a locked payroll folder (their office’s, or the payroll managers’ private one); the sandbox keeps it on the device',
  /const mynFolder=\(\)=>manages\(\) \|\| R\(\)\.kind!=='om' \? '_h' : \(myOffices\(\)\[0\] \|\| R\(\)\.office\);/.test(P) && /const mynFile=\(\)=>'notes_'\+String\(myEmail\(\)/.test(P) &&
  /liveQueue\(mynFolder\(\), mynFile\(\), cur=>\(\{v:1, notes:fn\(mynClean\(cur\)\)\}\)\);/.test(P) && /localStorage\.setItem\('ph_pay_mynotes_'\+as/.test(P));
t('nothing is thrown away: Done strikes it through (Undo brings it back); the list says when it couldn’t be read',
  /data-act="nundo"/.test(P) && /if\(act==='ndone'\)\{ mynSave\(L=>L\.map\(n=>n\.id===v \? Object\.assign\(\{\}, n, \{done:new Date\(\)\.toISOString\(\)\}\) : n\)/.test(P) && /Your notes couldn’t be read just now/.test(P));
if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
ok.forEach(s=>console.log('  PASS  '+s));
console.log('\n'+ok.length+' passed, '+bad.length+' failed');
process.exit(bad.length?1:0);
