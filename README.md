# AppFin Web Workspace

Aplicacao de referencia construida sobre o SDK oficial (`docs/reference/js-genai-readme.md:53-99`, `docs/reference/codegen_instructions.md`) para testar o fluxo do AppFin: chat corporativo, upload de arquivos, DSL de abas e blueprints de ferramentas.

## Requisitos
- Node.js 20+
- Chave do Gemini definida em `VITE_GEMINI_API_KEY` (consulte `docs/reference/js-genai-readme.md:70-99`)

## Instalacao e execucao
```
npm install
npm run dev
```
A aplicacao utiliza Vite; acesse `http://localhost:5173`.

## Funcionalidades
- Chat com historico usando `ai.chats.create` (`sdk-samples/chats.ts:6-109`)
- Upload de arquivos via `ai.files.upload` (`sdk-samples/generate_content_with_file_upload.ts:6-69`)
- Funcao `register_workspace_tool` para DSL de abas e widgets (`docs/appfin/arquitetura.md`)
- Painel de blueprints com dados de discovery conduzido pela IA

## Referencias importantes
- Diretrizes do SDK: `docs/reference/codegen_instructions.md`
- Manual de arquitetura AppFin: `docs/appfin/arquitetura.md`
- Backlog e visao funcional: `docs/appfin/backlog.md`, `docs/appfin/formulario-appfin.md`

## Observacoes
- Esta implementacao e apenas para desenvolvimento: nao exponha chaves em producao (`docs/reference/js-genai-readme.md:87-101`).
- O estado e persistido no `localStorage` para manter abas e blueprints entre sessoes.

## Diagnóstico em tempo real
- `src/lib/logStream.ts` intercepta `fetch`, `XMLHttpRequest` e `console`. Os eventos ficam disponiveis em `window.AppFinLogStream` e sao disparados como `CustomEvent("appfin:log")`.
- Para espelhar os eventos no terminal, execute `npm run log:relay` (escuta em `http://127.0.0.1:4399`).
- Rode o app apontando o relay: `VITE_APPFIN_LOG_RELAY_URL=http://127.0.0.1:4399 npm run dev`.
- Tambem e possivel usar o console do navegador: `window.AppFinLogStream.subscribe((entry) => console.log(entry))` ou `window.AppFinLogStream.getBuffer()` para recuperar o historico recente.
- O relay expoe SSE em `GET /events`; por exemplo `curl http://127.0.0.1:4399/events` mostra os eventos ao vivo.
