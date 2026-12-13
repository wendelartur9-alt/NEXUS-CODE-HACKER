const $=s=>document.querySelector(s);
const state={files:{'index.html':'<!doctype html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Meu projeto</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Olá, NEXUS!</h1>\n  <p>Seu próximo projeto começa aqui.</p>\n  <script src="script.js"><\\/script>\n</body>\n</html>','style.css':'body {\n  font-family: Arial, sans-serif;\n  padding: 40px;\n  background: #f4f7f5;\n  color: #18251d;\n}\nh1 { color: #397b25; }','script.js':'console.log("NEXUS CODE HACKER pronto!");'},active:'index.html',open:['index.html','style.css','script.js'],panel:'editor'};
const editor=$('#codeEditor');

const highlightLayer=$('#highlightLayer');
const keywordSets={
 js:new Set('const let var function return if else for while do switch case break continue class extends new this super import from export default async await try catch finally throw typeof instanceof in of void delete true false null undefined'.split(' ')),
 ts:new Set('const let var function return if else for while do switch case break continue class extends new this super import from export default async await try catch finally throw typeof instanceof in of void delete true false null undefined interface type enum public private protected readonly implements abstract as satisfies keyof'.split(' ')),
 py:new Set('def class return if elif else for while in is not and or as with import from pass break continue try except finally raise lambda yield async await True False None self global nonlocal assert del match case'.split(' ')),
 css:new Set('@media @import @font-face @keyframes from to important'.split(' ')),
 html:new Set('DOCTYPE html head body title meta link script style div span main section header footer nav button input form label h1 h2 h3 p a img ul ol li'.split(' '))
};
function escapeCode(value){return value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function highlightCode(source){
 const kind=ext(state.active),keywords=keywordSets[kind]||keywordSets.js;
 const token=/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\`(?:\\.|[^\`\\])*\`|<\/?[\w:-]+|@[a-zA-Z-]+|\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\b|[A-Za-z_$][\w$-]*|===|!==|=>|==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|&&|\|\||\?\?|\*\*|[+\-*\/%=<>!&|^~?:]+/g;
 let output='',last=0,match;
 while((match=token.exec(source))!==null){
  output+=escapeCode(source.slice(last,match.index));
  const value=match[0],before=source.slice(0,match.index),after=source.slice(match.index+value.length);
  let cls='';
  if(value.startsWith('<!--')||value.startsWith('/*')||value.startsWith('//')||value.startsWith('#'))cls='tok-comment';
  else if(/^["'\`]/.test(value))cls='tok-plain';
  else if(/^<\/?[\w:-]+$/.test(value))cls='tok-keyword';
  else if(/^@/.test(value)&&kind==='css')cls='tok-keyword';
  else if(/^(?:0x[\da-fA-F]+|\d)/.test(value))cls='tok-plain';
  else if(keywords.has(value))cls='tok-keyword';
  else if(/^(?:===|!==|=>|==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|&&|\|\||\?\?|\*\*|[+\-*\/%=<>!&|^~?:]+)$/.test(value))cls='tok-operator';
  else if(/^[A-Za-z_$]/.test(value)){
   const declaration=/(?:\b(?:const|let|var|function|class|interface|type|def|async\s+def)\s+|function\s*)$/.test(before);
   const call=/^\s*\(/.test(after);
   const assignment=/^\s*=(?!=)/.test(after);
   const cssProperty=kind==='css'&&/^\s*:/.test(after);
   const htmlAttribute=kind==='html'&&/<\/?[\w:-]+[^<>]*$/.test(before)&&/^\s*=/.test(after);
   if(declaration||call||assignment||cssProperty||htmlAttribute)cls='tok-variable';
  }
  output+=cls?'<span class="'+cls+'">'+escapeCode(value)+'</span>':escapeCode(value);
  last=token.lastIndex;
 }
 output+=escapeCode(source.slice(last));
 return output+(source.endsWith('\n')?' ':'\n');
}
function updateHighlight(){if(!highlightLayer)return;if(editor.isCodeMirror)return;highlightLayer.innerHTML=highlightCode(editor.value);highlightLayer.scrollTop=editor.scrollTop;highlightLayer.scrollLeft=editor.scrollLeft;}

const STORAGE_KEY='nexus-project-v2';
function snapshot(){return {version:2,files:state.files,active:state.active,open:state.open,panel:state.panel,updatedAt:Date.now()};}
function openDatabase(){return new Promise((resolve,reject)=>{if(!('indexedDB' in window)){reject(new Error('IndexedDB indisponível'));return;}const request=indexedDB.open('nexus-code-hacker',1);request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects');};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function readBackup(){const db=await openDatabase();return new Promise((resolve,reject)=>{const request=db.transaction('projects','readonly').objectStore('projects').get('current');request.onsuccess=()=>{db.close();resolve(request.result||null);};request.onerror=()=>{db.close();reject(request.error);};});}
async function writeBackup(data){const db=await openDatabase();return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readwrite');tx.objectStore('projects').put(data,'current');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};});}
function applySnapshot(saved){if(!saved||typeof saved!=='object'||!saved.files||typeof saved.files!=='object')return;state.files={...state.files,...saved.files};const names=Object.keys(state.files);if(typeof saved.active==='string'&&names.includes(saved.active))state.active=saved.active;if(Array.isArray(saved.open))state.open=[...new Set(saved.open.filter(name=>names.includes(name)))];else state.open=[];['index.html','style.css','script.js','app.ts','main.py','data.json','README.md'].forEach(name=>{if(names.includes(name)&&!state.open.includes(name))state.open.push(name);});if(!state.open.length)state.open=[state.active];if(!state.open.includes(state.active))state.open.unshift(state.active);if(['editor','preview','terminal'].includes(saved.panel))state.panel=saved.panel;}
function persist(){const data=snapshot();try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));localStorage.setItem('nexus-project-v1',JSON.stringify(state.files));$('#saveStatus').textContent='Salvo neste dispositivo';}catch(e){$('#saveStatus').textContent='Backup local indisponível';}writeBackup(data).then(()=>{$('#saveStatus').textContent='Salvo com backup';}).catch(()=>{$('#saveStatus').textContent='Salvo localmente';});}
async function restoreProject(){let local=null;try{local=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}catch(e){}if(!local){try{const legacy=JSON.parse(localStorage.getItem('nexus-project-v1')||'null');if(legacy)local={files:legacy};}catch(e){}}let backup=null;try{backup=await readBackup();}catch(e){}const saved=(backup&&(!local||Number(backup.updatedAt||0)>Number(local.updatedAt||0)))?backup:local;applySnapshot(saved);}
function ext(name){return (name.split('.').pop()||'').toLowerCase()}
function language(name){return ({html:'HTML',css:'CSS',js:'JAVASCRIPT',ts:'TYPESCRIPT',py:'PYTHON',json:'JSON',md:'MARKDOWN'})[ext(name)]||'TEXTO'}
function icon(name){return ({html:'◇',css:'▧',js:'◈',ts:'◈',py:'◆',json:'{}',md:'▤'})[ext(name)]||'•'}
function renderFiles(){const list=$('#fileList');list.innerHTML='';Object.keys(state.files).sort().forEach(name=>{const b=document.createElement('button');b.className='file-item'+(name===state.active?' active':'');b.innerHTML='<span class="file-icon">'+icon(name)+'</span><span></span>';b.querySelector('span:last-child').textContent=name;b.onclick=()=>openFile(name);list.append(b);});}
function renderTabs(){const bar=$('#tabbar');bar.innerHTML='';state.open.forEach(name=>{const b=document.createElement('div');b.className='tab'+(name===state.active?' active':'');b.innerHTML='<span>'+icon(name)+'</span><span></span><span class="tab-x">×</span>';b.children[1].textContent=name;b.onclick=e=>{if(e.target.classList.contains('tab-x')){state.open=state.open.filter(x=>x!==name);if(!state.open.length)state.open=[state.active];if(state.active===name)state.active=state.open[0];loadEditor();renderTabs();}else openFile(name)};bar.append(b);});}
function updateLines(){const n=editor.value.split('\n').length;$('#lineNumbers').textContent=Array.from({length:n},(_,i)=>i+1).join('\n');if(!editor.isCodeMirror)updateHighlight();}
function loadEditor(){editor.setLanguage?.(state.active);editor.value=state.files[state.active]??'';$('#currentPath').textContent=state.active;$('#languageLabel').textContent=language(state.active);$('#fileInfo').textContent=language(state.active)+' · UTF-8';updateLines();renderFiles();renderTabs();}
function openFile(name){if(!state.open.includes(name))state.open.push(name);state.active=name;loadEditor();}
function selectLanguage(type){const names={html:'index.html',css:'style.css',js:'script.js',ts:'app.ts',py:'main.py',json:'data.json',md:'README.md'};const name=names[type];if(!name)return;if(!Object.prototype.hasOwnProperty.call(state.files,name))state.files[name]='';if(!state.open.includes(name))state.open.push(name);state.active=name;loadEditor();persist();document.querySelectorAll('[data-language]').forEach(button=>button.classList.toggle('active',button.dataset.language===type));}
$('#languageSelect').addEventListener('change',e=>{if(e.target.value)selectLanguage(e.target.value);e.target.value='';});
document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>selectLanguage(button.dataset.language)));
editor.addEventListener('input',()=>{state.files[state.active]=editor.value;updateLines();persist();if(completionItems.length)closeCompletions();});
editor.addEventListener('scroll',()=>{$('#lineNumbers').scrollTop=editor.scrollTop;updateHighlight();});
function insertAtCursor(value){const start=editor.selectionStart,end=editor.selectionEnd;editor.setRangeText(value,start,end,'end');editor.dispatchEvent(new Event('input'));}
function indentSelection(){const start=editor.selectionStart,end=editor.selectionEnd;const before=editor.value.slice(0,start);const lineStart=before.lastIndexOf('\n')+1;const selected=editor.value.slice(lineStart,end);const lines=selected.split('\n').map(line=>'  '+line);const replacement=lines.join('\n');editor.setRangeText(replacement,lineStart,end,'select');editor.selectionStart=lineStart;editor.selectionEnd=lineStart+replacement.length;editor.dispatchEvent(new Event('input'));}

function smartEnter(){
 const start=editor.selectionStart,end=editor.selectionEnd,value=editor.value;
 const lineStart=value.lastIndexOf('\n',start-1)+1;
 const lineEnd=value.indexOf('\n',start)===-1?value.length:value.indexOf('\n',start);
 const line=value.slice(lineStart,lineEnd);
 const indent=(line.match(/^\s*/)||[''])[0];
 const before=value.slice(lineStart,start).trimEnd();
 const after=value.slice(end).trimStart();
 const opens=/[({\[]$/.test(before);
 const closes=/^[)}\]]/.test(after);
 const inner=indent+(opens?'  ':'');
 const insertion=closes&&opens?'\n'+inner+'\n'+indent:'\n'+inner;
 editor.setRangeText(insertion,start,end,'end');
 if(closes&&opens)editor.selectionStart=editor.selectionEnd-('\n'+indent).length;
 editor.dispatchEvent(new Event('input'));
}
function duplicateCurrentLine(){
 const value=editor.value,start=editor.selectionStart;
 const lineStart=value.lastIndexOf('\n',start-1)+1;
 const found=value.indexOf('\n',start);
 const lineEnd=found===-1?value.length:found;
 const line=value.slice(lineStart,lineEnd);
 const insertAt=lineEnd;
 const addition='\n'+line;
 editor.setRangeText(addition,insertAt,insertAt,'end');
 editor.setSelectionRange(lineStart+line.length+1,lineStart+line.length+1);
 editor.dispatchEvent(new Event('input'));
}
function toggleLineComment(){
 const kind=ext(state.active),prefix=kind==='py'?'# ':['js','ts','css'].includes(kind)?'// ':null;
 if(!prefix){return;}
 const start=editor.selectionStart,end=editor.selectionEnd,value=editor.value;
 const first=value.lastIndexOf('\n',start-1)+1;
 const lastBreak=value.indexOf('\n',end);
 const last=lastBreak===-1?value.length:lastBreak;
 const block=value.slice(first,last),lines=block.split('\n');
 const nonEmpty=lines.filter(line=>line.trim());
 const remove=nonEmpty.length>0&&nonEmpty.every(line=>line.trimStart().startsWith(prefix.trim()));
 const updated=lines.map(line=>remove?line.replace(new RegExp('^(\\s*)'+(prefix.trim()==='#'?'#':'//')+' ?'),'$1'):line.trim()?line.replace(/^(\s*)/,'$1'+prefix):line).join('\n');
 editor.setRangeText(updated,first,last,'select');
 editor.dispatchEvent(new Event('input'));
}

const completionSets={
 js:['console','document','window','Array','Object','Math','JSON','Promise','fetch','setTimeout','addEventListener','querySelector','getElementById','map','filter','reduce','forEach','length','innerHTML','textContent','function','const','let','return','if','else','for','while','class','async','await','try','catch'],
 ts:['console','document','window','Array','Object','Math','JSON','Promise','fetch','string','number','boolean','interface','type','enum','public','private','readonly','function','const','let','return','if','else','class','async','await'],
 py:['print','input','len','range','str','int','float','list','dict','set','tuple','sum','min','max','sorted','enumerate','zip','open','self','def','class','return','if','elif','else','for','while','import','from','try','except','True','False','None'],
 html:['html','head','body','title','meta','link','script','style','header','main','section','nav','div','span','h1','h2','p','a','img','button','form','input','label','ul','li'],
 css:['display','position','relative','absolute','flex','grid','gap','margin','padding','width','height','color','background','border','border-radius','font-size','font-family','align-items','justify-content','transform','transition','hover','media']
};
let completionItems=[],completionIndex=0,completionStart=0,completionEnd=0;
function closeCompletions(){const panel=$('#autocompletePanel');if(panel){panel.hidden=true;panel.innerHTML='';}completionItems=[];}
function acceptCompletion(value){
 const current=editor.value;
 editor.setRangeText(value,completionStart,completionEnd,'end');
 closeCompletions();
 editor.dispatchEvent(new Event('input'));
 editor.focus();
}
function showCompletions(){
 const panel=$('#autocompletePanel');
 const cursor=editor.selectionStart;
 const left=editor.value.slice(0,cursor);
 const match=left.match(/[A-Za-z_$][\\w$-]*$/);
 const prefix=match?match[0]:'';
 completionStart=cursor-prefix.length;completionEnd=cursor;
 const kind=ext(state.active);
 const pool=completionSets[kind]||completionSets.js;
 completionItems=[...new Set(pool)].filter(item=>item.toLowerCase().startsWith(prefix.toLowerCase())&&item!==prefix).slice(0,9);
 if(!completionItems.length){closeCompletions();return;}
 completionIndex=0;panel.innerHTML='';
 completionItems.forEach((item,index)=>{
  const button=document.createElement('button');
  button.type='button';button.className='completion-item'+(index===0?' selected':'');
  button.setAttribute('role','option');button.setAttribute('aria-selected',index===0?'true':'false');
  const name=document.createElement('span');name.textContent=item;
  const type=document.createElement('small');type.textContent=keywordSets[kind]?.has(item)?'palavra-chave':'sugestão';
  button.append(name,type);button.addEventListener('mousedown',event=>event.preventDefault());
  button.addEventListener('click',()=>acceptCompletion(item));panel.append(button);
 });
 panel.hidden=false;
}
function moveCompletion(direction){
 if(!completionItems.length)return;
 completionIndex=(completionIndex+direction+completionItems.length)%completionItems.length;
 document.querySelectorAll('.completion-item').forEach((item,index)=>{
  item.classList.toggle('selected',index===completionIndex);
  item.setAttribute('aria-selected',index===completionIndex?'true':'false');
 });
}

editor.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();duplicateCurrentLine();return;}
  if((e.ctrlKey||e.metaKey)&&e.key==='/'){e.preventDefault();toggleLineComment();return;}
  if(e.key==='Enter'&&!completionItems.length){e.preventDefault();smartEnter();return;}
  if((e.ctrlKey||e.metaKey)&&e.code==='Space'){e.preventDefault();showCompletions();return;}
  if(completionItems.length&&e.key==='ArrowDown'){e.preventDefault();moveCompletion(1);return;}
  if(completionItems.length&&e.key==='ArrowUp'){e.preventDefault();moveCompletion(-1);return;}
  if(completionItems.length&&(e.key==='Enter'||e.key==='Tab')){e.preventDefault();acceptCompletion(completionItems[completionIndex]);return;}
  if(completionItems.length&&e.key==='Escape'){e.preventDefault();closeCompletions();return;}
  if(e.key==='Tab'){e.preventDefault();if(editor.selectionStart!==editor.selectionEnd&&editor.value.slice(editor.selectionStart,editor.selectionEnd).includes('\n'))indentSelection();else insertAtCursor('  ');}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();persist();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();$('#findPanel').hidden=false;$('#findInput').focus();$('#findInput').select();}
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();showPanel('preview');}
  if(e.key==='Escape'&&!$('#findPanel').hidden){$('#findPanel').hidden=true;editor.focus();}
  const pairs={'(':')','[':']','{':'}',"'":"'","\"":'"','`':'`'};
  if(pairs[e.key]&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&editor.selectionStart===editor.selectionEnd){e.preventDefault();const close=pairs[e.key];insertAtCursor(e.key+close);editor.selectionStart=editor.selectionEnd-1;}
});
editor.addEventListener('keyup',()=>{const before=editor.value.slice(0,editor.selectionStart).split('\n');$('#cursorInfo').textContent='Ln '+before.length+', Col '+(before.at(-1).length+1);});
function showPanel(panel){state.panel=panel;$('#editorPanel').hidden=panel!=='editor';$('#previewPanel').hidden=panel!=='preview';$('#terminalPanel').hidden=panel!=='terminal';document.querySelectorAll('.tool-link').forEach(b=>b.classList.toggle('active',b.dataset.panel===panel));if(panel==='preview')runPreview();persist();}
document.querySelectorAll('.tool-link').forEach(b=>b.onclick=()=>showPanel(b.dataset.panel));
let pyodidePromise=null;
async function runPython(){
 const output=$('#pythonOutput'),button=$('#runPythonBtn'),code=state.files[state.active]||'';
 output.textContent='Iniciando ambiente Python no navegador...';button.disabled=true;
 try{
  if(!pyodidePromise){
   pyodidePromise=import('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs')
    .then(module=>module.loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'}))
    .catch(error=>{pyodidePromise=null;throw error;});
  }
  const runtime=await pyodidePromise;
  runtime.runPython('import sys, io\\n_nexus_output = io.StringIO()\\nsys.stdout = _nexus_output\\nsys.stderr = _nexus_output');
  await runtime.runPythonAsync(code);
  const result=runtime.runPython('_nexus_output.getvalue()');
  output.textContent=result||'Programa finalizado sem imprimir resultados.';
 }catch(error){
  output.textContent='Erro ao executar Python:\\n'+(error?.message||String(error));
 }finally{button.disabled=false;}
}
function runPreview(){
 const isPython=ext(state.active)==='py';
 $('#pythonRunner').hidden=!isPython;
 $('#previewFrame').hidden=isPython;
 $('#previewFrame').title=isPython?'Pré-visualização HTML':'Pré-visualização do projeto';
 if(isPython){$('#pythonFileLabel').textContent=state.active;return;}
 const html=state.files['index.html']||'<h2>Crie um index.html para visualizar.</h2>';
 const css=state.files['style.css']||'',js=state.files['script.js']||'';
 const doc=html.replace('</head>','<style>'+css.replace(/<\\/style/gi,'')+'</style></head>').replace('</body>','<script>'+js.replace(/<\\/script/gi,'')+'<\\/script></body>');
 $('#previewFrame').srcdoc=doc;
}
$('#runBtn').onclick=()=>{showPanel('preview');if(ext(state.active)==='py')runPython();};
$('#refreshPreview').onclick=()=>{if(ext(state.active)==='py')runPython();else runPreview();};
$('#runPythonBtn').onclick=runPython;
$('#newFileBtn').onclick=()=>{$('#newFileName').value='';$('#newFileDialog').showModal();$('#newFileName').focus();};
$('#newFileForm').onsubmit=e=>{e.preventDefault();const name=$('#newFileName').value.trim();if(!name||state.files[name])return;state.files[name]='';state.open.push(name);state.active=name;$('#newFileDialog').close();loadEditor();persist();};
$('#formatBtn').onclick=()=>{const type=ext(state.active);if(!['json','html','css','js','ts'].includes(type)){alert('A formatação está disponível para HTML, CSS, JavaScript, TypeScript e JSON.');return;}try{if(type==='json')editor.value=JSON.stringify(JSON.parse(editor.value),null,2);else editor.value=editor.value.replace(/>\s*</g,'>\n<').replace(/;\s*/g,';\n').replace(/\n{3,}/g,'\n\n');state.files[state.active]=editor.value;updateLines();persist();}catch(e){alert('Não foi possível formatar: verifique a sintaxe do arquivo.');}};
$('#downloadBtn').onclick=()=>{const blob=new Blob([editor.value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=state.active;a.click();URL.revokeObjectURL(url);};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({name:'MEU-PROJETO',files:state.files},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nexus-projeto.json';a.click();URL.revokeObjectURL(url);};
$('#terminalForm').onsubmit=e=>{e.preventDefault();const input=$('#terminalInput'),cmd=input.value.trim(),out=$('#terminalOutput');const p=document.createElement('p');p.textContent='nexus ❯ '+cmd;out.append(p);const result=document.createElement('p');const parts=cmd.split(' ');if(cmd==='help')result.textContent='Comandos: help, ls, pwd, cat nome, clear, run';else if(cmd==='ls')result.textContent=Object.keys(state.files).join('   ');else if(cmd==='pwd')result.textContent='/workspace';else if(parts[0]==='cat')result.textContent=state.files[parts[1]]??'Arquivo não encontrado.';else if(cmd==='clear'){out.innerHTML='';input.value='';return;}else if(cmd==='run'){runPreview();result.textContent='Pré-visualização atualizada. Abra a aba Pré-visualização.';}else result.textContent='Comando não reconhecido. Digite help.';out.append(result);input.value='';out.scrollTop=out.scrollHeight;};
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').hidden=false;});$('#installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').hidden=true;};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
function findMatches(){const term=$('#findInput').value;if(!term){$('#findCount').textContent='0 resultados';return [];}const text=editor.value.toLowerCase(),needle=term.toLowerCase(),matches=[];let from=0;while((from=text.indexOf(needle,from))!==-1){matches.push(from);from+=needle.length;}$('#findCount').textContent=matches.length+' resultado(s)';return matches;}
function selectMatch(direction,focusEditor=false,fromStart=false){const matches=findMatches();if(!matches.length)return;let index;if(fromStart)index=0;else if(direction>0){index=matches.findIndex(pos=>pos>=editor.selectionEnd);if(index<0)index=0;}else{index=-1;for(let i=0;i<matches.length;i++){if(matches[i]<editor.selectionStart)index=i;}if(index<0)index=matches.length-1;}const pos=matches[index];editor.setSelectionRange(pos,pos+$('#findInput').value.length);if(focusEditor)editor.focus();}
$('#findBtn').onclick=()=>{$('#findPanel').hidden=false;$('#findInput').focus();$('#findInput').select();};
$('#findInput').addEventListener('input',()=>selectMatch(1,false,true));
$('#findNext').onclick=()=>selectMatch(1,true);
$('#findPrev').onclick=()=>selectMatch(-1,true);
$('#findClose').onclick=()=>{$('#findPanel').hidden=true;editor.focus();};
async function initializeProject(){await restoreProject();loadEditor();showPanel(state.panel||'editor');document.querySelectorAll('[data-language]').forEach(button=>button.classList.toggle('active',button.dataset.language===ext(state.active)));persist();}
window.addEventListener('beforeunload',()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(snapshot()));}catch(e){}});
initializeProject();