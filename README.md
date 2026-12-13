# NEXUS CODE HACKER

Ambiente de desenvolvimento web local, com interface escura e detalhes verde-neon.

## Começar
Abra `index.html diretamente no navegador para conhecer a interface. Para testar os recursos PWA e o Service Worker, publique em um servidor HTTPS (por exemplo, GitHub Pages ou Netlify).

## Recursos desta primeira versão
- Editor local com abas, numeração de linhas, indentação e fechamento automático de delimitadores.\n- Realce de sintaxe neon: variáveis/funções em verde, palavras-chave em azul e operadores em roxo; textos e números preservados em tom claro.\n- Busca de texto no arquivo com navegação entre resultados.
- Autocomplete básico por linguagem com Ctrl+Espaço, setas, Enter ou Tab.\n- Atalhos: Ctrl+S para salvar, Ctrl+F para localizar e Ctrl+Enter para abrir a pré-visualização.
- Arquivos HTML, CSS, JavaScript e outros formatos de texto.
- Salvamento automático no armazenamento local do navegador.
- Pré-visualização de HTML com CSS e JavaScript.
- Terminal interno com comandos limitados.
- Exportação do projeto em JSON e download do arquivo atual.
- Manifest e cache básico para instalação como PWA.

## Limitações conhecidas
Esta é uma primeira base funcional, não um IDE completo. O editor ainda não usa Monaco/VS Code, não há execução de Python ou TypeScript, e o terminal é interno e simulado — não executa comandos do sistema operacional. O salvamento fica neste navegador/dispositivo; não existe sincronização em nuvem. O cache offline é básico.

## Privacidade
Os arquivos são guardados no armazenamento local do navegador. Exportar cria um arquivo JSON para backup.