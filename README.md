# AppFin Web Workspace — Interface Analítica Gerada sob Demanda (Generative UI)

> Protótipo funcional em React e TypeScript onde um assistente de IA monta dinamicamente abas, indicadores e gráficos interativos em Apache ECharts a partir das perguntas e arquivos enviados pelo usuário.

**Status:** `Funcional Local` *(protótipo de interface e arquitetura de ferramentas IA)*

---

## O que você consegue fazer com esta ferramenta (Onde aplicar)

Em vez de construir dezenas de telas fixas de BI para cada nova pergunta gerencial, este projeto demonstra o padrão de **Generative UI segura**: a IA não escreve código solto na tela, mas aciona uma especificação tipada que valida e renderiza gráficos reais. A mesma ideia pode ser acoplada a um backend corporativo para:

- **Diretorias financeiras e de operações:** permitir que gestores perguntem em linguagem comum sobre desvios de orçamento, despesas por centro de custo ou consumo de energia e recebam gráficos interativos montados na hora.
- **Análise rápida de extratos e relatórios de engenharia:** subir documentos e gerar instantaneamente painéis comparativos salvos em abas reutilizáveis (*blueprints*).
- **Cockpits corporativos adaptáveis:** oferecer uma interface modular que cria novos widgets conforme a necessidade de cada área sem depender de um novo deploy de frontend.

---

## Principais Funcionalidades

- **Chat corporativo com ferramentas estruturadas:** conversa conectada à API oficial do Google Gemini capaz de invocar widgets analíticos validados.
- **Montagem dinâmica de gráficos e abas:** suporta múltiplos tipos de blocos analíticos (incluindo gráficos interativos Apache ECharts) persistidos no navegador.
- **Upload de arquivos para contexto:** integração com envio de arquivos para análise direta no workspace.
- **Telemetria em tempo real para diagnóstico:** captura interna de eventos de rede e console no navegador para depuração rápida do fluxo da IA.

---

## Arquitetura e Destaques Técnicos

- **DSL tipada para segurança visual:** uma camada de validação (`dsl.ts`) normaliza e verifica cada esquema antes de instanciar qualquer aba ou gráfico via `register_workspace_tool`, evitando falhas de renderização provocadas por saídas inesperadas do modelo.
- **Frontend limpo e moderno:** React 19, TypeScript, Vite e `@google/genai` sem dependências mortas de produção, com persistência leve de estado e observabilidade de chamadas de API.

---

## Como Executar (Resumo)

```bash
npm install
npm run dev
```

Configure sua chave de teste do Gemini na variável de ambiente de desenvolvimento (`VITE_GEMINI_API_KEY`) e abra `http://localhost:5173`.

---

## Limitações Conhecidas e Próximos Passos

- Esta versão roda 100% no navegador para validação rápida de UX e protocolo (não deve ser exposta publicamente sem mover a chave de API e a autenticação para um backend).
- **Próximos passos:** conectar a um servidor autenticado, ajustar o modo de chamada de ferramentas para evitar chamadas forçadas em conversas puramente textuais e adicionar testes automatizados.
