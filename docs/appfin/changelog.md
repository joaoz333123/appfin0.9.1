# AppFin Changelog

> Formato inspirado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), abordagem adotada em projetos amplamente utilizados como [Kubernetes](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG/README.md) e [Vue.js](https://github.com/vuejs/core/blob/main/CHANGELOG.md).

## [Unreleased]
### Added
- Provedor de configuracoes persistente com teste automatico de conectividade (`sdk-samples/appfin/src/state/settings.tsx`).
- Botao flutuante e modal para definir API key e modelo do Gemini, com opcao desabilitada para `gemini-2.5-flash-image-preview` (`sdk-samples/appfin/src/components/SettingsButton.tsx`, `SettingsModal.tsx`).
- Overlay inicial que orienta o usuario quando a API nao esta configurada ou falha no teste (`sdk-samples/appfin/src/components/StatusOverlay.tsx`).
- Suporte a temas claro/escuro com variaveis CSS e alternancia persistente (`sdk-samples/appfin/src/state/theme.tsx`, `sdk-samples/appfin/src/styles.css`).
- Script utilitario para testar chaves Gemini via linha de comando (`sdk-samples/appfin/scripts/test-gemini-key.mjs`).

### Changed
- `AppFinAI` agora recebe o modelo configurado dinamicamente para criar sessoes de chat (`sdk-samples/appfin/src/lib/ai.ts`).
- Estrutura do `App.tsx` centraliza providers (tema, configuracoes, estado) e aciona o overlay/modal de configuracao (`sdk-samples/appfin/src/App.tsx`).

### Deprecated
- Nenhum.

### Removed
- Nenhum.

### Fixed
- Nenhum.

### Security
- Nenhum.
