/*
 * Runtime log stream for AppFin.
 * Intercepts fetch/XMLHttpRequest/console to emit structured log entries.
 */

const LOG_EVENT_NAME = "appfin:log";
const DEFAULT_BUFFER_LIMIT = 300;
const RELAY_BATCH_SIZE = 20;
const RELAY_FLUSH_MS = 400;

const baseConsole = {
  warn: typeof console !== "undefined" ? console.warn.bind(console) : undefined,
  error: typeof console !== "undefined" ? console.error.bind(console) : undefined
};

let fetchRequestCounter = 0;
let xhrRequestCounter = 0;

export type AppFinLogSource = "fetch" | "xhr" | "console" | "custom";
export type AppFinLogPhase = "request" | "response" | "error" | "message";

export interface AppFinLogEntry {
  id: string;
  source: AppFinLogSource;
  phase: AppFinLogPhase;
  timestamp: string;
  url?: string;
  method?: string;
  status?: number;
  ok?: boolean;
  durationMs?: number;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  consoleLevel?: "log" | "info" | "warn" | "error" | "debug";
  consoleArgs?: string[];
  message?: string;
  error?: string;
}

export interface AppFinLogStream {
  subscribe(listener: (entry: AppFinLogEntry) => void): () => void;
  getBuffer(): AppFinLogEntry[];
  publish(entry: Omit<AppFinLogEntry, "timestamp"> & { timestamp?: string }): void;
}

type Listener = (entry: AppFinLogEntry) => void;

declare global {
  interface Window {
    __APPFIN_LOG_STREAM__?: AppFinLogStream;
    AppFinLogStream?: AppFinLogStream;
  }
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function nowIso(): string {
  return new Date().toISOString();
}

function cloneHeaders(init?: HeadersInit): Record<string, string> | undefined {
  if (!init) {
    return undefined;
  }

  const result: Record<string, string> = {};

  if (init instanceof Headers) {
    init.forEach((value, key) => {
      result[key.toLowerCase()] = value;
    });
    return result;
  }

  if (Array.isArray(init)) {
    for (const [key, value] of init) {
      result[key.toLowerCase()] = String(value);
    }
    return result;
  }

  for (const [key, value] of Object.entries(init)) {
    if (typeof value === "undefined") {
      continue;
    }
    result[key.toLowerCase()] = Array.isArray(value)
      ? value.map(String).join(", ")
      : String(value);
  }

  return result;
}

function safeArgs(args: unknown[]): string[] {
  return args.map((arg) => {
    if (typeof arg === "string") {
      return truncate(arg);
    }

    if (
      arg instanceof Error ||
      (typeof arg === "object" && arg !== null && "message" in arg)
    ) {
      const err = arg as Error;
      return truncate(`${err.name ?? "Error"}: ${err.message}`);
    }

    try {
      return truncate(JSON.stringify(arg));
    } catch (error: unknown) {
      void error;
      return truncate(String(arg));
    }
  });
}

function truncate(value: string, max = 800): string {
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

interface RelayState {
  queue: AppFinLogEntry[];
  timer: number | undefined;
  url: string;
  send(entries: AppFinLogEntry[]): void;
}

function setupRelayPublisher(): (entry: AppFinLogEntry) => void {
  if (!isBrowser()) {
    return () => undefined;
  }

  const relayUrl = typeof import.meta !== "undefined" ? import.meta.env?.VITE_APPFIN_LOG_RELAY_URL : undefined;
  const trimmedUrl = typeof relayUrl === "string" ? relayUrl.trim() : "";

  if (!trimmedUrl) {
    return () => undefined;
  }

  const hasSendBeacon = typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function";

  if (!hasSendBeacon) {
    baseConsole.warn?.(
      "[appfin][log-stream] VITE_APPFIN_LOG_RELAY_URL set but navigator.sendBeacon is not available; logs will stay local."
    );
    return () => undefined;
  }

  const state: RelayState = {
    queue: [],
    timer: undefined,
    url: trimmedUrl,
    send(entries) {
      if (entries.length === 0) {
        return;
      }
      try {
        const payload = JSON.stringify({ entries });
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(trimmedUrl, blob);
      } catch (error) {
        baseConsole.warn?.("[appfin][log-stream] relay send failed", error);
      }
    }
  };

  const flush = () => {
    state.timer = undefined;
    const entries = state.queue.splice(0, state.queue.length);
    state.send(entries);
  };

  return (entry: AppFinLogEntry) => {
    state.queue.push(entry);
    if (state.queue.length >= RELAY_BATCH_SIZE) {
      flush();
      return;
    }
    if (state.timer) {
      return;
    }
    state.timer = window.setTimeout(flush, RELAY_FLUSH_MS);
  };
}

function createStream(): AppFinLogStream {
  const listeners = new Set<Listener>();
  const buffer: AppFinLogEntry[] = [];
  const relayPublish = setupRelayPublisher();

  const publish = (
    entry: Omit<AppFinLogEntry, "timestamp"> & { timestamp?: string }
  ) => {
    const fullEntry: AppFinLogEntry = {
      ...entry,
      timestamp: entry.timestamp ?? nowIso()
    };

    buffer.push(fullEntry);
    if (buffer.length > DEFAULT_BUFFER_LIMIT) {
      buffer.shift();
    }

    listeners.forEach((listener) => {
      try {
        listener(fullEntry);
      } catch (error) {
        baseConsole.warn?.("[appfin][log-stream] listener error", error);
      }
    });

    if (isBrowser()) {
      window.dispatchEvent(new CustomEvent(LOG_EVENT_NAME, { detail: fullEntry }));
    }

    relayPublish(fullEntry);
  };

  const stream: AppFinLogStream = {
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getBuffer() {
      return buffer.slice();
    },
    publish
  };

  if (isBrowser()) {
    installFetchInstrumentation(stream);
    installXhrInstrumentation(stream);
    installConsoleInstrumentation(stream);
  }

  return stream;
}

export function ensureAppFinLogStream(): AppFinLogStream {
  if (!isBrowser()) {
    return createStream();
  }

  const existing = window.__APPFIN_LOG_STREAM__;
  if (existing) {
    return existing;
  }

  const stream = createStream();
  window.__APPFIN_LOG_STREAM__ = stream;
  window.AppFinLogStream = stream;
  return stream;
}

function installFetchInstrumentation(stream: AppFinLogStream) {
  if (!isBrowser() || typeof window.fetch !== "function") {
    return;
  }

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const id = `fetch-${++fetchRequestCounter}`;
    const started = performance.now();
    const { url, method, headers } = describeFetch(input, init);

    stream.publish({
      id,
      source: "fetch",
      phase: "request",
      url,
      method,
      requestHeaders: headers
    });

    try {
      const response = await originalFetch(input as RequestInfo, init);
      const duration = performance.now() - started;
      stream.publish({
        id,
        source: "fetch",
        phase: "response",
        url,
        method,
        status: response.status,
        ok: response.ok,
        durationMs: Math.round(duration),
        responseHeaders: cloneHeaders(response.headers)
      });
      return response;
    } catch (error) {
      stream.publish({
        id,
        source: "fetch",
        phase: "error",
        url,
        method,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  };
}

function describeFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): { url?: string; method?: string; headers?: Record<string, string> } {
  if (input instanceof Request) {
    return {
      url: input.url,
      method: input.method,
      headers: cloneHeaders(input.headers)
    };
  }

  if (typeof input === "string" || input instanceof URL) {
    const headers = cloneHeaders(init?.headers);
    const method = init?.method ?? "GET";
    return {
      url: typeof input === "string" ? input : input.href,
      method,
      headers
    };
  }

  return {};
}

const xhrTrackingKey = Symbol("appfin:xhr");

type XhrTracking = {
  id: string;
  url?: string;
  method?: string;
  started?: number;
  requestHeaders: Record<string, string>;
};

function installXhrInstrumentation(stream: AppFinLogStream) {
  if (!isBrowser() || typeof window.XMLHttpRequest === "undefined") {
    return;
  }

  const proto = window.XMLHttpRequest.prototype;
  const originalOpen = proto.open;
  const originalSend = proto.send;
  const originalSetRequestHeader = proto.setRequestHeader;

  proto.open = function open(
    this: XMLHttpRequest & { [xhrTrackingKey]?: XhrTracking },
    method: string,
    url: string,
    async?: boolean,
    user?: string,
    password?: string
  ) {
    this[xhrTrackingKey] = {
      id: `xhr-${++xhrRequestCounter}`,
      method,
      url,
      requestHeaders: {}
    };
    return originalOpen.call(this, method, url, async ?? true, user, password);
  };

  proto.setRequestHeader = function setRequestHeader(
    this: XMLHttpRequest & { [xhrTrackingKey]?: XhrTracking },
    header: string,
    value: string
  ) {
    const tracking = this[xhrTrackingKey];
    if (tracking) {
      tracking.requestHeaders[header.toLowerCase()] = value;
    }
    return originalSetRequestHeader.call(this, header, value);
  };

  proto.send = function send(
    this: XMLHttpRequest & { [xhrTrackingKey]?: XhrTracking },
    body?: Document | XMLHttpRequestBodyInit | null
  ) {
    const tracking = this[xhrTrackingKey];
    if (tracking) {
      tracking.started = performance.now();
      stream.publish({
        id: tracking.id,
        source: "xhr",
        phase: "request",
        url: tracking.url,
        method: tracking.method,
        requestHeaders: { ...tracking.requestHeaders }
      });
    }

    const finalize = () => {
      if (!tracking || typeof tracking.started !== "number") {
        return;
      }
      const duration = performance.now() - tracking.started;
      stream.publish({
        id: tracking.id,
        source: "xhr",
        phase: "response",
        url: tracking.url,
        method: tracking.method,
        status: this.status,
        ok: this.status >= 200 && this.status < 400,
        durationMs: Math.round(duration),
        responseHeaders: parseXhrHeaders(this.getAllResponseHeaders())
      });
    };

    const fail = (event: ProgressEvent<EventTarget>) => {
      if (!tracking) {
        return;
      }
      stream.publish({
        id: tracking.id,
        source: "xhr",
        phase: "error",
        url: tracking.url,
        method: tracking.method,
        error: event.type
      });
    };

    this.addEventListener("loadend", finalize, { once: true });
    this.addEventListener("error", fail, { once: true });
    this.addEventListener("abort", fail, { once: true });
    this.addEventListener("timeout", fail, { once: true });

    return originalSend.call(this, body ?? null);
  };
}

function parseXhrHeaders(raw: string | null): Record<string, string> | undefined {
  if (!raw) {
    return undefined;
  }

  const result: Record<string, string> = {};
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    if (!line) {
      continue;
    }
    const index = line.indexOf(":");
    if (index === -1) {
      continue;
    }
    const key = line.slice(0, index).trim().toLowerCase();
    const value = line.slice(index + 1).trim();
    result[key] = value;
  }
  return result;
}

function installConsoleInstrumentation(stream: AppFinLogStream) {
  if (!isBrowser()) {
    return;
  }

  const levels: Array<"log" | "info" | "warn" | "error" | "debug"> = [
    "log",
    "info",
    "warn",
    "error",
    "debug"
  ];

  for (const level of levels) {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      try {
        stream.publish({
          id: `console-${level}-${nowIso()}`,
          source: "console",
          phase: "message",
          consoleLevel: level,
          consoleArgs: safeArgs(args)
        });
      } catch (error) {
        baseConsole.error?.("[appfin][log-stream] console hook error", error);
      }
      original(...args);
    };
  }
}

export function tapAppFinLogStream(
  listener: (entry: AppFinLogEntry) => void
): () => void {
  const stream = ensureAppFinLogStream();
  const unsubscribe = stream.subscribe(listener);
  return unsubscribe;
}

if (isBrowser()) {
  ensureAppFinLogStream();
}

