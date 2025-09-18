import {useState} from "react";
import {persistApiKey} from "../lib/apiKey";

interface ApiKeyGateProps {
  onSubmit: (apiKey: string) => void;
}

export function ApiKeyGate({onSubmit}: ApiKeyGateProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Informe uma chave de API valida.");
      return;
    }
    persistApiKey(trimmed);
    onSubmit(trimmed);
  };

  return (
    <div className="api-key-gate">
      <div className="gate-card">
        <h1>Configurar Gemini API Key</h1>
        <p>
          Defina a variavel de ambiente <code>VITE_GEMINI_API_KEY</code> ou informe a
          chave abaixo para usar o AppFin durante o desenvolvimento. As chaves sao
          armazenadas apenas no <em>localStorage</em> do navegador.
        </p>
        <form onSubmit={handleSubmit} className="gate-form">
          <label htmlFor="apiKey">Gemini API Key</label>
          <input
            id="apiKey"
            name="apiKey"
            type="password"
            placeholder="ai..."
            value={value}
            onChange={event => {
              setValue(event.target.value);
              setError(undefined);
            }}
            autoComplete="off"
          />
          {error ? <p className="gate-error">{error}</p> : null}
          <button type="submit">Salvar e continuar</button>
        </form>
        <p className="gate-help">
          Consulte o README oficial (`README.md`) para instrucoes de como obter a
          chave usando o Google AI Studio.
        </p>
      </div>
    </div>
  );
}
