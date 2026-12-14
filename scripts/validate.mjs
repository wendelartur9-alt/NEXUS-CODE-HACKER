import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(path, 'utf8');
const app = read('app.js');
const html = read('index.html');
const engine = read('editor-engine.js');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));

function check(name, fn) {
  fn();
  console.log('PASS - ' + name);
}

check('Sintaxe do app.js', () => {
  const source = app.replace(/^import\s+\{\s*createCodeEditor\s*\}\s+from\s+['"][^'"]+['"];\s*/m, '');
  new vm.Script(source, { filename: 'app.js' });
});

check('Sintaxe do editor-engine.js', () => {
  new vm.Script(engine.replace(/^export\s+async\s+function/m, 'async function'), { filename: 'editor-engine.js' });
});

check('Sintaxe do service worker', () => new vm.Script(sw, { filename: 'sw.js' }));

check('Manifest PWA válido e ícones existentes', () => {
  assert.equal(manifest.name, 'NEXUS CODE HACKER');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
  for (const icon of manifest.icons) assert.ok(existsSync(icon.src), 'Ícone ausente: ' + icon.src);
});

check('IDs HTML únicos', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'Há IDs repetidos no HTML');
});

check('Seletores de ID do app existem no HTML', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const used = [...app.matchAll(/\$\('#([A-Za-z][\w-]*)'\)/g)].map((match) => match[1]);
  const missing = [...new Set(used.filter((id) => !ids.has(id)))];
  assert.deepEqual(missing, [], 'IDs usados e ausentes no HTML: ' + missing.join(', '));
});

check('Controles principais possuem ligação no app', () => {
  const ids = ['installBtn', 'exportBtn', 'runBtn', 'newFileBtn', 'findBtn', 'formatBtn',
    'downloadBtn', 'editorExpandBtn', 'findPrev', 'findNext', 'findClose', 'refreshPreview', 'runPythonBtn',
    'closeNewFileDialog', 'cancelNewFileBtn', 'terminalForm', 'newFileForm'];
  for (const id of ids) {
    assert.ok(html.includes('id="' + id + '"'), 'Controle ausente no HTML: ' + id);
    assert.ok(app.includes(id), 'Controle sem referência no app.js: ' + id);
  }
});

check('Editor expandido e tipografia ampliada', () => {
  assert.ok(html.includes('id="editorExpandBtn"'), 'Botão de expansão ausente');
  assert.ok(app.includes("classList.toggle('editor-expanded')"), 'Alternância do modo expandido ausente');
  assert.ok(css.includes('.workspace.editor-expanded'), 'Estilos do modo expandido ausentes');
  assert.ok(css.includes('font:14px/1.85 var(--mono)'), 'Tipografia desktop ampliada ausente');
});

check('Executor Python usa captura de saída do Pyodide', () => {
  assert.ok(app.includes('module.loadPyodide'), 'Carregador Pyodide não validado');
  assert.ok(app.includes('runtime.runPythonAsync(code)'), 'Execução assíncrona Python ausente');
  assert.ok(app.includes('runtime.setStdout({batched:capture})'), 'Captura de stdout ausente');
  assert.ok(app.includes('runtime.setStderr({batched:capture})'), 'Captura de stderr ausente');
  assert.ok(app.includes('captured.join(' + "'\\n'" + ')'), 'Saída Python não separa linhas');
  assert.ok(app.includes('pyodidePromise=null'), 'Falha de carregamento não permite nova tentativa');
});

check('Fragmentos digitais usam fluxos de caracteres e respeitam movimento reduzido', () => {
  assert.ok(app.includes("const palette=['#20ffe0'"), 'Paleta ciano dos fragmentos ausente');
  assert.ok(app.includes('ctx.createLinearGradient'), 'Rastros luminosos ausentes');
  assert.ok(app.includes('ctx.shadowBlur=15'), 'Brilho dos fragmentos ausente');
  assert.ok(app.includes('alpha:rand(.34,.78)'), 'Intensidade visual dos fragmentos não foi reforçada');
  assert.ok(css.includes('#matrixRain{opacity:.72'), 'Visibilidade do canvas de fragmentos não foi reforçada');
  assert.ok(app.includes('requestAnimationFrame(tick)'), 'Animação contínua ausente');
  assert.ok(app.includes("prefers-reduced-motion: reduce"), 'Preferência de movimento reduzido não consultada');
  assert.ok(app.includes('document.hidden?stop():start()'), 'Pausa ao ocultar a página ausente');
});

check('Cache PWA atualizado para a versão 1.1.0', () => {
  assert.ok(sw.includes("nexus-shell-v8"), 'Versão do cache PWA não foi atualizada');
});

check('Linguagens da barra rápida estão presentes', () => {
  for (const lang of ['html', 'css', 'js', 'ts', 'py', 'json', 'md']) {
    assert.ok(html.includes('data-language="' + lang + '"'), 'Linguagem ausente: ' + lang);
    assert.ok(app.includes(" " + lang + ":[" ) || app.includes(lang + ":new Set") || app.includes(" " + lang + ":new Set"),
      'Configuração de linguagem ausente: ' + lang);
  }
});

check('Arquivos locais do service worker existem', () => {
  const assets = ['./index.html', './styles.css', './app.js', './editor-engine.js', './manifest.webmanifest', './assets/icon.svg'];
  for (const asset of assets) {
    assert.ok(sw.includes("'" + asset + "'"), 'Recurso não listado no cache: ' + asset);
    assert.ok(existsSync(asset.replace(/^\.\//, '')), 'Recurso local ausente: ' + asset);
  }
});

check('CSS tem chaves balanceadas', () => {
  let depth = 0;
  let quote = '';
  let comment = false;
  let escaped = false;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i], next = css[i + 1];
    if (comment) {
      if (ch === '*' && next === '/') { comment = false; i++; }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '/' && next === '*') { comment = true; i++; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    assert.ok(depth >= 0, 'Chave de fechamento sem abertura');
  }
  assert.equal(depth, 0, 'Chaves CSS não balanceadas');
  assert.equal(comment, false, 'Comentário CSS não fechado');
});

const highlightSource = app.slice(app.indexOf('const keywordSets='), app.indexOf('function updateHighlight'));
const highlightContext = { state: { active: 'main.py' }, ext: (name) => name.split('.').pop() };
vm.createContext(highlightContext);
vm.runInContext(highlightSource + '\nglobalThis.__highlight = highlightCode;', highlightContext);

check('Realce Python diferencia divisão inteira e comentários', () => {
  highlightContext.state.active = 'main.py';
  const result = highlightContext.__highlight('resultado = 10 // 3\n# comentário');
  assert.ok(result.includes('tok-operator'));
  assert.ok(result.includes('tok-comment'));
});

check('Realce CSS não colore hexadecimal como comentário', () => {
  highlightContext.state.active = 'style.css';
  const result = highlightContext.__highlight('color: #ffffff; /* comentário */');
  assert.ok(!result.includes('tok-comment">#ffffff'));
  assert.ok(result.includes('tok-comment'));
});

check('Realce JavaScript reconhece comentários de linha', () => {
  highlightContext.state.active = 'script.js';
  assert.ok(highlightContext.__highlight('const x = 1; // comentário').includes('tok-comment'));
});

const toggleSource = app.slice(app.indexOf('function toggleLineComment'), app.indexOf('const completionSets'));
function testToggle(kind, source, expected) {
  const editor = {
    value: source, selectionStart: 0, selectionEnd: 0,
    setRangeText(text, start, end) {
      this.value = this.value.slice(0, start) + text + this.value.slice(end);
      this.selectionStart = start;
      this.selectionEnd = start + text.length;
    },
    dispatchEvent() {}
  };
  const context = { state: { active: 'sample.' + kind }, editor,
    ext: (name) => name.split('.').pop(), Event: class {} };
  vm.createContext(context);
  vm.runInContext(toggleSource + '\nglobalThis.__toggle = toggleLineComment;', context);
  context.__toggle();
  assert.equal(editor.value, expected);
  context.__toggle();
  assert.equal(editor.value, source, 'O segundo acionamento não desfez o comentário');
}

check('Atalho de comentário CSS', () => testToggle('css', 'color: red;', '/* color: red; */'));
check('Atalho de comentário HTML', () => testToggle('html', '<h1>Oi</h1>', '<!-- <h1>Oi</h1> -->'));
check('Atalho de comentário JavaScript', () => testToggle('js', 'const x = 1;', '// const x = 1;'));
check('Atalho de comentário Python', () => testToggle('py', 'valor = 2', '# valor = 2'));


function fakeEditor(value, start, end) {
  return {
    value, selectionStart: start, selectionEnd: end,
    setRangeText(text, from, to, mode) {
      this.value = this.value.slice(0, from) + text + this.value.slice(to);
      if (mode === 'select') {
        this.selectionStart = from;
        this.selectionEnd = from + text.length;
      } else {
        this.selectionStart = this.selectionEnd = from + text.length;
      }
    },
    setSelectionRange(from, to) { this.selectionStart = from; this.selectionEnd = to; },
    dispatchEvent() {}
  };
}

check('Enter inteligente posiciona o cursor dentro das chaves', () => {
  const editor = fakeEditor('if (x) {}', 8, 8);
  const source = app.slice(app.indexOf('function smartEnter'), app.indexOf('function duplicateCurrentLine'));
  new Function('editor', 'Event', source + ';return smartEnter;')(editor, class {})();
  assert.equal(editor.value, 'if (x) {\n  \n}');
  assert.equal(editor.selectionStart, editor.selectionEnd);
  assert.equal(editor.selectionStart, 11);
});

check('Duplicar linha e indentar seleção', () => {
  const duplicate = fakeEditor('foo\nbar', 1, 1);
  const duplicateSource = app.slice(app.indexOf('function duplicateCurrentLine'), app.indexOf('function toggleLineComment'));
  new Function('editor', 'Event', duplicateSource + ';return duplicateCurrentLine;')(duplicate, class {})();
  assert.equal(duplicate.value, 'foo\nfoo\nbar');

  const indented = fakeEditor('a\nb', 0, 3);
  const indentSource = app.slice(app.indexOf('function indentSelection'), app.indexOf('function smartEnter'));
  new Function('editor', 'Event', indentSource + ';return indentSelection;')(indented, class {})();
  assert.equal(indented.value, '  a\n  b');
});

check('Busca percorre resultados e limpa seleção quando não encontra', () => {
  const editor = fakeEditor('alpha beta alpha', 0, 0);
  const elements = { '#findInput': { value: 'alpha' }, '#findCount': { textContent: '' } };
  const source = app.slice(app.indexOf('function findMatches'), app.indexOf("$('#findBtn')"));
  const context = { editor, $: (selector) => elements[selector] };
  vm.createContext(context);
  vm.runInContext(source + '\nglobalThis.__find = findMatches;\nglobalThis.__select = selectMatch;', context);
  assert.deepEqual(Array.from(context.__find()), [0, 11]);
  context.__select(1, false, true);
  assert.equal(editor.selectionStart, 0);
  assert.equal(editor.selectionEnd, 5);
  elements['#findInput'].value = 'not-found';
  context.__select(1, false, true);
  assert.equal(editor.selectionStart, editor.selectionEnd);
});

check('Diagnóstico Python identifica linha e orientação de correção', () => {
  const source = app.slice(app.indexOf('function parsePythonDiagnostic'), app.indexOf("$('#previewFrame').addEventListener('load'"));
  let diagnostic;
  const context = { addDiagnostic: (item) => { diagnostic = item; } };
  vm.createContext(context);
  vm.runInContext(source + '\nglobalThis.__parse = parsePythonDiagnostic;', context);
  context.__parse({ name: 'PythonError', message: "Traceback:\n  File '<exec>', line 4\nSyntaxError: invalid syntax" }, 'main.py');
  assert.equal(diagnostic.file, 'main.py');
  assert.equal(diagnostic.line, 4);
  assert.ok(diagnostic.message.includes('SyntaxError'));
});

check('Arquivos TypeScript, JSON e Markdown não são enviados ao executor errado', () => {
  assert.ok(app.includes("canPreview=isPython||isHtml||isCss||isJs"));
  assert.ok(app.includes('Execução não disponível'));
});

console.log('\nValidação concluída: todos os testes passaram.');
