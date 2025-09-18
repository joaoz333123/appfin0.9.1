import {useEffect, useState} from "react";
import {useSettings} from "../state/settings";

const MODEL_OPTIONS = [
  {value: "gemini-2.5-pro", label: "Gemini 2.5 Pro"},
  {value: "gemini-2.5-flash", label: "Gemini 2.5 Flash"},
  {value: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite"},
  {value: "gemini-2.5-flash-image-preview", label: "Gemini 2.5 Flash Image Preview", disabled: true},
];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({open, onClose}: SettingsModalProps) {
  const {apiKey, model, setApiKey, setModel, clearSettings, status, error} = useSettings();
  const [localKey, setLocalKey] = useState(apiKey ?? "");
  const [localModel, setLocalModel] = useState(model);

  useEffect(() => {
    if (open) {
      setLocalKey(apiKey ?? "");
      setLocalModel(model);
    }
  }, [open, apiKey, model]);

  if (!open) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setApiKey(localKey || undefined);
    setModel(localModel);
    onClose();
  };

  const handleClear = () => {
    clearSettings();
    setLocalKey("");
    onClose();
  };

  return (
    <div className="config-modal-backdrop" role="dialog" aria-modal="true">
      <div className="config-modal">
        <header>
          <h2>Configurar acesso ao Gemini</h2>
          <p className="config-description">
            Informe a chave da API e selecione o modelo que deseja utilizar nesta sessao.
          </p>
        </header>
        <form onSubmit={handleSubmit} className="config-form">
          <label htmlFor="apiKey">Gemini API Key</label>
          <input
            id="apiKey"
            name="apiKey"
            type="password"
            placeholder="ai..."
            value={localKey}
            onChange={event => setLocalKey(event.target.value)}
            autoComplete="off"
          />

          <label htmlFor="model">Modelo</label>
          <select
            id="model"
            name="model"
            value={localModel}
            onChange={event => setLocalModel(event.target.value)}
            className="config-select"
          >
            {MODEL_OPTIONS.map(option => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}{option.disabled ? " (em breve)" : ""}
              </option>
            ))}
          </select>

          {status === "testing" ? <p className="config-status">Testando conexao...</p> : null}
          {status === "error" ? <p className="config-error">{error ?? "Falha ao testar conexao"}</p> : null}

          <div className="config-actions">
            <button type="submit">Salvar</button>
            <button type="button" className="config-clear" onClick={handleClear}>
              Limpar
            </button>
            <button type="button" className="config-cancel" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
