import type {EChartsOption} from "echarts";

export type PersonaId = "analyst" | "manager" | "executive" | "compliance" | "ti" | "guest";

export type WidgetType = "markdown" | "table" | "chart" | "kpi" | "document";

type BaseWidget<T extends WidgetType> = {
  id: string;
  type: T;
  title?: string;
  caption?: string;
};

export type MarkdownWidget = BaseWidget<"markdown"> & {
  content: string;
};

export type TableWidget = BaseWidget<"table"> & {
  columns: string[];
  rows: string[][];
};

export type ChartWidget = BaseWidget<"chart"> & {
  chartSubtype?: "line" | "bar" | "pie" | "area" | "scatter";
  option: EChartsOption;
};

export type KpiWidget = BaseWidget<"kpi"> & {
  value: string;
  delta?: string;
  sentiment?: "up" | "down" | "neutral";
};

export type DocumentWidget = BaseWidget<"document"> & {
  fileName: string;
  uri: string;
  mimeType: string;
};

export type WorkspaceWidget =
  | MarkdownWidget
  | TableWidget
  | ChartWidget
  | KpiWidget
  | DocumentWidget;

export interface WorkspaceTab {
  id: string;
  title: string;
  description?: string;
  personas?: PersonaId[];
  createdAt: string;
  widgets: WorkspaceWidget[];
  icon?: string;
}

export type MessageRole = "user" | "model" | "system";

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  status: "uploading" | "ready" | "error";
  uri?: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  createdAt: string;
  attachments?: ChatAttachment[];
  error?: string;
  meta?: Record<string, unknown>;
}

export interface ToolBlueprint {
  id: string;
  name: string;
  summary: string;
  personas?: PersonaId[];
  steps?: string[];
  dataModel?: Array<{
    entity: string;
    fields: Array<{
      name: string;
      type: string;
      description?: string;
    }>;
  }>;
  tabId: string;
  createdAt: string;
}

export interface AppStateSnapshot {
  messages: ChatMessage[];
  tabs: WorkspaceTab[];
  tools: ToolBlueprint[];
}

export interface AppState extends AppStateSnapshot {
  activeTabId?: string;
  busy: boolean;
  error?: string;
}

export type AppStateAction =
  | {type: "hydrate"; payload: Partial<AppStateSnapshot>}
  | {type: "addMessage"; payload: ChatMessage}
  | {type: "updateMessage"; payload: {id: string; patch: Partial<ChatMessage>}}
  | {type: "setBusy"; payload: boolean}
  | {type: "setError"; payload?: string}
  | {type: "addTab"; payload: WorkspaceTab}
  | {type: "updateTab"; payload: {id: string; patch: Partial<WorkspaceTab>}}
  | {type: "setActiveTab"; payload?: string}
  | {type: "addBlueprint"; payload: ToolBlueprint};

export interface RegisterToolCallPayload {
  tab: WorkspaceTab;
  blueprint?: ToolBlueprint;
}

export interface RegisterToolCall extends RegisterToolCallPayload {
  id: string;
}

export interface ToolCallHandlerResult {
  response: unknown;
}

export type ToolCallHandler = (call: RegisterToolCall) =>
  | ToolCallHandlerResult
  | Promise<ToolCallHandlerResult>;

export interface SendMessageRequest {
  text: string;
  files: Array<{file: File; attachmentId: string}>;
  state: AppStateSnapshot;
  onUploadState?: (input: {attachmentId: string; status: ChatAttachment["status"]; uri?: string; error?: string;}) => void;
  onToolCall?: ToolCallHandler;
}

export interface SendMessageResult {
  text: string;
  toolCalls: RegisterToolCall[];
}
