import type {EChartsOption} from "echarts";
import type {
  ChartWidget,
  DocumentWidget,
  KpiWidget,
  MarkdownWidget,
  PersonaId,
  RegisterToolCallPayload,
  TableWidget,
  ToolBlueprint,
  WorkspaceTab,
  WorkspaceWidget,
} from "../types";

const PERSONAS: PersonaId[] = [
  "analyst",
  "manager",
  "executive",
  "compliance",
  "ti",
  "guest",
];

function randomId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return `${prefix}-${crypto.randomUUID()}`;
    } catch (error) {
      console.warn("AppFin: randomUUID not available", error);
    }
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function toObject(input: unknown): Record<string, unknown> | undefined {
  if (!input) {
    return undefined;
  }
  if (typeof input === "string") {
    try {
      return JSON.parse(input) as Record<string, unknown>;
    } catch (error) {
      console.warn("AppFin: failed to parse JSON args", error);
      return undefined;
    }
  }
  if (typeof input === "object") {
    return input as Record<string, unknown>;
  }
  return undefined;
}

function toString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map(item => toString(item))
      .filter((item): item is string => Boolean(item));
  }
  return [];
}

function normalizePersonas(value: unknown): PersonaId[] {
  return toStringArray(value)
    .map(item => item.toLowerCase())
    .filter((item): item is PersonaId => PERSONAS.includes(item as PersonaId));
}

function normalizeSentiment(value: unknown): KpiWidget["sentiment"] | undefined {
  const normalized = toString(value)?.toLowerCase();
  if (!normalized) {
    return undefined;
  }
  if (normalized === "up" || normalized === "down" || normalized === "neutral") {
    return normalized as KpiWidget["sentiment"];
  }
  return undefined;
}

function parseMarkdownWidget(obj: Record<string, unknown>, id: string, title?: string, caption?: string): MarkdownWidget {
  return {
    id,
    type: "markdown",
    title,
    caption,
    content: toString(obj.content) ?? "",
  };
}

function parseTableWidget(obj: Record<string, unknown>, id: string, title?: string, caption?: string): TableWidget | undefined {
  const columns = toStringArray(obj.columns);
  const rows: string[][] = [];
  if (Array.isArray(obj.rows)) {
    for (const entry of obj.rows) {
      if (!Array.isArray(entry)) {
        continue;
      }
      rows.push(entry.map(value => toString(value) ?? ""));
    }
  }
  if (columns.length === 0 || rows.length === 0) {
    return undefined;
  }
  return {
    id,
    type: "table",
    title,
    caption,
    columns,
    rows,
  };
}

function parseChartWidget(obj: Record<string, unknown>, id: string, title?: string, caption?: string): ChartWidget | undefined {
  const option = obj.option && typeof obj.option === "object" ? (obj.option as EChartsOption) : undefined;
  if (!option) {
    return undefined;
  }
  const chartSubtype = toString(obj.chartSubtype) as ChartWidget["chartSubtype"] | undefined;
  return {
    id,
    type: "chart",
    title,
    caption,
    chartSubtype,
    option,
  };
}

function parseKpiWidget(obj: Record<string, unknown>, id: string, title?: string, caption?: string): KpiWidget {
  return {
    id,
    type: "kpi",
    title,
    caption,
    value: toString(obj.value) ?? "-",
    delta: toString(obj.delta),
    sentiment: normalizeSentiment(obj.sentiment),
  };
}

function parseDocumentWidget(obj: Record<string, unknown>, id: string, title?: string, caption?: string): DocumentWidget | undefined {
  const uri = toString(obj.uri);
  if (!uri) {
    return undefined;
  }
  return {
    id,
    type: "document",
    title,
    caption,
    uri,
    fileName: toString(obj.fileName) ?? "documento",
    mimeType: toString(obj.mimeType) ?? "application/octet-stream",
  };
}

function parseWidget(raw: unknown, index: number): WorkspaceWidget | undefined {
  const obj = toObject(raw);
  if (!obj) {
    return undefined;
  }
  const id = toString(obj.id) ?? randomId(`widget${index}`);
  const title = toString(obj.title);
  const caption = toString(obj.caption);
  const type = toString(obj.type)?.toLowerCase() ?? "markdown";

  switch (type) {
    case "markdown":
      return parseMarkdownWidget(obj, id, title, caption);
    case "table":
      return parseTableWidget(obj, id, title, caption);
    case "chart":
      return parseChartWidget(obj, id, title, caption);
    case "kpi":
      return parseKpiWidget(obj, id, title, caption);
    case "document":
      return parseDocumentWidget(obj, id, title, caption);
    default:
      return parseMarkdownWidget(obj, id, title ?? `Bloco ${index + 1}`, caption);
  }
}

function parseBlueprint(raw: unknown, tabId: string, fallbackName: string): ToolBlueprint | undefined {
  const obj = toObject(raw);
  if (!obj) {
    return undefined;
  }
  const createdAt = new Date().toISOString();
  const name = toString(obj.name) ?? fallbackName;
  const summary = toString(obj.summary) ?? "Blueprint gerado automaticamente pelo AppFin.";
  const personas = normalizePersonas(obj.personas);
  const steps = toStringArray(obj.steps);

  const dataModel: ToolBlueprint["dataModel"] = [];
  if (Array.isArray(obj.dataModel)) {
    for (const entry of obj.dataModel) {
      const entityObj = toObject(entry);
      if (!entityObj) {
        continue;
      }
      const entity = toString(entityObj.entity);
      if (!entity) {
        continue;
      }
      const fields: {name: string; type: string; description?: string}[] = [];
      if (Array.isArray(entityObj.fields)) {
        for (const fieldEntry of entityObj.fields) {
          const fieldObj = toObject(fieldEntry);
          if (!fieldObj) {
            continue;
          }
          const fieldName = toString(fieldObj.name);
          const fieldType = toString(fieldObj.type);
          if (!fieldName || !fieldType) {
            continue;
          }
          fields.push({
            name: fieldName,
            type: fieldType,
            description: toString(fieldObj.description),
          });
        }
      }
      if (fields.length === 0) {
        continue;
      }
      dataModel.push({entity, fields});
    }
  }

  return {
    id: toString(obj.id) ?? randomId("blueprint"),
    name,
    summary,
    personas,
    steps,
    dataModel,
    tabId,
    createdAt,
  };
}

export function normalizeToolCall(input: unknown): RegisterToolCallPayload | undefined {
  const args = toObject(input);
  if (!args) {
    return undefined;
  }
  const tabObj = toObject(args.tab);
  if (!tabObj) {
    return undefined;
  }

  const now = new Date().toISOString();
  const tabId = toString(tabObj.id) ?? randomId("tab");
  const title = toString(tabObj.title) ?? `Workspace ${tabId}`;
  const description = toString(tabObj.description);
  const personas = normalizePersonas(tabObj.personas);
  const icon = toString(tabObj.icon);
  const widgets = (Array.isArray(tabObj.widgets) ? tabObj.widgets : [])
    .map((item, index) => parseWidget(item, index))
    .filter((widget): widget is WorkspaceWidget => Boolean(widget));

  if (widgets.length === 0) {
    widgets.push({
      id: randomId("widget"),
      type: "markdown",
      title: "Especificacao",
      content: "A IA nao retornou widgets validos para este modulo.",
    });
  }

  const tab: WorkspaceTab = {
    id: tabId,
    title,
    description,
    personas,
    icon,
    createdAt: toString(tabObj.createdAt) ?? now,
    widgets,
  };

  const blueprint = parseBlueprint(args.blueprint, tabId, title);

  return {
    tab,
    blueprint,
  };
}
