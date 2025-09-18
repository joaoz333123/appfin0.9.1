# Status atual vs diretrizes oficiais (Google GenAI SDK)

| Item | Situação atual | Recomendação doc oficial | Justificativa atual |
| ---- | --------------- | ------------------------ | ------------------- |
| API key no cliente | SettingsModal salva a chave no `localStorage` e usa no browser (`sdk-samples/appfin/src/state/settings.tsx`). | README/codegen: "Avoid exposing API keys in client-side code". | Prototipagem local; ainda não temos backend. Anotar no backlog a criação de proxy seguro. |
| Instalação do SDK | `@google/genai` instalado via `npm install @google/genai` sem symlinks locais; `@types/node` garante Node APIs no tooling. | README/codegen: instalar o pacote publicado e usar tipagens atualizadas. | Conforme doc: ✅ |
| Tool calls | `ChatPanel` usa heurística (regex) para decidir se aplica `toolCalls` (`sdk-samples/appfin/src/components/ChatPanel.tsx`). Não envia `functionResponse`. | Docs sugerem confiar na `functionCall` e responder com `functionResponse`. | Evitamos poluição de abas antes de implementar ciclo completo. Precisamos migrar. |
| Contexto | Cada mensagem inclui JSON de estado compacto (`sdk-samples/appfin/src/lib/ai.ts`). | Exemplos oficiais usam histórico/chat + tool responses. | Solução temporária até integrarmos `functionResponse`/storage. |
| Tratamento de erros | Já usa `ApiError` (ajustado). | Conforme doc: ✅ | - |
| Extração de texto | Concatena todos os `parts` de todos os candidatos. | Conforme doc: ✅ | - |

## Pontos pendentes
1. Proxy/backend para key.
2. Implementar `functionResponse` e remover heurísticas.
3. Rever envio de contexto (usar history/tool response).
4. Validar comportamento em modelos `flash` vs `flash-lite` e registrar resultados no changelog.
