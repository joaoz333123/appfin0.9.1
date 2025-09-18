# AppFin - Formulario de Descoberta e Configuracao

Preencha este documento para orientar o planejamento e a implementacao do AppFin dentro do repositorio ``js-genai``. Consulte as referencias oficiais quando necessario (README.md, docs/index.html, codegen_instructions.md).

## 1. Visao Geral do Projeto
- **Nome da iniciativa:** AppFin
- **Resumo executivo (2-3 frases):** Plataforma corporativa com assistente IA conversacional que analisa dados, gera visualizacoes e constroi ferramentas sob demanda. Combina chat intuitivo, automacao de relatorios e modulos personalizados, mantendo governanca e consistencia.
- **Objetivos principais (top 3):**
  1. Disponibilizar workspace inteligente com chat que entende arquivos e gera insights acionaveis.
  2. Permitir criacao e personalizacao de interface via DSL JSON sem alterar o codigo base.
  3. Habilitar ciclo completo de descoberta, especificacao e construcao automatica de ferramentas empresariais.
- **Indicadores de sucesso esperados:** Tempo medio para gerar analises; numero de ferramentas criadas automaticamente; adocao diaria por equipes-chave.

## 2. Perfil Organizacional
- **Empresa / Unidade de negocio:** A definir com cada cliente corporativo.
- **Tamanho da equipe usuaria:** Estimado entre squads multifuncionais (financas, operacoes, TI); confirmar numeros.
- **Departamentos envolvidos (lista):** Financas, Operacoes, Compras, TI, Compliance.
- **Politicas internas relevantes (ex.: compliance, LGPD):** Exigir aderencia a LGPD, politicas de seguranca corporativa e auditoria de acessos; confirmar requisitos especificos por cliente.

## 3. Personas e Hierarquias
Preencha a tabela com cada perfil relevante.

| Persona / Cargo | Responsabilidades no AppFin | Permissoes principais | Limitacoes / Observacoes |
| --- | --- | --- | --- |
| Analista Financeiro | Submeter arquivos, solicitar analises e dashboards | Criar abas, visualizar relatorios do seu time | Necessita aprovacao para publicar ferramentas |
| Gestor / Diretor | Validar insights, aprovar fluxos e decisoes | Acessar visao consolidada, aprovar etapas criticas | Nao altera DSL de base |
| TI / Administrador | Revisar especificacoes, gerir modulos e integracoes | Gerenciar permissoes, publicar ferramentas, configurar storage | Deve manter conformidade com padroes do repo |

## 4. Caso de Uso Principal
- **Processos que o AppFin deve cobrir hoje:** Analises financeiras, consolidacao de relatorios, automacao de fluxos empresariais (ex.: compras, estoque) criados sob demanda.
- **Pain points atuais que queremos resolver:** Dependencia de planilhas desconectadas, demora na construcao de ferramentas internas, falta de visao integrada e governanca sobre fluxos manuais.
- **Resultados desejados ao final da primeira entrega:** Chat funcional com leitura de arquivos, geracao de visualizacoes basicas, DSL configuravel de abas e ao menos um fluxo modular exemplo criado pela IA.

## 5. Fontes de Dados e Documentos
- **Tipos de arquivos manipulados (CSV, Excel, PDF, imagens, etc.):** CSV, Excel, PDF, imagens, documentos de texto.
- **Volume estimado (tamanho medio, quantidade por mes):** Volume variado conforme empresa; planejar para dezenas de arquivos por semana com megabytes de tamanho.
- **Regras de acesso e armazenamento (local x nuvem):** Em desenvolvimento utilizar arquivos JSON locais; em producao usar Vercel Blob/KV conforme visao tecnica.
- **Necessidade de versionamento ou auditoria:** Registrar historico de ferramentas criadas, alteracoes de configuracao e utilizacao de dados.

## 6. Fluxos de Trabalho Existentes
Descreva processos que serao espelhados ou aprimorados no AppFin.

| Nome do Fluxo | Etapas atuais | Sistemas integrados | Regras / SLA | Observacoes |
| --- | --- | --- | --- | --- |
| Analise Financeira Ad-hoc | Upload de planilhas -> Limpeza -> Geracao de graficos -> Compartilhamento manual | Planilhas locais, BI informal | SLA informal; dependente de pessoa responsavel | Necessita automatizacao e persistencia |
| Aprovacao de Compras (exemplo) | Solicitacao -> Validacao -> Aprovacao por alcada -> Registro | ERP/Email | Regras por valor e centro de custo | Servira como modelo de ferramentas modulares |

## 7. Ferramentas que a IA Deve Construir
Para cada ferramenta solicitada, crie um sub-bloco.

### Ferramenta 1
- **Nome proposto:** Fluxo de Aprovacao de Compras (exemplo referencia)
- **Objetivo de negocio:** Controlar pedidos, aprovar segundo alcadas e registrar decisoes automaticamente.
- **Entradas obrigatorias:** Pedido com dados de centro de custo, valor, solicitante, anexos.
- **Saidas / Entregaveis:** Registro por etapa, notificacao aos envolvidos, dashboard de status.
- **Regras de validacao:** Limites por alcada, obrigatoriedade de documentos, bloqueio se ultrapassar orcamento.
- **Perfis envolvidos por etapa:** Solicitante (Analista), Validador (Compras), Aprovador (Gestor), Auditor (Compliance/TI).
- **Eventos que disparam notificacoes ou automatizacoes:** Nova solicitacao, aprovacao pendente, rejeicao, ultrapassagem de limite.

### Ferramenta 2
- **Nome proposto:** Painel de Performance Financeira
- **Objetivo de negocio:** Consolidar indicadores financeiros por area e disponibilizar visualizacoes dinamicas.
- **Entradas obrigatorias:** Planilhas mensais, metas por area, dados historicos.
- **Saidas / Entregaveis:** Dashboards, relatorios automaticos, insights gerados pela IA.
- **Regras de validacao:** Padronizacao de colunas, validacao de datas e moedas.
- **Perfis envolvidos por etapa:** Analista (upload), Gestor (interpretacao/acoes), Diretoria (visao consolidada).
- **Eventos que disparam notificacoes ou automatizacoes:** Atualizacao de dados, metas fora de faixa, geracao de relatorio mensal.

## 8. Interface Dinamica e DSL JSON
- **Abas / espacos de trabalho desejados:** Home (chat), Biblioteca de Arquivos, Dashboards por projeto, Espacos dedicados a cada ferramenta criada.
- **Widgets necessarios (tabelas, graficos, markdown, previews, etc.):** Tabelas interativas, graficos (linha, barra, pizza), markdown para relatorios, previews de PDF/imagem, blocos de codigo explicativo.
- **Requisitos de layout responsivo / acessibilidade:** Seguir padroes de acessibilidade do shadcn/ui; garantir responsividade desktop-first com adaptacao tablet.
- **Persistencia esperada entre sessoes (o que precisa ser salvo):** Abas abertas, configuracoes de widgets, estado dos fluxos em andamento, historico de chat/contexto relevante.

## 9. Integracoes Externas
- **APIs ou sistemas que precisam conversar com o AppFin:** Gemini 2.5 Flash via SDK @google/genai; possiveis integracoes futuras com ERP/BI via REST (a confirmar).
- **Tipos de autenticacao / seguranca exigidos:** API Key para Gemini; futuras integracoes seguirao OAuth/SAML conforme sistemas externos.
- **Latencia tolerada e frequencia das sincronizacoes:** Respostas em tempo de conversa (<5s) para chat; sincronizacoes periodicas configuraveis para integracoes externas.

## 10. Dados, Seguranca e Compliance
- **Classificacao dos dados manipulados:** Dados financeiros sensiveis, informacoes de compras e documentos internos.
- **Regras de criptografia ou mascaramento:** Utilizar armazenamento seguro; mascarar dados sensiveis quando exibidos para perfis sem permissao.
- **Auditoria / trilhas de auditoria requeridas:** Registrar acoes de usuarios, criacao/edicao de ferramentas e acessos a documentos.
- **Politicas de backup e retencao:** Backups regulares conforme politica corporativa; retencao minima alinhada ao compliance financeiro.

## 11. Observabilidade e KPI Operacional
- **Metricas que precisaremos acompanhar (uso, desempenho, erros):** Quantidade de conversas, tempo de resposta da IA, numero de falhas ou fluxos pendentes.
- **Alertas ou relatorios automaticos desejados:** Alertas quando ferramentas gerarem erros, relatorios semanais de uso por departamento.

## 12. Implantacao e Suporte
- **Ambientes previstos (desenvolvimento, homologacao, producao):** Desenvolvimento com storage local; homologacao e producao em Vercel ou infraestrutura equivalente.
- **Processo de rollout / treinamento de usuarios:** Treinamento interno com sessoes guiadas pelo chat; materiais de apoio integrados no AppFin.
- **Plano de suporte (quem atende chamados, SLA):** Time interno de TI monitora; SLA a definir por contrato (meta inicial 1 dia util para chamados criticos).

## 13. Roadmap e Prioridades
- **Entrega inicial (MVP) - escopo e prazo desejado:** MVP com chat + analise de arquivos + abas configuraveis + exemplo de ferramenta modular; prazo estimado 6-8 semanas.
- **Proximas ondas / evolucoes planejadas:** Expansao de bibliotecas de widgets, integracoes com ERP, automatizacoes avancadas e metricas em tempo real.
- **Dependencias externas ou riscos conhecidos:** Disponibilidade de APIs corporativas, seguranca de dados sensiveis, mudanca de requisitos durante discovery.

## 14. Anexos e Referencias
- **Links para documentos complementares:** Visao de produto fornecida pelo usuario; documentacao oficial README.md, docs/index.html.
- **Decisoes pendentes / perguntas abertas:** Confirmar detalhamento de personas extras, integracoes prioritarias, politicas especificas de cada cliente.

---

Preencha e atualize este formulario conforme novas informacoes surgirem. Ele servira como base para alinhamento com a equipe de desenvolvimento e para orientar o uso das ferramentas do SDK.
