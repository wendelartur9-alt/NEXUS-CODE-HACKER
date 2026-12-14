# Histórico de versões

## Em desenvolvimento — 1.1.0

Melhorias em preparação, ainda não publicadas:

- Aumentar a legibilidade do código e adicionar modo expandido para o editor.
- Reforçar a execução Python com validação do carregador Pyodide e captura dedicada de stdout/stderr.
- Redesenhar os fragmentos digitais como fluxos de caracteres com rastros, brilho e velocidades variadas.
- Atualizar o cache PWA e ampliar a validação automatizada.


## 1.0.0 — 13 de dezembro de 2026

Primeira versão finalizada do NEXUS CODE HACKER.

- Editor no navegador com CodeMirror 6 e alternativa em textarea.
- Realce de sintaxe e autocomplete para as linguagens disponíveis.
- Explorador de arquivos, abas, busca, atalhos e salvamento local.
- Pré-visualização isolada de HTML, CSS e JavaScript.
- Execução de Python via Pyodide e painel de diagnósticos.
- Interface responsiva com tema escuro e detalhes verde-neon.
- Instalação como PWA e cache básico para recursos locais.
- Validação automatizada antes da publicação pelo GitHub Actions.

### Limitações conhecidas

- TypeScript, JSON e Markdown são editáveis, mas não executáveis.
- O terminal interno é simulado.
- A função input() interativa em Python não está disponível.
- CodeMirror e Pyodide dependem de carregamento externo; seu uso offline não é garantido.
- Os projetos ficam no armazenamento local do navegador, sem sincronização em nuvem.
