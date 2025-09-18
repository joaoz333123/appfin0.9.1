# Aprendendo com Erros

## 2025-09-17 – toolcall sem texto / warnings "non-text parts"
- tentativa-1: ChatPanel regex mensagem -> reduziu abas; texto incompleto (NOK)
- tentativa-2: ai.sendMessage concat primeiro candidate -> warning persiste (NOK)
- tentativa-3: ai.sendMessage concat todos candidates.parts + fallback resumo(toolcall) -> texto ok; warning só em vazio real (OK)
- next: implementar functionResponse para eliminar heurística

## 2025-09-17 – erro 503 mensagem crua
- tentativa-1: catch genérico Error.message -> texto em inglês (NOK)
- tentativa-2: usar ApiError + ERROR_LABELS -> msg amigável 503 (OK)
- next: adicionar rótulos 401/429

## 2025-09-17 – scroll colunas acompanha chat
- tentativa-1: ajustar apenas padding -> sem efeito (NOK)
- tentativa-2: grid height calc + overflow-y individual -> scroll independente (OK)
- next: validar comportamento em viewport <1024px

## 2025-09-17 – comandos bash indisponiveis
- tentativa-1: usar sed via bash -lc -> PowerShell acusa sed nao reconhecido (NOK)
- tentativa-2: usar which via bash -lc -> PowerShell acusa which nao reconhecido (NOK)
- tentativa-3: usar python com heredoc para append -> PowerShell ParserError missing file specification (NOK)
- tentativa-4: usar python -c para replace -> PowerShell ParserError missing argument (NOK)
- tentativa-5: substituir por Add-Content no PowerShell -> leitura ok (OK)


## 2025-09-18 – atualizar package.json programaticamente
- tentativa-1: ConvertFrom-Json + scripts.Add -> PSCustomObject sem Add (NOK)
- tentativa-2: node -e com aspas escapadas -> SyntaxError quoting (NOK)
- tentativa-3: python -c inline -> PowerShell ParserError (NOK)
- tentativa-4: reescrever arquivo completo via Set-Content -> novo script incluso (OK)

## 2025-09-18 – append README com Add-Content
- tentativa-1: Add-Content array multiline -> ParserError (NOK)
- tentativa-2: Set-Content concatenando string bruta -> ParserError (NOK)
- tentativa-3: reescrever README completo com bloco unico -> conteudo aplicado (OK)

## 2025-09-18 – npm run lint sem glob no Windows
- tentativa-1: `npm run lint` -> ESLint nao encontra arquivos por conta de aspas simples (NOK)
- tentativa-2: `npx eslint "**/*.ts"` -> comando valido em PS (OK)

## 2025-09-18 – lint acusando variavel sem uso
- tentativa-1: catch (error) em safeArgs -> regra @typescript-eslint/no-unused-vars (NOK)
- tentativa-2: catch (_error) -> regra ainda acusa sublinhado (NOK)
- tentativa-3: catch sem parametro -> lint passa (OK)

## 2025-09-18 – lint appfin com eslint-disable sobrando
- tentativa-1: `npm run lint` no app -> warning "Unused eslint-disable" (NOK)
- tentativa-2: remover comentario `/* eslint-disable no-console */` -> lint sem avisos (OK)

## 2025-09-18 – build appfin interrompido por tipos XHR
- tentativa-1: `npm run build` -> TS2345 (BodyInit nao compativel com XMLHttpRequest) (NOK)
- tentativa-2: replace regex do tipo -> corrompeu logStream.ts com strings duplicadas (NOK)
- tentativa-3: reescrever modulo manualmente com assinatura correta -> build concluido (OK)

## 2025-09-18 – definir variável VITE_APPFIN_LOG_RELAY_URL
- tentativa-1: usar formato bash `VITE_APPFIN_LOG_RELAY_URL=... npm run dev` -> PowerShell nao reconhece (NOK)
- tentativa-2: `$env:VITE_APPFIN_LOG_RELAY_URL = ...` seguido de `npm run dev` -> Vite ativo com variável (OK)

## 2025-09-18 – @google/genai ausente em dev/build
- tentativa-1: `npm run dev -- --host 0.0.0.0 --clearScreen false` -> Vite acusa `Failed to resolve import "@google/genai"` (NOK)
- tentativa-2: `npm run build` -> TS2307 para `@google/genai` e falta de tipos Node (NOK)
- tentativa-3: `npm run build` após remover script de log relay -> mesmos erros `@google/genai` e tipos Node (NOK)
- tentativa-4: reinstalar `@google/genai` publicado + adicionar `@types/node` e `types` nos tsconfig -> `npm run lint` e `npm run build` passam (OK)
- next: monitorar upgrades do SDK e avisos de tipagem em novos builds


## 2025-09-19 – localizar sdk-samples via find
- tentativa-1: `find . -path '*sdk-samples*' -maxdepth 3 -type f -name '*.ts'` -> warning de ordem do -maxdepth e sem resultados (NOK)
- tentativa-2: `find . -maxdepth 4 -path '*sdk-samples*' -type f -name '*.ts'` -> sem warnings; caminho inexistente confirmado (OK)

## 2025-09-19 – listar functionCalls sem estourar limite
- tentativa-1: `rg "functionCalls" -n` -> HTML gigante gerou linha >4096 e encerrou sessao (NOK)
- tentativa-2: `python - <<'PY' ...` sem cd para repo -> FileNotFoundError (NOK)
- tentativa-3: `rg "functionCalls" docs/reference/codegen_instructions.md docs/reference/js-genai-readme.md` -> listagem controlada (OK)

## 2025-09-19 – prefer-const pendente em tool calls
- tentativa-1: `npm run lint` -> erro prefer-const em variável pending (NOK)
- tentativa-2: ajustar `pending` para const -> lint ok (OK)

## 2025-09-19 – functionResponse sem role dedicado
- tentativa-1: `npm run build` -> TS2353 ao enviar role em PartListUnion (NOK)
- tentativa-2: ajustar payload `message` para array -> TS2322 response null/obj (NOK)
- tentativa-3: normalizar payload para Record<string, unknown> -> build ok (OK)

