import {GoogleGenAI} from "@google/genai";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ThemeStatus = "idle" | "testing" | "ok" | "error";

type SettingsSnapshot = {
  apiKey?: string;
  model?: string;
};

const STORAGE_KEY = "appfin/settings";
const DEFAULT_MODEL = "gemini-2.5-pro";

interface SettingsContextValue {
  apiKey?: string;
  model: string;
  status: ThemeStatus;
  error?: string;
  setApiKey: (key?: string) => void;
  setModel: (model: string) => void;
  clearSettings: () => void;
  testConnection: () => Promise<boolean>;
}

function loadSnapshot(): SettingsSnapshot {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as SettingsSnapshot;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : undefined,
      model: typeof parsed.model === "string" ? parsed.model : undefined,
    };
  } catch (error) {
    console.warn("AppFin: falha ao ler configuracoes armazenadas", error);
    return {};
  }
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

async function pingModel(apiKey: string, model: string) {
  const ai = new GoogleGenAI({apiKey});
  await ai.models.generateContent({
    model,
    contents: "Teste de conectividade AppFin.",
  });
}

export function SettingsProvider({children}: {children: React.ReactNode}) {
  const initial = loadSnapshot();
  const [apiKey, setApiKeyState] = useState<string | undefined>(initial.apiKey);
  const [model, setModelState] = useState<string>(initial.model ?? DEFAULT_MODEL);
  const [status, setStatus] = useState<ThemeStatus>(() => (initial.apiKey ? "testing" : "idle"));
  const [error, setError] = useState<string | undefined>();
  const testCounter = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const snapshot: SettingsSnapshot = {
      apiKey,
      model,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (storageError) {
      console.warn("AppFin: nao foi possivel persistir configuracoes", storageError);
    }
  }, [apiKey, model]);

  const updateApiKey = useCallback((key?: string) => {
    const trimmed = key?.trim();
    setApiKeyState(trimmed ? trimmed : undefined);
  }, []);

  const updateModel = useCallback((nextModel: string) => {
    setModelState(nextModel);
  }, []);

  const clearSettings = useCallback(() => {
    setApiKeyState(undefined);
    setError(undefined);
    setStatus("idle");
  }, []);

  const testConnection = useCallback(async () => {
    if (!apiKey) {
      setStatus("idle");
      setError(undefined);
      return false;
    }

    const currentTestId = ++testCounter.current;
    setStatus("testing");
    setError(undefined);

    try {
      await pingModel(apiKey, model);
      if (testCounter.current === currentTestId) {
        setStatus("ok");
        setError(undefined);
      }
      return true;
    } catch (err) {
      if (testCounter.current === currentTestId) {
        const message = err instanceof Error ? err.message : String(err ?? "Erro desconhecido");
        setStatus("error");
        setError(message);
      }
      return false;
    }
  }, [apiKey, model]);

  useEffect(() => {
    if (!apiKey) {
      return;
    }
    void testConnection();
  }, [apiKey, model, testConnection]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      apiKey,
      model,
      status,
      error,
      setApiKey: updateApiKey,
      setModel: updateModel,
      clearSettings,
      testConnection,
    }),
    [apiKey, model, status, error, updateApiKey, updateModel, clearSettings, testConnection],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings deve ser utilizado dentro de SettingsProvider");
  }
  return context;
}
