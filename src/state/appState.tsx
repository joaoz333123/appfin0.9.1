import {createContext, useContext, useEffect, useMemo, useReducer} from "react";
import type {AppState, AppStateAction, ChatMessage} from "../types";

const STORAGE_KEY = "appfin/state/v1";

const defaultState: AppState = {
  messages: [],
  tabs: [],
  tools: [],
  busy: false,
  activeTabId: undefined,
};

function sanitizeMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.map(message => ({
    ...message,
    attachments: message.attachments?.map(attachment => {
      if (attachment.status === "uploading") {
        return {
          ...attachment,
          status: attachment.uri ? "ready" : "error",
        };
      }
      return attachment;
    }),
  }));
}

function loadInitialState(): AppState {
  if (typeof window === "undefined") {
    return defaultState;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultState;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      messages: sanitizeMessages(parsed.messages ?? []),
      tabs: parsed.tabs ?? [],
      tools: parsed.tools ?? [],
      busy: false,
      activeTabId: parsed.activeTabId,
      error: undefined,
    } satisfies AppState;
  } catch (error) {
    console.warn("AppFin: unable to hydrate state", error);
    return defaultState;
  }
}

function persistState(state: AppState) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const payload: AppState = {
      messages: state.messages.slice(-50),
      tabs: state.tabs,
      tools: state.tools,
      activeTabId: state.activeTabId,
      busy: false,
      error: undefined,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn("AppFin: unable to persist state", error);
  }
}

function reducer(state: AppState, action: AppStateAction): AppState {
  switch (action.type) {
    case "hydrate": {
      const messages = sanitizeMessages(action.payload.messages ?? state.messages);
      return {
        ...state,
        messages,
        tabs: action.payload.tabs ?? state.tabs,
        tools: action.payload.tools ?? state.tools,
      };
    }
    case "addMessage": {
      const messages = [...state.messages, action.payload].slice(-100);
      return {
        ...state,
        messages,
      };
    }
    case "updateMessage": {
      const messages = state.messages.map(message =>
        message.id === action.payload.id
          ? {...message, ...action.payload.patch}
          : message,
      );
      return {
        ...state,
        messages,
      };
    }
    case "setBusy": {
      return {
        ...state,
        busy: action.payload,
      };
    }
    case "setError": {
      return {
        ...state,
        error: action.payload,
      };
    }
    case "addTab": {
      const exists = state.tabs.some(tab => tab.id === action.payload.id);
      const tabs = exists
        ? state.tabs.map(tab => (tab.id === action.payload.id ? action.payload : tab))
        : [...state.tabs, action.payload];
      return {
        ...state,
        tabs,
        activeTabId: action.payload.id,
      };
    }
    case "updateTab": {
      const tabs = state.tabs.map(tab =>
        tab.id === action.payload.id ? {...tab, ...action.payload.patch} : tab,
      );
      return {
        ...state,
        tabs,
      };
    }
    case "setActiveTab": {
      return {
        ...state,
        activeTabId: action.payload,
      };
    }
    case "addBlueprint": {
      const exists = state.tools.some(tool => tool.id === action.payload.id);
      return {
        ...state,
        tools: exists
          ? state.tools.map(tool =>
              tool.id === action.payload.id ? {...tool, ...action.payload} : tool,
            )
          : [...state.tools, action.payload],
      };
    }
    default:
      return state;
  }
}

type AppStateContextValue = {
  state: AppState;
  dispatch: React.Dispatch<AppStateAction>;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({children}: {children: React.ReactNode}) {
  const [state, dispatch] = useReducer(reducer, defaultState, loadInitialState);

  useEffect(() => {
    persistState(state);
  }, [state]);

  const value = useMemo<AppStateContextValue>(() => ({state, dispatch}), [state]);

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return context;
}

