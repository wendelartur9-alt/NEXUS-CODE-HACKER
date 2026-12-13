const CDN='https://esm.sh/';
export async function createCodeEditor(fallback,mount){
  let modules;
  try{
    let timeoutId;
    const moduleLoad=Promise.all([
      import(CDN+'codemirror@6.0.1'),
      Promise.all([
        import(CDN+'@codemirror/lang-html@6.4.9'),
        import(CDN+'@codemirror/lang-css@6.3.1'),
        import(CDN+'@codemirror/lang-javascript@6.2.2'),
        import(CDN+'@codemirror/lang-python@6.1.6'),
        import(CDN+'@codemirror/lang-json@6.0.1'),
        import(CDN+'@codemirror/lang-markdown@6.3.2')
      ]),
      import(CDN+'@codemirror/language@6.10.8'),
      import(CDN+'@lezer/highlight@1.2.1')
    ]);
    const timeout=new Promise((_,reject)=>{
      timeoutId=setTimeout(()=>reject(new Error('O editor profissional demorou demais para carregar; usando o modo simples.')),10000);
    });
    const [core,langs,language,highlight]=await Promise.race([moduleLoad,timeout]);
    clearTimeout(timeoutId);
    modules={core,langs,language,highlight};
  }catch(error){
    console.warn('CodeMirror 6 não carregou; usando editor simples.',error);
    return fallback;
  }
  try{
  const {EditorView,basicSetup}=modules.core;
  const {Compartment,syntaxHighlighting,HighlightStyle}=modules.language;
  const {tags}=modules.highlight;
  const [html,css,js,python,json,markdown]=modules.langs;
  const languageSlot=new Compartment();
  const neon=HighlightStyle.define([
    {tag:[tags.keyword,tags.controlKeyword,tags.moduleKeyword],color:'#39B8FF'},
    {tag:[tags.variableName,tags.definition(tags.variableName),tags.function(tags.variableName),tags.propertyName],color:'#B6FF45'},
    {tag:[tags.string,tags.number],color:'#D5E3D9'},
    {tag:[tags.operator,tags.arithmeticOperator,tags.compareOperator,tags.logicOperator],color:'#B58AFF'}
  ]);
  const theme=EditorView.theme({
    '&':{height:'100%',backgroundColor:'transparent',color:'#D5E3D9'},
    '.cm-content':{caretColor:'#B6FF45'},
    '.cm-cursor,.cm-dropCursor':{borderLeftColor:'#B6FF45'},
    '&.cm-focused .cm-selectionBackground,.cm-selectionBackground':{backgroundColor:'#49672e88'},
    '.cm-gutters':{backgroundColor:'#090d0b',color:'#526158',border:'none'},
    '.cm-activeLineGutter':{color:'#B6FF45',backgroundColor:'#142018'},
    '.cm-activeLine':{backgroundColor:'#ffffff06'},
    '.cm-tooltip':{backgroundColor:'#0c1410',border:'1px solid #35513a'},
    '.cm-tooltip-autocomplete ul li[aria-selected]':{backgroundColor:'#1a2b1d',color:'#B6FF45'}
  },{dark:true});
  function languageFor(name){
    const ext=(name.split('.').pop()||'').toLowerCase();
    if(ext==='html'||ext==='htm')return html.html();
    if(ext==='css')return css.css();
    if(ext==='ts'||ext==='tsx')return js.javascript({typescript:true,jsx:ext==='tsx'});
    if(ext==='js'||ext==='jsx'||ext==='mjs')return js.javascript({jsx:ext==='jsx'});
    if(ext==='py')return python.python();
    if(ext==='json')return json.json();
    if(ext==='md'||ext==='markdown')return markdown.markdown();
    return [];
  }
  let adapter;
  const listeners={input:[],scroll:[],keydown:[],keyup:[]};
  const inputExtension=EditorView.updateListener.of(update=>{if(update.docChanged&&adapter)listeners.input.forEach(fn=>fn({target:adapter}));});
  const view=new EditorView({doc:fallback.value,parent:mount,extensions:[basicSetup,theme,syntaxHighlighting(neon),languageSlot.of(languageFor('index.html')),inputExtension]});
  fallback.hidden=true;mount.hidden=false;mount.parentElement?.classList.add('codemirror-active');
  adapter={
    isCodeMirror:true,
    get value(){return view.state.doc.toString();},
    set value(value){view.dispatch({changes:{from:0,to:view.state.doc.length,insert:String(value)},selection:{anchor:0}});},
    get selectionStart(){return view.state.selection.main.from;},
    set selectionStart(pos){this.setSelectionRange(pos,this.selectionEnd);},
    get selectionEnd(){return view.state.selection.main.to;},
    set selectionEnd(pos){this.setSelectionRange(this.selectionStart,pos);},
    get scrollTop(){return view.scrollDOM.scrollTop;},set scrollTop(v){view.scrollDOM.scrollTop=v;},
    get scrollLeft(){return view.scrollDOM.scrollLeft;},set scrollLeft(v){view.scrollDOM.scrollLeft=v;},
    focus(){view.focus();},
    setLanguage(name){view.dispatch({effects:languageSlot.reconfigure(languageFor(name))});},
    setSelectionRange(start,end){view.dispatch({selection:{anchor:start,head:end},scrollIntoView:true});},
    setRangeText(text,start=this.selectionStart,end=this.selectionEnd,mode='preserve'){
      const selection=mode==='select'?{anchor:start,head:start+text.length}:{anchor:start+text.length};
      view.dispatch({changes:{from:start,to:end,insert:String(text)},selection});
    },
    dispatchEvent(){return true;},
    addEventListener(type,callback){if(listeners[type])listeners[type].push(callback);}
  };
  view.dom.addEventListener('keydown',event=>listeners.keydown.forEach(fn=>fn(event)),true);
  view.dom.addEventListener('keyup',event=>listeners.keyup.forEach(fn=>fn(event)),true);
  view.scrollDOM.addEventListener('scroll',event=>listeners.scroll.forEach(fn=>fn(event)));
  return adapter;
  }catch(error){
    console.warn('Falha ao iniciar CodeMirror; usando editor simples.',error);
    mount.hidden=true;
    mount.parentElement?.classList.remove('codemirror-active');
    fallback.hidden=false;
    return fallback;
  }
}
