# AppFin - Backlog Inicial

Lista de incrementos priorizados para evoluir o AppFin dentro do repositorio `js-genai`. Cada item referencia os artefatos criados (`docs/appfin/formulario-appfin.md`, `docs/appfin/arquitetura.md`) e as amostras oficiais do SDK.

## Fase 0 - Preparacao
1. Revisar dependencias do repo e garantir acesso ao SDK (`docs/reference/js-genai-readme.md`).
2. Validar variaveis de ambiente (GEMINI_API_KEY, GOOGLE_GENAI_USE_VERTEXAI) para uso local.
3. Definir diretoria de trabalho para o app (ex.: `web/appfin/`).

## Fase 1 - Fundacoes do Chat
1. Criar wrapper de inicializacao `GoogleGenAI` seguindo `docs/reference/js-genai-readme.md:53-99`.
2. Implementar modulo `chatService` inspirado em `sdk-samples/chats.ts:6-109`.
3. Registrar middleware que roteia mensagens para os pipelines descritos na arquitetura (`docs/appfin/arquitetura.md:26-55`).

## Fase 2 - Ingestao de Arquivos
1. Implementar helper de upload baseado em `sdk-samples/generate_content_with_file_upload.ts:6-56`.
2. Criar storage local para desenvolvimento (`docs/appfin/formulario-appfin.md:55-60`).
3. Definir validacoes e auditoria de uploads (registro de historico conforme formulario, secao 10).

## Fase 3 - DSL de Interface
1. Especificar tipos do DSL (widgets, abas, persistencia) com base na visao (`docs/appfin/formulario-appfin.md:83-92`).
2. Implementar gerador de UI que interpreta o DSL e monta componentes shadcn/ui.
3. Persistir configuracao por usuario/perfil seguindo regras de alçada (`docs/appfin/formulario-appfin.md:33-42`).

## Fase 4 - Ferramentas Modulares
1. Documentar fluxo de discovery -> blueprint -> construcao (`docs/appfin/arquitetura.md:47-63`).
2. Implementar pipeline de questionario e geracao de blueprint usando function calling (`sdk-samples/generate_content_with_function_calling.ts:21-55`).
3. Criar executor que gera modulos a partir do blueprint (rotas, componentes DSL, storage dedicado).

## Fase 5 - Governanca e Observabilidade
1. Aplicar controle de acesso por persona (`docs/appfin/formulario-appfin.md:33-42`).
2. Registrar logs e metricas para conversas, uploads e execucao de ferramentas (`docs/appfin/formulario-appfin.md:111-116`).
3. Planejar integracoes externas via MCP ou APIs (`src/mcp/_mcp.ts:21-149`).

## Fase 6 - Entrega MVP
1. Integrar chat, ingestao e DSL para entregar caso de uso inicial (Formulario secao 4).
2. Demonstrar ferramenta exemplo (Aprovacao de Compras) operando ponta a ponta.
3. Coletar feedback e ajustar backlog para proximas ondas.

Atualize este backlog conforme novas decisoes forem tomadas.
