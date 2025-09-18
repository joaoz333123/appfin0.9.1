# Guias de Prompt para Ajustes do AppFin

> Formato alinhado às boas práticas descritas na [documentação oficial do Codex CLI](https://github.com/openai/codex) — prompts claros, com contexto, objetivo, restrições, passos esperados e critérios de aceite.

## Estrutura Recomendada

1. **Contexto rápido**: situação atual do app e arquivos relevantes.
2. **Objetivo**: o que deve mudar em linguagem imperativa.
3. **Restrições / notas**: limites técnicos, bibliotecas, estilo de código.
4. **Critérios de aceite**: como confirmar que o resultado atende ao pedido.
5. **Próximos passos automáticos** (quando Codex puder rodar testes/lint).

---

## Prompt – Scroll Independente nas Sidebars
```
Contexto: AppFin (Vite + React). Layout principal em `appfin/src/App.tsx` e estilos globais em `appfin/src/styles.css`. Hoje o scroll do chat arrasta também as colunas Workspace e Blueprints.

Objetivo: Definir altura fixa baseada na viewport para as duas sidebars e no painel do chat. Cada coluna deve usar `overflow-y: auto`, mantendo sombras/bordas atuais.

Restrições:
- Não alterar comportamento responsivo existente.
- Manter botões "Configurar API" e "Tema" visíveis.
- Evitar bibliotecas adicionais; CSS puro.

Critérios de aceite:
- Scrolling da coluna central não altera a posição das sidebars.
- Cada sidebar rola independentemente sem quebrar a estética.
- `npm run lint && npm run build` sem erros.
```

## Prompt – Respostas do Chat + Blueprint
```
Contexto: Função `sendMessage` em `appfin/src/lib/ai.ts` e consumo em `appfin/src/components/ChatPanel.tsx`. O modelo Gemini retorna `functionCall` (para criar abas) e partes textuais. Hoje a mensagem textual às vezes não aparece no chat e vai parar na descrição da aba.

Objetivo: Garantir que qualquer texto retornado pelo modelo seja mostrado no chat. Quando não houver texto, exibir mensagem resumindo a ação do tool call (ex.: "AppFin criou a aba X"). Blueprint/tab deve receber apenas os dados do tool call.

Restrições:
- Tratar erros 503 exibindo mensagem amigável no chat.
- Não duplicar descrições nas abas.

Critérios de aceite:
- Ao pedir "crie uma aba", o chat exibe uma resposta e a aba surge com descrição correta.
- Erros do modelo aparecem em vermelho claro com orientação para tentar novamente.
- Lint e build passando.
```

## Prompt – Auto-scroll do Chat
```
Contexto: `appfin/src/components/ChatPanel.tsx` renderiza o histórico. Atualmente o usuário precisa rolar manualmente para ver novas mensagens.

Objetivo: Adicionar auto-scroll suave para o final sempre que nova mensagem (usuário ou AppFin) for adicionada.

Restrições:
- Usar `useEffect` e `ref` sem bibliotecas externas.
- Manter acessibilidade (não forçar scroll durante seleção de texto pelo usuário).

Critérios de aceite:
- Enviar/receber mensagem desloca a viewport para o final.
- Se o usuário estiver editando texto, auto-scroll não interfere.
```

## Prompt – Alinhamento das Mensagens do Usuário
```
Contexto: `MessageList` em `appfin/src/components/MessageList.tsx`. Todas as bolhas estão alinhadas à esquerda.

Objetivo: Alinhar mensagens do usuário à direita com estilo distinto (ex.: cor e borda). Mensagens do AppFin permanecem à esquerda.

Restrições:
- Reaproveitar classes existentes (`message-user`, `message-model`).
- Garantir contraste adequado nos temas claro/escuro.

Critérios de aceite:
- Usuário à direita, AppFin à esquerda, timestamps legíveis.
- Estilos responsivos intactos.
```

## Prompt – Refinos de UI (Feedback + Botões)
```
Contexto: Colunas e botões flutuantes (`styles.css`, `StatusOverlay`, `SettingsButton`). Logs mostram mensagens de erro 503 cruas; botões ficam muito próximos do topo.

Objetivo: 
1. Substituir mensagem de erro crua por alerta amigável no chat.
2. Ajustar posicionamento dos botões para que não sobreponham as colunas (usar barra superior sticky ou offsets).
3. Garantir que textos das abas não dupliquem conteúdo (limpar fallback).

Restrições:
- Manter tema claro/escuro funcionando.
- Evitar bibliotecas extras.

Critérios de aceite:
- Erro 503 aparece como “O modelo está ocupado, tente novamente” com opção de reenvio.
- Botões permanecem visíveis sem cortar conteúdo das sidebars.
- Conteúdo das abas não replica mensagens do chat.
```
---

Para usar, execute `codex "<prompt completo>"` no diretório `sdk-samples/appfin` (ou equivalente) conforme orienta a documentação (`docs/getting-started.md`). Ajuste cada prompt com detalhes de implementação ou arquivos adicionais antes de enviar.
