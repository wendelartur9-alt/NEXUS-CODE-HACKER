import { createCodeEditor } from './editor-engine.js';

const $=s=>document.querySelector(s);
const state={files:{
 'index.html':[
  '<!doctype html>','<html lang="pt-BR">','<head>','  <meta charset="UTF-8">','  <meta name="viewport" content="width=device-width, initial-scale=1">','  <title>Meu projeto</title>','</head>','<body>','  <h1>Olá, NEXUS!</h1>','  <p>Seu próximo projeto começa aqui.</p>','</body>','</html>'
 ].join('\n'),
 'style.css':[
  'body {','  font-family: Arial, sans-serif;','  padding: 40px;','  background: #f4f7f5;','  color: #18251d;','}','h1 { color: #397b25; }'
 ].join('\n'),
 'script.js':'console.log("NEXUS CODE HACKER pronto!");'
},active:'index.html',open:['index.html','style.css','script.js'],panel:'editor'};
const fallbackEditor=$('#codeEditor');
let activeEditor=fallbackEditor;
const editorEventListeners=Object.create(null);
const editor=new Proxy({},{
 get(_target,property){
  if(property==='addEventListener')return (type,listener)=>{
   (editorEventListeners[type]??=[]).push(listener);
   activeEditor.addEventListener(type,listener);
  };
  const value=activeEditor[property];
  return typeof value==='function'?value.bind(activeEditor):value;
 },
 set(_target,property,value){activeEditor[property]=value;return true;}
});

const highlightLayer=$('#highlightLayer');
function initMatrixRain(){
 const canvas=$('#matrixRain');if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const palette=['#20ffe0','#35e9ff','#13c9bd','#7affee','#8cfaff'];
 let width=0,height=0,streams=[],raf=0,last=0;
 const rand=(min,max)=>min+Math.random()*(max-min);
 function makeStream(x=rand(0,width)){
  const length=rand(65,210);
  return {x,y:rand(-height,height),length,speed:rand(.85,2.6),width:rand(.7,2.1),
   alpha:rand(.34,.78),color:palette[Math.floor(Math.random()*palette.length)],
   pulse:rand(0,Math.PI*2),branch:Math.random()>.55,branchAt:rand(.25,.8),branchDir:Math.random()>.5?1:-1,branchLength:rand(5,16),
   dots:Array.from({length:Math.floor(rand(2,6))},()=>rand(.12,.92))};
 }
 function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,1.5);
  width=window.innerWidth;height=window.innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  canvas.style.width=width+'px';canvas.style.height=height+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const spacing=window.innerWidth<700?30:42;
  const count=Math.min(88,Math.max(26,Math.ceil(width/spacing)*1.35));
  streams=Array.from({length:count},(_,i)=>makeStream((i+.5)*width/count+rand(-10,10)));
  streams.forEach(s=>s.y=rand(-height,height));
  draw(0);
 }
 function draw(now){
  ctx.clearRect(0,0,width,height);
  for(const s of streams){
   const head=s.y,tail=head-s.length;
   ctx.save();ctx.globalAlpha=s.alpha;ctx.lineCap='round';
   const gradient=ctx.createLinearGradient(s.x,tail,s.x,head);
   gradient.addColorStop(0,'rgba(32,255,224,0)');
   gradient.addColorStop(.58,s.color+'22');
   gradient.addColorStop(1,s.color+'bb');
   ctx.strokeStyle=gradient;ctx.lineWidth=s.width;ctx.shadowColor=s.color;ctx.shadowBlur=8;
   ctx.beginPath();ctx.moveTo(s.x,tail);ctx.lineTo(s.x,head);ctx.stroke();
   ctx.shadowBlur=15;ctx.fillStyle='#d9ffff';
   ctx.beginPath();ctx.arc(s.x,head,1.6,0,Math.PI*2);ctx.fill();
   ctx.shadowBlur=7;ctx.fillStyle=s.color;
   for(const p of s.dots){
    const y=tail+s.length*p;
    ctx.globalAlpha=s.alpha*(.24+.42*Math.sin(now*.002+s.pulse+p*8));
    ctx.beginPath();ctx.arc(s.x,y,1.2,0,Math.PI*2);ctx.fill();
   }
   if(s.branch){
    const by=tail+s.length*s.branchAt,dir=s.branchDir,branch=s.branchLength;
    ctx.globalAlpha=s.alpha*.55;ctx.lineWidth=.8;ctx.strokeStyle=s.color;
    ctx.beginPath();ctx.moveTo(s.x,by);ctx.lineTo(s.x+dir*branch,by);ctx.lineTo(s.x+dir*branch,by+12);ctx.stroke();
    ctx.beginPath();ctx.arc(s.x+dir*branch,by+12,1,0,Math.PI*2);ctx.fill();
   }
   ctx.restore();
  }
 }
 function tick(now){
  if(document.hidden){raf=0;return;}
  const delta=Math.min((now-last)/16.67,2.5);last=now;
  for(const s of streams){
   s.y+=s.speed*delta;
   if(s.y-s.length>height+20){
    s.y=-rand(30,height*.45);s.length=rand(65,210);s.speed=rand(.85,2.6);
    s.alpha=rand(.34,.78);s.color=palette[Math.floor(Math.random()*palette.length)];
    s.branch=Math.random()>.55;s.branchDir=Math.random()>.5?1:-1;s.branchLength=rand(5,16);s.branchAt=rand(.25,.8);s.dots=Array.from({length:Math.floor(rand(2,6))},()=>rand(.12,.92));
   }
  }
  draw(now);raf=requestAnimationFrame(tick);
 }
 function start(){if(!reduced&&!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick);}}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 resize();start();
 window.addEventListener('resize',resize,{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
}
initMatrixRain();
createCodeEditor(fallbackEditor,$('#codeEditorMount')).then(nextEditor=>{
 if(nextEditor===fallbackEditor)return;
 const textBeforeUpgrade=fallbackEditor.value;
 const selectionStart=fallbackEditor.selectionStart;
 const selectionEnd=fallbackEditor.selectionEnd;
 const scrollTop=fallbackEditor.scrollTop;
 activeEditor=nextEditor;
 nextEditor.value=textBeforeUpgrade;
 nextEditor.setLanguage?.(state.active);
 nextEditor.setSelectionRange(selectionStart,selectionEnd);
 nextEditor.scrollTop=scrollTop;
 Object.entries(editorEventListeners).forEach(([type,listeners])=>listeners.forEach(listener=>nextEditor.addEventListener(type,listener)));
 updateLines();
}).catch(error=>console.warn('O editor simples continuará ativo.',error));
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
 const commentPattern=kind==='py'?'#[^\\n]*':kind==='css'?'\\/\\*[\\s\\S]*?\\*\\/':'<!--[\\s\\S]*?-->|\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*';
 const tokenPattern=commentPattern+"|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`|<\\/?[\\w:-]+|@[a-zA-Z-]+|\\b(?:0x[\\da-fA-F]+|\\d+(?:\\.\\d+)?)\\b|[A-Za-z_$][\\w$-]*|===|!==|=>|==|!=|<=|>=|\\+\\+|--|\\+=|-=|\\*=|\\/=|&&|\\|\\||\\?\\?|\\*\\*|[+\\-*\\/%=<>!&|^~?:]+";
 const token=new RegExp(tokenPattern,'g');
 let output='',last=0,match;
 while((match=token.exec(source))!==null){
  output+=escapeCode(source.slice(last,match.index));
  const value=match[0],before=source.slice(0,match.index),after=source.slice(match.index+value.length);
  let cls='';
  if(value.startsWith('<!--')||value.startsWith('/*')||((kind!=='py'&&kind!=='css')&&value.startsWith('//'))||(kind==='py'&&value.startsWith('#')))cls='tok-comment';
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
function snapshot(){return {version:2,files:{...state.files},active:state.active,open:[...state.open],panel:state.panel,updatedAt:Date.now()};}
function openDatabase(){return new Promise((resolve,reject)=>{if(!('indexedDB' in window)){reject(new Error('IndexedDB indisponível'));return;}const request=indexedDB.open('nexus-code-hacker',1);request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects');};request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db);};request.onerror=()=>reject(request.error);request.onblocked=()=>reject(new Error('O banco local está ocupado em outra aba.'));});}
async function readBackup(){const db=await openDatabase();return new Promise((resolve,reject)=>{const request=db.transaction('projects','readonly').objectStore('projects').get('current');request.onsuccess=()=>{db.close();resolve(request.result||null);};request.onerror=()=>{db.close();reject(request.error);};});}
async function writeBackup(data){const db=await openDatabase();return new Promise((resolve,reject)=>{const tx=db.transaction('projects','readwrite');tx.objectStore('projects').put(data,'current');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error||new Error('Backup local cancelado.'));};});}
function applySnapshot(saved){if(!saved||typeof saved!=='object'||!saved.files||typeof saved.files!=='object')return;state.files={...state.files,...saved.files};const names=Object.keys(state.files);if(typeof saved.active==='string'&&names.includes(saved.active))state.active=saved.active;if(Array.isArray(saved.open))state.open=[...new Set(saved.open.filter(name=>names.includes(name)))];else state.open=[];['index.html','style.css','script.js','app.ts','main.py','data.json','README.md'].forEach(name=>{if(names.includes(name)&&!state.open.includes(name))state.open.push(name);});if(!state.open.length)state.open=[state.active];if(!state.open.includes(state.active))state.open.unshift(state.active);if(['editor','preview','terminal'].includes(saved.panel))state.panel=saved.panel;}
let backupQueue=Promise.resolve(),backupTimer=0,pendingBackup=null;
function persist(){
 const data=snapshot();
 let localSaved=false;
 try{
  localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  localSaved=true;
  $('#saveStatus').textContent='Salvo neste dispositivo';
 }catch(error){$('#saveStatus').textContent='Armazenamento local indisponível';}
 pendingBackup=data;
 clearTimeout(backupTimer);
 backupTimer=setTimeout(()=>{
  const latest=pendingBackup;pendingBackup=null;
  backupQueue=backupQueue.catch(()=>{}).then(()=>writeBackup(latest));
  backupQueue.then(()=>{$('#saveStatus').textContent='Salvo com backup';}).catch(()=>{
   $('#saveStatus').textContent=localSaved?'Salvo localmente':'Falha ao salvar';
  });
 },350);
}
async function restoreProject(){let local=null;try{local=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}catch(e){}if(!local){try{const legacy=JSON.parse(localStorage.getItem('nexus-project-v1')||'null');if(legacy)local={files:legacy};}catch(e){}}let backup=null;try{backup=await readBackup();}catch(e){}const saved=(backup&&(!local||Number(backup.updatedAt||0)>Number(local.updatedAt||0)))?backup:local;applySnapshot(saved);}
function ext(name){return (name.split('.').pop()||'').toLowerCase()}
function language(name){return ({html:'HTML',htm:'HTML',css:'CSS',js:'JAVASCRIPT',jsx:'JAVASCRIPT',mjs:'JAVASCRIPT',ts:'TYPESCRIPT',tsx:'TYPESCRIPT',py:'PYTHON',json:'JSON',md:'MARKDOWN',markdown:'MARKDOWN'})[ext(name)]||'TEXTO'}
function icon(name){return ({html:'◇',htm:'◇',css:'▧',js:'◈',jsx:'◈',mjs:'◈',ts:'◈',tsx:'◈',py:'◆',json:'{}',md:'▤',markdown:'▤'})[ext(name)]||'•'}
function renderFiles(){const list=$('#fileList');list.innerHTML='';Object.keys(state.files).sort().forEach(name=>{const b=document.createElement('button');b.className='file-item'+(name===state.active?' active':'');b.innerHTML='<span class="file-icon">'+icon(name)+'</span><span></span>';b.querySelector('span:last-child').textContent=name;b.onclick=()=>openFile(name);list.append(b);});}
function closeTab(name){
 if(state.open.length<=1)return;
 const index=state.open.indexOf(name);
 state.open=state.open.filter(item=>item!==name);
 if(state.active===name)state.active=state.open[Math.min(index,state.open.length-1)];
 loadEditor();persist();
}
function renderTabs(){
 const bar=$('#tabbar');bar.innerHTML='';
 state.open.forEach(name=>{
  const tab=document.createElement('div');tab.className='tab'+(name===state.active?' active':'');tab.setAttribute('role','tab');tab.tabIndex=0;tab.setAttribute('aria-selected',name===state.active?'true':'false');
  const fileIcon=document.createElement('span');fileIcon.className='tab-icon';fileIcon.textContent=icon(name);
  const label=document.createElement('span');label.className='tab-name';label.textContent=name;
  const close=document.createElement('button');close.type='button';close.className='tab-x';close.textContent='×';close.setAttribute('aria-label','Fechar '+name);close.disabled=state.open.length<=1;close.addEventListener('click',event=>{event.stopPropagation();closeTab(name);});
  tab.append(fileIcon,label,close);tab.addEventListener('click',()=>openFile(name));tab.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openFile(name);}});bar.append(tab);
 }); 
}
function updateLines(){const n=editor.value.split('\n').length;$('#lineNumbers').textContent=Array.from({length:n},(_,i)=>i+1).join('\n');if(!editor.isCodeMirror)updateHighlight();}
function loadEditor(){
 editor.setLanguage?.(state.active);
 editor.value=state.files[state.active]??'';
 $('#currentPath').textContent=state.active;
 $('#languageLabel').textContent=language(state.active);
 $('#fileInfo').textContent=language(state.active)+' · UTF-8';
 document.querySelectorAll('[data-language]').forEach(button=>button.classList.toggle('active',button.dataset.language===ext(state.active)));
 updateLines();renderFiles();renderTabs();
}
function openFile(name){if(!Object.prototype.hasOwnProperty.call(state.files,name))return;if(!state.open.includes(name))state.open.push(name);state.active=name;loadEditor();persist();}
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
 if(closes&&opens){const caret=editor.selectionEnd-('\n'+indent).length;editor.setSelectionRange(caret,caret);}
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
 const kind=ext(state.active);
 const linePrefix=kind==='py'?'# ':['js','jsx','mjs','ts','tsx'].includes(kind)?'// ':null;
 const blockPair=kind==='css'?['/* ',' */']:['html','md'].includes(kind)?['<!-- ',' -->']:null;
 if(!linePrefix&&!blockPair)return;
 const start=editor.selectionStart,end=editor.selectionEnd,value=editor.value;
 const first=value.lastIndexOf('\n',start-1)+1;
 const lastBreak=value.indexOf('\n',end);
 const last=lastBreak===-1?value.length:lastBreak;
 const lines=value.slice(first,last).split('\n');
 const nonEmpty=lines.filter(line=>line.trim());
 if(!nonEmpty.length)return;
 let updated;
 if(linePrefix){
  const marker=linePrefix.trim();
  const remove=nonEmpty.every(line=>line.trimStart().startsWith(marker));
  updated=lines.map(line=>remove?line.replace(new RegExp('^(\\s*)'+(marker==='#'?'#':'//')+' ?'),'$1'):line.trim()?line.replace(/^(\s*)/,'$1'+linePrefix):line).join('\n');
 }else{
  const [open,close]=blockPair;
  const openMark=open.trimEnd(),closeMark=close.trimStart();
  const remove=nonEmpty.every(line=>line.trimStart().startsWith(openMark)&&line.trimEnd().endsWith(closeMark));
  updated=lines.map(line=>{
   if(!line.trim())return line;
   const indent=(line.match(/^\s*/)||[''])[0],body=line.slice(indent.length);
   return remove?indent+body.slice(open.length,body.length-close.length):indent+open+body+close;
  }).join('\n');
 }
 editor.setRangeText(updated,first,last,'select');
 editor.dispatchEvent(new Event('input'));
}

const completionSets={
 js:['console','document','window','Array','Object','Math','JSON','Promise','fetch','setTimeout','addEventListener','querySelector','getElementById','map','filter','reduce','forEach','length','innerHTML','textContent','function','const','let','return','if','else','for','while','class','async','await','try','catch'],
 ts:['console','document','window','Array','Object','Math','JSON','Promise','fetch','string','number','boolean','interface','type','enum','public','private','readonly','function','const','let','return','if','else','class','async','await'],
 py:['print','input','len','range','str','int','float','list','dict','set','tuple','sum','min','max','sorted','enumerate','zip','open','self','def','class','return','if','elif','else','for','while','import','from','try','except','True','False','None'],
 html:['html','head','body','title','meta','link','script','style','header','main','section','nav','div','span','h1','h2','p','a','img','button','form','input','label','ul','li'],
 css:['display','position','relative','absolute','flex','grid','gap','margin','padding','width','height','color','background','border','border-radius','font-size','font-family','align-items','justify-content','transform','transition','hover','media'],
 json:['true','false','null','name','value','items','id','type','data','enabled'],
 md:['title','heading','link','image','code','bold','italic','list','quote','table']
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
 const match=left.match(/[A-Za-z_$][\w$-]*$/);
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
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();showPanel('preview');if(ext(state.active)==='py')runPython();}
  if(e.key==='Escape'&&!$('#findPanel').hidden){$('#findPanel').hidden=true;editor.focus();}
  const pairs={'(':')','[':']','{':'}',"'":"'","\"":'"','`':'`'};
  if(pairs[e.key]&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&editor.selectionStart===editor.selectionEnd){e.preventDefault();const close=pairs[e.key];insertAtCursor(e.key+close);editor.selectionStart=editor.selectionEnd-1;}
});
editor.addEventListener('keyup',()=>{const before=editor.value.slice(0,editor.selectionStart).split('\n');$('#cursorInfo').textContent='Ln '+before.length+', Col '+(before.at(-1).length+1);});
function showPanel(panel){state.panel=panel;$('#editorPanel').hidden=panel!=='editor';$('#previewPanel').hidden=panel!=='preview';$('#terminalPanel').hidden=panel!=='terminal';document.querySelectorAll('.tool-link').forEach(b=>b.classList.toggle('active',b.dataset.panel===panel));if(panel==='preview')runPreview();persist();}
const workspace=$('.workspace'),expandEditorBtn=$('#editorExpandBtn');
expandEditorBtn?.addEventListener('click',()=>{
 const expanded=workspace.classList.toggle('editor-expanded');
 expandEditorBtn.textContent=expanded?'⤢ Restaurar':'⛶ Expandir';
 expandEditorBtn.setAttribute('aria-pressed',String(expanded));
 expandEditorBtn.title=expanded?'Restaurar layout':'Expandir área do editor';
});
document.querySelectorAll('.tool-link').forEach(b=>b.onclick=()=>showPanel(b.dataset.panel));
let pyodidePromise=null;
let diagnostics=[];
function suggestFix(message,type){
 const text=String(message||'').toLowerCase();
 if(type==='SyntaxError'||text.includes('syntaxerror'))return 'Revise parênteses, aspas, chaves, dois-pontos e vírgulas. Confira também a linha anterior.';
 if(type==='ReferenceError'||text.includes('is not defined')||text.includes('not defined'))return 'O nome usado não foi declarado ou está escrito diferente. Confira a grafia e declare a variável ou função antes de utilizá-la.';
 if(type==='TypeError'||text.includes('not a function')||text.includes('cannot read'))return 'Confira se o valor existe e se é do tipo esperado antes de acessar uma propriedade ou chamar uma função.';
 if(text.includes('indentationerror')||text.includes('unexpected indent')||text.includes('expected an indented block'))return 'No Python, alinhe os blocos. Depois de if, for, while ou def, indente o conteúdo de maneira consistente.';
 if(text.includes('modulenotfounderror')||text.includes('no module named'))return 'O módulo não está disponível neste ambiente. Confira o nome importado e se a biblioteca funciona no Pyodide.';
 if(text.includes('nameerror'))return 'Confira se a variável ou função foi escrita corretamente e se foi criada antes de ser utilizada.';
 if(text.includes('zerodivisionerror'))return 'Verifique o divisor antes da operação e trate o caso em que ele seja igual a zero.';
 if(text.includes('indexerror')||text.includes('list index out of range'))return 'Confira o tamanho da lista antes de acessar essa posição. Os índices começam em zero.';
 if(text.includes('keyerror'))return 'Confira se a chave existe no dicionário antes de acessá-la.';
 if(text.includes('failed to fetch')||text.includes('networkerror')||text.includes('loading chunk'))return 'Verifique sua conexão com a internet e tente novamente. Uma biblioteca externa pode não ter carregado.';
 return 'Confira a linha indicada e as linhas próximas. Revise nomes, símbolos, parênteses e os valores usados nessa parte do código.';
}
function renderDiagnostics(){
 const list=$('#diagnosticList'),summary=$('#diagnosticSummary');
 if(!list||!summary)return;
 list.innerHTML='';
 summary.textContent=diagnostics.length?diagnostics.length+' problema(s) encontrado(s)':'Nenhum erro detectado nesta execução.';
 $('#diagnosticsPanel').classList.toggle('has-errors',diagnostics.length>0);
 if(!diagnostics.length){
  const empty=document.createElement('p');empty.className='diagnostic-empty';empty.textContent='Execute seu projeto para analisar possíveis erros.';list.append(empty);return;
 }
 diagnostics.forEach(item=>{
  const card=document.createElement('article');card.className='diagnostic-item';
  const heading=document.createElement('div');heading.className='diagnostic-heading';
  const kind=document.createElement('strong');kind.textContent=item.type||'Erro';
  const location=document.createElement('span');location.textContent=(item.file||'Arquivo desconhecido')+(item.line?' · linha '+item.line:'');
  heading.append(kind,location);
  const message=document.createElement('p');message.className='diagnostic-message';message.textContent=item.message;
  const solution=document.createElement('p');solution.className='diagnostic-solution';solution.textContent='COMO CORRIGIR: '+item.solution;
  card.append(heading,message,solution);
  if(item.file&&item.line&&state.files[item.file]){
   const go=document.createElement('button');go.type='button';go.className='diagnostic-go';go.textContent='Ir para a linha →';
   go.addEventListener('click',()=>jumpToDiagnostic(item));card.append(go);
  }
  list.append(card);
 });
}
function clearDiagnostics(message='Análise concluída.'){
 diagnostics=[];renderDiagnostics();
 const summary=$('#diagnosticSummary');if(summary)summary.textContent=message;
}
function addDiagnostic(item){
 diagnostics.push({...item,solution:item.solution||suggestFix(item.message,item.type)});
 renderDiagnostics();
}
function jumpToDiagnostic(item){
 if(!item.file||!item.line||!state.files[item.file])return;
 openFile(item.file);showPanel('editor');
 const lines=editor.value.split('\n');
 const line=Math.max(1,Math.min(Number(item.line)||1,lines.length));
 const position=lines.slice(0,line-1).reduce((total,value)=>total+value.length+1,0);
 editor.setSelectionRange(position,position+lines[line-1].length);editor.focus();
}
function parsePythonDiagnostic(error,file){
 const message=String(error?.message||error||'Erro desconhecido');
 const matches=[...message.matchAll(/line (\d+)/gi)];
 const line=matches.length?Number(matches[matches.length-1][1]):null;
 const type=error?.name||((message.match(/([A-Za-z]+Error):/)||[])[1])||'Erro de execução';
 addDiagnostic({type,file,line,message:message.split('\n').slice(-5).join('\n')});
}
$('#previewFrame').addEventListener('load',()=>{if(!diagnostics.length&&!$('#previewFrame').hidden)$('#diagnosticSummary').textContent='Pré-visualização carregada. Nenhum erro reportado até agora.';});
window.addEventListener('message',event=>{
 const data=event.data;
 if(event.source!==$('#previewFrame').contentWindow||!data||data.source!=='nexus-preview-error')return;
 addDiagnostic({type:data.type||'Erro JavaScript',file:data.file||'script.js',line:data.line||null,message:data.message||'Erro não identificado na pré-visualização.'});
});
async function runPython(){
 const output=$('#pythonOutput'),button=$('#runPythonBtn'),file=state.active,code=state.files[file]||'';
 if(button.disabled)return;
 clearDiagnostics('Executando Python…');
 output.textContent='Preparando o ambiente Python…';
 button.disabled=true;
 button.textContent='Carregando…';
 const captured=[];
 try{
  if(!pyodidePromise){
   pyodidePromise=import('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs')
    .then(module=>{
     if(typeof module.loadPyodide!=='function')throw new Error('A biblioteca Pyodide carregou sem disponibilizar loadPyodide.');
     return module.loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
    })
    .catch(error=>{pyodidePromise=null;throw error;});
  }
  const runtime=await pyodidePromise;
  if(typeof runtime.runPythonAsync!=='function'||typeof runtime.setStdout!=='function'||typeof runtime.setStderr!=='function')
   throw new Error('O ambiente Python foi carregado, mas não oferece os recursos de execução esperados. Atualize a página e tente novamente.');
  const capture=text=>{captured.push(String(text));};
  runtime.setStdout({batched:capture});
  runtime.setStderr({batched:capture});
  output.textContent='Executando '+file+'…';
  await runtime.runPythonAsync(code);
  const result=captured.join('\n');
  output.textContent=result.trimEnd()||'Programa finalizado sem imprimir resultados.';
  clearDiagnostics('Execução concluída sem erros detectados.');
 }catch(error){
  const partial=captured.join('\n');
  output.textContent=(partial?partial+'\n':'')+'Erro ao executar Python:\n'+(error?.message||String(error));
  parsePythonDiagnostic(error,file);
 }finally{
  button.disabled=false;
  button.textContent='▶ Executar Python';
 }
}
function runPreview(){
 const kind=ext(state.active),isPython=kind==='py',isHtml=['html','htm'].includes(kind),isCss=kind==='css',isJs=kind==='js';
 const canPreview=isPython||isHtml||isCss||isJs;
 $('#pythonRunner').hidden=!isPython;$('#previewFrame').hidden=isPython||!canPreview;
 $('#previewFrame').title=isPython?'Executor Python':'Pré-visualização do projeto';
 if(isPython){$('#pythonFileLabel').textContent=state.active;clearDiagnostics('Arquivo Python selecionado. Clique em Executar Python para analisar o código.');return;}
 if(!canPreview){
  clearDiagnostics('Esta linguagem pode ser editada, mas não executada nesta versão.');
  addDiagnostic({type:'Execução não disponível',file:state.active,message:'O NEXUS executa Python e projetos HTML, CSS e JavaScript. Este arquivo pode ser editado, mas não executado diretamente.',solution:'Abra um arquivo HTML, CSS ou JavaScript para testar a pré-visualização. Para Python, selecione main.py. TypeScript, JSON e Markdown permanecem disponíveis para edição.'});
  return;
 }
 clearDiagnostics('Analisando a pré-visualização…');
 const htmlFile=isHtml?state.active:'index.html';
 const cssFile=isCss?state.active:'style.css';
 const jsFile=isJs?state.active:'script.js';
 let html=state.files[htmlFile]||'<h2>Crie um index.html para visualizar.</h2>';
 const css=state.files[cssFile]||'',js=state.files[jsFile]||'';
 if(!/<html[\s>]/i.test(html))html='<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>'+html+'</body></html>';
 const safeCss=css.replace(/<\/style/gi,'<\\/style');
 const safeJs=js.replace(/<\/script/gi,'<\\/script');
 const bridgeScript='<script>window.addEventListener("error",function(e){parent.postMessage({source:"nexus-preview-error",type:"JavaScript",file:__NEXUS_FILE__,line:e.lineno?Math.max(1,e.lineno-__NEXUS_SCRIPT_OFFSET__):null,message:e.message||"Erro JavaScript"},"*")});window.addEventListener("unhandledrejection",function(e){parent.postMessage({source:"nexus-preview-error",type:"Promise rejeitada",file:__NEXUS_FILE__,line:null,message:String(e.reason&&e.reason.message||e.reason||"Promise rejeitada")},"*")});</script>';
 const diagnosticBridge=bridgeScript.replace('__NEXUS_FILE__',JSON.stringify(jsFile));
 const styleTag='<style>'+safeCss+'</style>',scriptTag='<script>'+safeJs+'</script>';
 if(/<\/head>/i.test(html))html=html.replace(/<\/head>/i,diagnosticBridge+styleTag+'</head>');
 else html=html.replace(/<html([^>]*)>/i,'<html$1><head>'+diagnosticBridge+styleTag+'</head>');
 if(/<\/body>/i.test(html))html=html.replace(/<\/body>/i,scriptTag+'</body>');
 else if(/<\/html>/i.test(html))html=html.replace(/<\/html>/i,scriptTag+'</html>');
 else html+=scriptTag;
 const scriptLineOffset=(html.slice(0,html.lastIndexOf(scriptTag)).match(/\n/g)||[]).length;
 html=html.replace('__NEXUS_SCRIPT_OFFSET__',String(scriptLineOffset));
 $('#previewFrame').srcdoc=html;
}
$('#runBtn').onclick=()=>{showPanel('preview');if(ext(state.active)==='py')runPython();};
$('#refreshPreview').onclick=()=>{if(ext(state.active)==='py')runPython();else runPreview();};
$('#runPythonBtn').onclick=runPython;
$('#newFileBtn').onclick=()=>{$('#newFileName').value='';$('#newFileDialog').showModal();$('#newFileName').focus();};
$('#closeNewFileDialog').onclick=()=>$('#newFileDialog').close();
$('#cancelNewFileBtn').onclick=()=>$('#newFileDialog').close();
$('#newFileForm').onsubmit=e=>{e.preventDefault();const name=$('#newFileName').value.trim();if(!/^[A-Za-z0-9_.-]+$/.test(name)||name==='.'||name==='..'){alert('Use um nome simples, sem espaços ou pastas.');return;}if(state.files[name]){alert('Já existe um arquivo com esse nome.');return;}state.files[name]='';state.open.push(name);state.active=name;$('#newFileDialog').close();loadEditor();persist();};
$('#formatBtn').onclick=()=>{
 if(ext(state.active)!=='json'){alert('A formatação automática segura está disponível atualmente para arquivos JSON. Nos outros arquivos, o NEXUS preserva seu código sem aplicar alterações arriscadas.');return;}
 try{editor.value=JSON.stringify(JSON.parse(editor.value),null,2);state.files[state.active]=editor.value;updateLines();persist();}
 catch(error){alert('JSON inválido: corrija a sintaxe antes de formatar.');}
};
$('#downloadBtn').onclick=()=>{const blob=new Blob([editor.value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=state.active;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({name:'MEU-PROJETO',files:state.files},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nexus-projeto.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('#terminalForm').onsubmit=e=>{e.preventDefault();const input=$('#terminalInput'),cmd=input.value.trim(),out=$('#terminalOutput');const p=document.createElement('p');p.textContent='nexus ❯ '+cmd;out.append(p);const result=document.createElement('p');const parts=cmd.split(' ');if(cmd==='help')result.textContent='Comandos: help, ls, pwd, cat nome, clear, run';else if(cmd==='ls')result.textContent=Object.keys(state.files).join('   ');else if(cmd==='pwd')result.textContent='/workspace';else if(parts[0]==='cat')result.textContent=state.files[parts[1]]??'Arquivo não encontrado.';else if(cmd==='clear'){out.innerHTML='';input.value='';return;}else if(cmd==='run'){showPanel('preview');if(ext(state.active)==='py')runPython();result.textContent='Execução solicitada. Confira o painel de visualização.';}else result.textContent='Comando não reconhecido. Digite help.';out.append(result);input.value='';out.scrollTop=out.scrollHeight;};
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').hidden=false;});$('#installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').hidden=true;};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
function findMatches(){const term=$('#findInput').value;if(!term){$('#findCount').textContent='0 resultados';return [];}const text=editor.value.toLowerCase(),needle=term.toLowerCase(),matches=[];let from=0;while((from=text.indexOf(needle,from))!==-1){matches.push(from);from+=needle.length;}$('#findCount').textContent=matches.length+' resultado(s)';return matches;}
function selectMatch(direction,focusEditor=false,fromStart=false){const matches=findMatches();if(!matches.length){const cursor=editor.selectionEnd;editor.setSelectionRange(cursor,cursor);return;}let index;if(fromStart)index=0;else if(direction>0){index=matches.findIndex(pos=>pos>=editor.selectionEnd);if(index<0)index=0;}else{index=-1;for(let i=0;i<matches.length;i++){if(matches[i]<editor.selectionStart)index=i;}if(index<0)index=matches.length-1;}const pos=matches[index];editor.setSelectionRange(pos,pos+$('#findInput').value.length);if(focusEditor)editor.focus();}
$('#findBtn').onclick=()=>{$('#findPanel').hidden=false;$('#findInput').focus();$('#findInput').select();};
$('#findInput').addEventListener('input',()=>selectMatch(1,false,true));
$('#findNext').onclick=()=>selectMatch(1,true);
$('#findPrev').onclick=()=>selectMatch(-1,true);
$('#findClose').onclick=()=>{$('#findPanel').hidden=true;editor.focus();};
async function initializeProject(){await restoreProject();loadEditor();showPanel(state.panel||'editor');document.querySelectorAll('[data-language]').forEach(button=>button.classList.toggle('active',button.dataset.language===ext(state.active)));persist();}
window.addEventListener('beforeunload',()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(snapshot()));}catch(e){}});
initializeProject();