import {
  FunctionCallingConfigMode,
  FunctionDeclaration,
  GoogleGenAI,
  Type,
  type Chat,
  type Part,
} from "@google/genai";
import type {
  SendMessageRequest,
  SendMessageResult,
  RegisterToolCall,
  RegisterToolCallPayload,
  AppStateSnapshot,
} from "../types";
import {normalizeToolCall} from "./dsl";

const REGISTER_TOOL_NAME = "register_workspace_tool";

const REGISTER_WORKSPACE_TOOL: FunctionDeclaration = {
  name: REGISTER_TOOL_NAME,
  description:
    "Registra ou atualiza uma aba de workspace no AppFin e opcionalmente retorna o blueprint tecnico da ferramenta.",
  parameters: {
    type: Type.OBJECT,
    required: ["tab"],
    properties: {
      tab: {
        type: Type.OBJECT,
        required: ["id", "title", "widgets"],
        properties: {
          id: {type: Type.STRING, description: "Identificador unico e curto da aba."},
          title: {type: Type.STRING, description: "Titulo visivel para a aba."},
          description: {type: Type.STRING, description: "Resumo do objetivo dessa aba."},
          personas: {
            type: Type.ARRAY,
            description: "Lista de personas autorizadas (ex.: analyst, manager).",
            items: {type: Type.STRING},
          },
          icon: {type: Type.STRING, description: "Opcional. Nome de icone curto."},
          widgets: {
            type: Type.ARRAY,
            description: "Lista de widgets para renderizar dentro da aba usando o DSL do AppFin.",
            items: {
              type: Type.OBJECT,
              required: ["id", "type"],
              properties: {
                id: {type: Type.STRING},
                type: {
                  type: Type.STRING,
                  description: "Tipo de widget: markdown, table, chart, kpi ou document.",
                },
                title: {type: Type.STRING},
                caption: {type: Type.STRING},
                content: {type: Type.STRING},
                columns: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                },
                rows: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.ARRAY,
                    items: {type: Type.STRING},
                  },
                },
                chartSubtype: {type: Type.STRING},
                option: {type: Type.OBJECT},
                value: {type: Type.STRING},
                delta: {type: Type.STRING},
                sentiment: {type: Type.STRING},
                fileName: {type: Type.STRING},
                uri: {type: Type.STRING},
                mimeType: {type: Type.STRING},
              },
            },
          },
        },
      },
      blueprint: {
        type: Type.OBJECT,
        description: "Detalhamento tecnico opcional da ferramenta.",
        properties: {
          id: {type: Type.STRING},
          name: {type: Type.STRING},
          summary: {type: Type.STRING},
          personas: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
          steps: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
          dataModel: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["entity", "fields"],
              properties: {
                entity: {type: Type.STRING},
                fields: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["name", "type"],
                    properties: {
                      name: {type: Type.STRING},
                      type: {type: Type.STRING},
                      description: {type: Type.STRING},
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

const SYSTEM_PROMPT = `Voce e o copiloto AppFin trabalhando para equipes corporativas.
Mantenha o dialogo em portugues (pt-BR).
Objetivos principais:
1. Entender pedidos de analise de dados e fluxos empresariais.
2. Orientar usuarios, validar dados recebidos e destacar inconsistencias.
3. Quando um modulo/ferramenta precisar ser criado, conduza discovery estruturada e so finalize quando tiver informacoes suficientes.
4. Assim que a especificacao estiver pronta, use a funcao register_workspace_tool para registrar abas, widgets e blueprint tecnico.
5. Siga o DSL descrito na documentacao do AppFin. Somente use tipos de widget homologados.
Sempre explique o que foi feito e quais proximos passos para o usuario.`;

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function summarizeState(state: AppStateSnapshot): string {
  const summary = {
    tabs: state.tabs.map(tab => ({
      id: tab.id,
      title: tab.title,
      personas: tab.personas ?? [],
      widgets: tab.widgets.map(widget => widget.type),
    })),
    tools: state.tools.map(tool => ({
      id: tool.id,
      name: tool.name,
      personas: tool.personas ?? [],
    })),
    lastUserMessages: state.messages
      .filter(message => message.role === "user")
      .slice(-3)
      .map(message => ({
        text: message.text,
        timestamp: message.createdAt,
      })),
  };
  return JSON.stringify(summary);
}

export class AppFinAI {
  private readonly ai: GoogleGenAI;
  private chat?: Chat;
  private readonly model: string;

  constructor(apiKey: string, model: string) {
    this.ai = new GoogleGenAI({apiKey});
    this.model = model;
  }

  private ensureChat() {
    if (!this.chat) {
      this.chat = this.ai.chats.create({
        model: this.model,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          tools: [{functionDeclarations: [REGISTER_WORKSPACE_TOOL]}],
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingConfigMode.ANY,
              allowedFunctionNames: [REGISTER_TOOL_NAME],
            },
          },
        },
      });
    }
    return this.chat;
  }

  private async uploadAndPreparePart(
    file: File,
    attachmentId: string,
    onUploadState?: SendMessageRequest["onUploadState"],
  ): Promise<Part> {
    onUploadState?.({attachmentId, status: "uploading"});
    const uploaded = await this.ai.files.upload({
      file,
      config: {
        displayName: file.name,
      },
    });

    let current = uploaded;
    while (current.state === "PROCESSING") {
      await delay(2000);
      current = await this.ai.files.get({name: current.name as string});
    }
    if (current.state === "FAILED") {
      const errorMessage = "Processamento do arquivo falhou.";
      onUploadState?.({attachmentId, status: "error", error: errorMessage});
      throw new Error(errorMessage);
    }
    if (!current.uri) {
      const errorMessage = "Arquivo retornou sem URI.";
      onUploadState?.({attachmentId, status: "error", error: errorMessage});
      throw new Error(errorMessage);
    }
    const resolvedMime = current.mimeType ?? file.type ?? "application/octet-stream";
    onUploadState?.({attachmentId, status: "ready", uri: current.uri});
    return {
      fileData: {
        fileUri: current.uri,
        mimeType: resolvedMime,
      },
    } satisfies Part;
  }

  private extractResponseText(
    response: {text?: string | null; candidates?: Array<{content?: {parts?: Part[] | undefined}}>} | undefined,
  ): string {
    if (!response) {
      return "";
    }
    let text = response.text ?? "";
    if (!text && Array.isArray(response.candidates)) {
      const assembled: string[] = [];
      for (const candidate of response.candidates ?? []) {
        for (const part of candidate.content?.parts ?? []) {
          if (part && typeof part === "object" && "text" in part && part.text) {
            assembled.push(part.text);
          }
        }
      }
      text = assembled.join("\n");
    }
    return text.trim();
  }

  private extractToolCalls(raw: unknown): RegisterToolCall[] {
    if (!raw || typeof raw !== "object") {
      return [];
    }
    const candidates = (raw as {functionCalls?: unknown}).functionCalls;
    if (!candidates || !Array.isArray(candidates)) {
      return [];
    }
    const results: RegisterToolCall[] = [];
    for (const call of candidates) {
      if (!call || typeof call !== "object") {
        continue;
      }
      const name = (call as {name?: unknown}).name;
      if (name !== REGISTER_WORKSPACE_TOOL.name) {
        continue;
      }
      const id = (call as {id?: unknown}).id;
      if (typeof id !== "string" || id.trim().length === 0) {
        console.warn("AppFin: ignorando functionCall sem id valido", call);
        continue;
      }
      const args = (call as {args?: unknown}).args;
      const normalized = normalizeToolCall(args);
      if (normalized) {
        results.push({id, ...(normalized as RegisterToolCallPayload)});
      }
    }
    return results;
  }

  async sendMessage(params: SendMessageRequest): Promise<SendMessageResult> {
    const chat = this.ensureChat();
    const parts: Array<string | Part> = [];

    const contextSummary = summarizeState(params.state);
    parts.push(
      `Contexto atual do AppFin (JSON compactado): ${contextSummary}`,
    );
    parts.push(
      "Respondendo como copiloto empresarial, descreva raciocinio, resultados e proximos passos.",
    );
    parts.push(params.text.trim());

    for (const {file, attachmentId} of params.files) {
      const part = await this.uploadAndPreparePart(
        file,
        attachmentId,
        params.onUploadState,
      );
      parts.push(part);
    }

    let response = await chat.sendMessage({message: parts});

    let text = this.extractResponseText(response);
    const collected: RegisterToolCall[] = [];
    const handler = params.onToolCall;

    const pending = this.extractToolCalls(response);
    if (!handler || pending.length === 0) {
      return {
        text,
        toolCalls: pending,
      };
    }

    while (pending.length > 0) {
      const call = pending.shift()!;
      collected.push(call);
      const handlerResult = await handler(call);
      const rawPayload = handlerResult?.response;
      const payload =
        rawPayload && typeof rawPayload === "object"
          ? (rawPayload as Record<string, unknown>)
          : rawPayload === undefined
            ? {}
            : {result: rawPayload};
      response = await chat.sendMessage({
        message: [
          {
            functionResponse: {
              name: REGISTER_WORKSPACE_TOOL.name,
              id: call.id,
              response: payload,
            },
          },
        ],
      });
      const nextText = this.extractResponseText(response);
      if (nextText) {
        text = nextText;
      }
      const nextCalls = this.extractToolCalls(response);
      if (nextCalls.length > 0) {
        pending.push(...nextCalls);
      }
    }

    return {
      text,
      toolCalls: collected,
    };
  }
}

