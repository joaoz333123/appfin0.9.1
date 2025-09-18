# AppFin - Arquitetura Inicial no SDK

Este documento mapeia a visao funcional do AppFin para componentes existentes no repositorio `js-genai`, garantindo alinhamento com as orientacoes oficiais do SDK.

## 1. Fundamentos do SDK
- O README oficial determina o uso do pacote `@google/genai`, com inicializacao padrao `new GoogleGenAI({apiKey: ...})` para chamadas de modelo (`README.md:53-99`).
- As instrucoes de codegen reforcam que bibliotecas legadas devem ser evitadas e que toda configuracao deve passar pelo cliente `GoogleGenAI` (`codegen_instructions.md:44-80`).
- Boas praticas de seguranca sobre chaves e execucao em server-side estao explicitas nas secoes de inicializacao (`README.md:87-99`).

## 2. Componentes Principais do AppFin

### 2.1 Chat Operacional
- O recurso de chat com historico e streaming sera baseado na API `ai.chats.create` conforme o sample `sdk-samples/chats.ts:6-109`.
- Organizaremos o chat como orquestrador central: cada mensagem pode acionar pipelines de analise, atualizacao de abas ou criacao de ferramentas.

### 2.2 Ingestao e Processamento de Arquivos
- Upload e processamentos de arquivos usam o fluxo `ai.files.upload` demonstrado em `sdk-samples/generate_content_with_file_upload.ts:6-56`.
- O mecanismo de polling ate `state !== 'PROCESSING'` garante que a IA so acesse conteudo disponivel, espelhando as necessidades do AppFin de validar status antes de analises (`sdk-samples/generate_content_with_file_upload.ts:29-39`).

### 2.3 Geracao de Insights e Visualizacoes
- O caminho base e `ai.models.generateContent` com prompts estruturados que pedem tabelas, descricoes e graficos configurados para o DSL AppFin.
- Respostas com `functionCalls` possibilitam pedir ao modelo que devolva JSON conforme schemas tipados, usando as configuracoes exemplificadas em `sdk-samples/generate_content_with_function_calling.ts:21-55`.

### 2.4 DSL JSON e Interface Dinamica
- A DSL tratara cada aba/widget como entidade manipulada por funcoes registradas; o modelo retorna JSON validado (via response schemas) que o front-end interpreta.
- Inspiremos-nos no suporte MCP para transformar funcoes externas em ferramentas internas, conforme adaptacao de `src/mcp/_mcp.ts:21-149`, garantindo isolamento e registro telemetrico.

### 2.5 Modulos e Ferramentas Especificas
- Cada ferramenta gerada pela IA tera um schema TypeScript descrevendo campos, acoes e permissoes. Esses schemas alimentam geradores de DSL e endpoints.
- O pipeline de discovery -> blueprint -> construcao automatica usara funcoes auxiliares chamadas via `function calling`, retornando DSL e instrucoes de persistencia.

### 2.6 Storage e Persistencia
- Em desenvolvimento manteremos configuracoes em JSON local (ex.: `temp/`), enquanto para producao alinharemos com a estrategia sugerida na visao do AppFin (Vercel Blob/KV).
- Para dados de longo prazo ou caching de contexto, podemos reutilizar os endpoints `ai.caches.*` conforme demonstrado em `sdk-samples/caches.ts:16-60`.

### 2.7 Observabilidade
- Registrar logs de chamadas e metricas (latencia, erros) aproveitando os retornos de historico em `ai.chats` e wrappers customizados.
- Integrar com sistemas corporativos via MCP ou funcoes personalizadas quando necessario.

## 3. Fluxo de Alto Nivel
1. Usuario interage pelo chat -> mensagem encaminhada para `ai.chats.create`.
2. Middleware identifica intencoes (analise, configuracao, criacao de ferramenta).
3. Para analises: arquivos sao enviados via `ai.files.upload`, Modelo gera sumarios/visualizacoes.
4. Para ajustes de interface: a IA retorna JSON do DSL, persistimos configuracao e renderizamos aba.
5. Para ferramentas: IA roda discovery guiada, gera blueprint, construtor valida e registra modulo, disponibilizando pagina dedicada.
6. Historico, permissoes e logs sao atualizados e sinalizados para usuarios relevantes.

## 4. Papeis e Permissoes
- Controle de acesso tratado em camada de aplicacao (ex.: middleware Next.js) utilizando os perfis catalogados no formulario.
- Cada modulo recebe metadados de alçada, permitindo que rotas e widgets verifiquem permissao antes de exibir ou alterar dados.

## 5. Proximos Artefatos
- Definir esquema do DSL (tipos, widgets, persistencia) em arquivo TypeScript dedicado.
- Criar builders para gerar paginas Next.js a partir do DSL com componentes shadcn/ui.
- Documentar pipeline de discovery em passos automatizados (questionario -> blueprint -> execucao de funcoes -> persistencia).

Este documento deve ser atualizado conforme detalharmos implementacoes especificas.
