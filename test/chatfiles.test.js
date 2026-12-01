/* FILES IN CHAT (01/12/2026, Cory: "Chat won't let me add pdf or excel or anything into it").
       node test/chatfiles.test.js
   The picker only took photos and videos. A PDF, Excel, Word... now goes the way a video always has: into the sender's
   OneDrive ("Microsoft Teams Chat Files"), shared read-only with the people in the chat, sent as a file attachment. */
const fs=require('fs'), path=require('path');
const H=fs.readFileSync(path.join(__dirname,'..','v1','chat.html'),'utf8'), G=fs.readFileSync(path.join(__dirname,'..','v1','chatgraph.js'),'utf8');
const ok=[],bad=[]; const t=(n,v)=>{ (v?ok:bad).push(n); };
t('the picker takes documents: PDF, Excel, Word, PowerPoint, CSV, text', /<input type="file" id="file" accept="image\/\*,video\/\*,\.pdf,\.doc,\.docx,\.xls,\.xlsx,\.xlsm,\.csv,\.ppt,\.pptx,\.txt,\.rtf,\.zip" hidden>/.test(H));
t('anything not a photo or a video waits as a file (name and size shown), 250 MB at most',
  /if\(!isVid && !isPic\)\{/.test(H) && /stage\(\{doc:true, blob:f, name:f\.name\|\|'file', size:f\.size\|\|0\}\)/.test(H) && /That file is too big \(over 250 MB\)/.test(H) && /<b class="fname">/.test(H));
t('sending it: the same road as a video (upload, share read-only with the chat, send as an attachment)',
  /const kind=m\.doc \? 'file' : m\.blob \? 'video'/.test(H) && /else \{\n\s+const r=await CG\.sendVideo\(c, MEID, m\.blob, m\.name,/.test(H) && /toast\(\(kind==='video'\?'Video':kind==='file'\?'File':'Photo'\)\+' sent ✓'\)/.test(H));
t('what they see: a 📄 card with the name that opens it (already there for files sent from Teams)', /else h\+='<a class="file" href="'\+esc\(f\.url\)\+'" target="_blank" rel="noopener">📄 <span>'\+esc\(f\.name\)\+'<\/span><\/a>';/.test(H));
t('the chat list says 📎 and the file’s name', /m\.doc \|\| m\.localFile \? '📎 '\+\(m\.name \|\| m\.localFile\)/.test(H));
t('words say "file", not "video"', /That file is too big \(over '/.test(G) && /The file uploaded, but Microsoft did not say where it is\./.test(G) && /title="Send a photo, a video or a file \(PDF, Excel, Word…\)"/.test(H));
console.log(ok.map(s=>'  PASS  '+s).join('\n')); if(bad.length) console.log(bad.map(s=>'  FAIL  '+s).join('\n'));
console.log('\n'+ok.length+' passed, '+bad.length+' failed'); process.exit(bad.length?1:0);
