import {useEffect, useRef} from "react";
import type {ChatMessage} from "../types";
import {AttachmentBadge} from "./AttachmentBadge";

interface MessageListProps {
  messages: ChatMessage[];
  busy: boolean;
}

export function MessageList({messages, busy}: MessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null);
  const isUserSelecting = useRef(false);

  useEffect(() => {
    const handleMouseDown = () => {
      isUserSelecting.current = true;
    };
    const handleMouseUp = () => {
      isUserSelecting.current = false;
      endRef.current?.scrollIntoView({behavior: "smooth"});
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  useEffect(() => {
    if (isUserSelecting.current) {
      return;
    }
    endRef.current?.scrollIntoView({behavior: "smooth"});
  }, [messages.length, busy]);

  return (
    <div className="message-list">
      {messages.map(message => (
        <article
          key={message.id}
          className={`message message-${message.role}`}
        >
          <header className="message-header">
            <span className="message-role">
              {message.role === "user" ? "Voce" : message.role === "model" ? "AppFin" : "Sistema"}
            </span>
            <span className="message-time">
              {new Date(message.createdAt).toLocaleTimeString()}
            </span>
          </header>
          <div className="message-body">
            {message.text ? <p>{message.text}</p> : null}
            {message.error ? <p className="message-error">{message.error}</p> : null}
            {message.attachments && message.attachments.length > 0 ? (
              <div className="message-attachments">
                {message.attachments.map(attachment => (
                  <AttachmentBadge key={attachment.id} attachment={attachment} />
                ))}
              </div>
            ) : null}
          </div>
        </article>
      ))}
      {busy ? (
        <article className="message message-model message-loading">
          <div className="dots">
            <span />
            <span />
            <span />
          </div>
          <span className="loading-text">AppFin esta pensando...</span>
        </article>
      ) : null}
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
}
