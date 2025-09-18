# Fluxo Operacional (Codex)

## 0. Referências obrigatórias
- https://googleapis.github.io/js-genai/release_docs/
- Repositório local `C:/appfin-v0.9.0/js-genai` (samples/README/codegen)
- https://github.com/google-gemini/cookbook (exemplos)

## 1. Pré-execução
1. Ler `README.md` (AppFin) – visão e scripts.
2. Ler `docs/aprendendocomerros.md` – problemas recentes.
3. Consultar doc oficial do Google para features que serão tocadas.
4. Emitir `PLAN` (pode ser reemitido se surgirem achados).

## 2. Execução
- Seguir o `PLAN` respeitando docs oficiais.
- Ao encontrar erro: registrar imediatamente tentativa `NOK` em `aprendendocomerros` (mesmo sem commit hash → usar `commit: WIP`).
- Mantém as alterações locais enquanto ajusta o código.

## 3. Validação
- Rodar `npm run lint` e `npm run build`. Se aplicável, rodar testes adicionais.
- Se algum comando falhar, registrar no `aprendendocomerros` com o motivo.

## 4. Documentação
- `docs/aprendendocomerros.md`:
  - `problem_id` incremental (ex.: E-20250917-01).
  - `cause_tech`: causa raiz técnica.
  - `attempts_nok`: uma entrada por tentativa que falhou (ação + motivo).
  - `fix_ok`: ação que resolveu (por que funcionou).
  - `status`: open/fixed.
  - `next`: próximo passo objetivo ou `next: none`.
- `docs/appfin/google-guideline-gap-analysis.md`: atualizar quando uma divergência é criada ou resolvida.
- `CHANGELOG.md`: somente quando a correção é perceptível para o usuário final.

## 5. Pós-execução
1. Atualizar `aprendendocomerros.md` (problemas tocados).
2. Atualizar `CHANGELOG.md` (se aplicável).
3. Registrar resultados dos comandos (lint/build/test) no resumo final.
4. Guardar resumo no `PLAN` atualizado.

## 6. Convenções locais
- Commits opcionais (não obrigatório para o fluxo local).
- Sem PR/CI, mas manter histórico claro nos documentos.
- Preservar ambiente: não tocar arquivos fora do projeto.
