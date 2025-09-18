import {useMemo, useState} from "react";
import {MessageComposer} from "./MessageComposer";
import {MessageList} from "./MessageList";
import {useAppState} from "../state/appState";
import {ApiError} from "@google/genai";
import type {AppStateSnapshot, ChatAttachment, ChatMessage, RegisterToolCall} from "../types";
import {AppFinAI} from "../lib/ai";

const ERROR_LABELS: Record<string | number, string> = {
  503: "O modelo está temporariamente indisponível. Tente novamente em instantes.",
};
interface ChatPanelProps {
  ai: AppFinAI;
}

interface PendingFileRecord {
  id: string;
  file: File;
}

export function ChatPanel({ai}: ChatPanelProps) {
  const {state, dispatch} = useAppState();
  const [input, setInput] = useState("");
  const [pendingFiles, setPendingFiles] = useState<PendingFileRecord[]>([]);

  const mapErrorMessage = (error: unknown): string => {
    if (error instanceof ApiError) {
      const label = ERROR_LABELS[error.status];
      return label ?? error.message;
    }
    if (error && typeof error === "object") {
      const status = (error as {status?: unknown}).status ?? (error as {code?: unknown}).code;
      if (typeof status === "number" || typeof status === "string") {
        const label = ERROR_LABELS[status as string | number];
        if (label) {
          return label;
        }
      }
      
    }
    return "Falha ao comunicar com o modelo.";
  };

  const pendingFileSummaries = useMemo(
    () =>
      pendingFiles.map(file => ({
        id: file.id,
        name: file.file.name,
        size: file.file.size,
      })),
    [pendingFiles],
  );

  const handlePickFiles = (files: FileList) => {
    const list = Array.from(files).map(file => ({
      id: crypto.randomUUID(),
      file,
    }));
    setPendingFiles(current => [...current, ...list]);
  };

  const handleRemovePendingFile = (id: string) => {
    setPendingFiles(current => current.filter(item => item.id !== id));
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed && pendingFiles.length === 0) {
      return;
    }
    const messageId = `user-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();

    const attachments: ChatAttachment[] = pendingFiles.map(item => ({
      id: item.id,
      name: item.file.name,
      mimeType: item.file.type || "application/octet-stream",
      size: item.file.size,
      status: "uploading",
    }));

    const userMessage: ChatMessage = {
      id: messageId,
      role: "user",
      text: trimmed,
      createdAt,
      attachments,
    };

    const snapshot: AppStateSnapshot = {
      messages: [...state.messages, userMessage],
      tabs: state.tabs,
      tools: state.tools,
    };

    dispatch({type: "addMessage", payload: userMessage});
    dispatch({type: "setBusy", payload: true});
    setInput("");
    setPendingFiles([]);

    const uploaderState = attachments.map(attachment => ({...attachment}));

    try {
      const executedToolCalls: RegisterToolCall[] = [];
      const result = await ai.sendMessage({
        text: trimmed,
        files: pendingFiles.map(item => ({file: item.file, attachmentId: item.id})),
        state: snapshot,
        onUploadState: update => {
          const next = uploaderState.map(record =>
            record.id === update.attachmentId
              ? {
                  ...record,
                  status: update.status,
                  uri: update.uri ?? record.uri,
                  error: update.error,
                }
              : record,
          );
          uploaderState.splice(0, uploaderState.length, ...next);
          dispatch({
            type: "updateMessage",
            payload: {id: messageId, patch: {attachments: next}},
          });
        },
        onToolCall: async call => {
          executedToolCalls.push(call);
          dispatch({type: "addTab", payload: call.tab});
          if (call.blueprint) {
            dispatch({type: "addBlueprint", payload: call.blueprint});
          }
          const appliedAt = new Date().toISOString();
          return {
            response: {
              status: "success",
              appliedAt,
              tabId: call.tab.id,
              tab: call.tab,
              blueprintId: call.blueprint?.id ?? null,
              blueprint: call.blueprint ?? null,
            },
          };
        },
      });

      const textParts = result.text?.trim() ?? "";
      const toolCalls = (result.toolCalls ?? executedToolCalls).map(call => call);


      if (textParts) {
        dispatch({
          type: "addMessage",
          payload: {
            id: `model-${crypto.randomUUID()}`,
            role: "model",
            text: textParts,
            createdAt: new Date().toISOString(),
          },
        });
      }

      if (!textParts && toolCalls.length > 0) {
        const summaries = toolCalls
          .map(call => {
            const descriptors: string[] = [];
            if (call.tab?.title) {
              descriptors.push(`Aba "${call.tab.title}".`);
            }
            const detail = call.tab?.description ?? call.blueprint?.summary;
            if (detail) {
              descriptors.push(detail);
            }
            return descriptors.join(" ").trim();
          })
          .filter(Boolean)
          .join("\n\n");
        if (summaries) {
          dispatch({
            type: "addMessage",
            payload: {
              id: `model-${crypto.randomUUID()}`,
              role: "model",
              text: summaries,
              createdAt: new Date().toISOString(),
            },
          });
        }
      }
      // Tabs e blueprints já foram aplicados via onToolCall.
    } catch (error) {
      const message = mapErrorMessage(error);
      dispatch({type: "updateMessage", payload: {id: messageId, patch: {error: message}}});
      dispatch({type: "setError", payload: message});
    } finally {
      dispatch({type: "setBusy", payload: false});
    }
  };

  return (
    <section className="chat-panel">
      <header className="panel-header">
        <div>
          <h2>Assistente AppFin</h2>
          <p className="panel-subtitle">
            Peca analises, gere relatorios e conduza discovery para novas ferramentas.
          </p>
        </div>
      </header>
      <MessageList messages={state.messages} busy={state.busy} />
      <MessageComposer
        value={input}
        onChange={setInput}
        onSend={handleSend}
        onPickFiles={handlePickFiles}
        onRemovePendingFile={handleRemovePendingFile}
        pendingFiles={pendingFileSummaries}
        busy={state.busy}
      />
    </section>
  );
}
