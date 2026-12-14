# NEXUS CODE HACKER

**Versão estável 1.0.0 — primeira versão finalizada.**


Ambiente de desenvolvimento no navegador com interface futurista, tema escuro e detalhes verde-neon.

## Começar
Abra o projeto em um servidor HTTPS, como GitHub Pages ou Netlify. O NEXUS usa CodeMirror 6 para edição profissional e mantém um editor de texto simples como alternativa se a biblioteca externa não carregar.

## Recursos
- Editor CodeMirror 6 com realce de sintaxe, numeração de linhas, seleção e edição.
- Cores neon: variáveis e funções em verde, palavras-chave em azul e operadores em roxo; textos e números permanecem claros.
- Autocomplete do projeto com Ctrl+Espaço e atalhos de edição.
- Busca, abas, explorador de arquivos e salvamento automático local.
- Pré-visualização isolada de HTML, CSS e JavaScript.
- Execução de Python no navegador com Pyodide e painel próprio para a saída e erros.
- Diagnóstico de erros de execução em Python e JavaScript, com explicações, sugestões de correção e atalho para a linha quando disponível.
- Animação de fragmentos de caracteres digitais em queda, com respeito à preferência por movimento reduzido.
- Terminal interno limitado e simulado; não executa comandos do sistema operacional.
- Exportação do projeto em JSON e download do arquivo atual.
- Manifest e cache básico para instalação como PWA.

## Limitações importantes
A primeira abertura pode precisar de internet para carregar CodeMirror e a primeira execução Python baixa o ambiente Pyodide. O funcionamento offline dessas bibliotecas externas não é garantido. O comando Python input() ainda não tem entrada interativa. TypeScript pode ser editado, mas não é executado pelo NEXUS. O terminal é simulado. Os arquivos ficam neste navegador/dispositivo; não há contas nem sincronização em nuvem.

A formatação automática está limitada a JSON para evitar alterações perigosas no código de outras linguagens.

## Verificação do projeto

Antes de cada publicação no GitHub Pages, o fluxo executa `node scripts/validate.mjs`. Essa verificação confere a sintaxe JavaScript, o manifesto PWA, IDs e seletores do HTML, arquivos do cache offline, equilíbrio das chaves CSS, realce de sintaxe e atalhos de comentários nas linguagens compatíveis.

Para executar a mesma verificação localmente, use `node scripts/validate.mjs` na pasta do projeto. O teste não substitui a conferência visual e funcional em navegadores reais.

## Estado do projeto

A versão 1.0.0 permanece preservada como versão estável. As melhorias de editor, Python e animação estão em desenvolvimento na branch `feature/nexus-1.1.0-editor-python-matrix` e ainda precisam de validação funcional antes de serem publicadas. A validação automatizada é executada antes das publicações, e a revisão funcional final foi conferida pelo usuário no navegador. Melhorias futuras devem ser tratadas como novas versões, sem alterar esta versão estável sem necessidade.

## Privacidade
Os arquivos do projeto são guardados no armazenamento local do navegador. CodeMirror e Pyodide são carregados de CDNs externos, e as fontes visuais podem vir do Google Fonts; o NEXUS não envia automaticamente os arquivos do projeto para esses serviços.
