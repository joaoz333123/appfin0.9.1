import {useSettings} from "../state/settings";

interface StatusOverlayProps {
  onConfigure: () => void;
}

export function StatusOverlay({onConfigure}: StatusOverlayProps) {
  const {apiKey, status, error} = useSettings();

  const needsConfig = !apiKey;
  const isTesting = status === "testing";
  const hasError = status === "error";

  if (!needsConfig && !isTesting && !hasError) {
    return null;
  }

  return (
    <div className="status-overlay" role="alert">
      <div className="status-card">
        {needsConfig ? (
          <>
            <h2>Configure a API para continuar</h2>
            <p>
              Defina a chave do Gemini e escolha o modelo para iniciar a sessao. Clique em "Abrir
              configuracoes" para informar os dados.
            </p>
          </>
        ) : null}

        {isTesting ? <p className="status-info">Testando conexao com o Gemini...</p> : null}

        {hasError && !needsConfig ? (
          <p className="status-error">{error ?? "Nao foi possivel conectar ao Gemini."}</p>
        ) : null}

        <button type="button" className="status-button" onClick={onConfigure}>
          Abrir configuracoes
        </button>
      </div>
    </div>
  );
}
