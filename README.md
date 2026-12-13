# NEXUS CODE HACKER

Ambiente de desenvolvimento web local, com interface escura e detalhes verde-neon.

## Começar
Abra o projeto em um servidor HTTPS (por exemplo, GitHub Pages ou Netlify) para usar os recursos PWA e carregar a biblioteca CodeMirror 6. O editor tenta carregar o CodeMirror pela internet; se a biblioteca não estiver disponível, a área de edição simples continua funcionando como alternativa.

## Recursos
- Editor CodeMirror 6 com realce de sintaxe, numeração de linhas, seleção e edição profissional.
- Cores neon: variáveis/funções em verde, palavras-chave em azul e operadores em roxo; strings e números permanecem claros.
- Autocomplete do projeto com Ctrl+Espaço e atalhos de edição.
- Busca, abas, explorador de arquivos e salvamento automático local.
- Pré-visualização de HTML, CSS e JavaScript.\n- Execução de Python no navegador com Pyodide, exibindo a saída e mensagens de erro.
- Terminal interno limitado e simulado; não executa comandos do sistema operacional.
- Exportação do projeto em JSON e download do arquivo atual.
- Manifest e cache básico para instalação como PWA.

## Conexão e modo alternativo
Na primeira abertura, o navegador precisa de internet para baixar os módulos do CodeMirror 6 pelo CDN. Depois de carregados, o navegador pode mantê-los em cache, mas o funcionamento offline da biblioteca não é garantido. Se o CDN falhar, o NEXUS mantém o editor de texto simples para que o projeto continue acessível.

## Limitações
Python pode ser executado no navegador pelo Pyodide; a primeira execução exige internet para carregar o runtime e `input()` ainda não possui entrada interativa. TypeScript pode ser editado, mas não é executado pelo NEXUS. O terminal é simulado. Os arquivos ficam neste navegador/dispositivo; não há contas nem sincronização em nuvem.

## Privacidade
Os arquivos são guardados no armazenamento local do navegador. A biblioteca do editor é carregada de um CDN externo; o código do projeto não é enviado pelo NEXUS para esse serviço.
