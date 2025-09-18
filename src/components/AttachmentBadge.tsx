import type {ChatAttachment} from "../types";
import clsx from "clsx";

interface AttachmentBadgeProps {
  attachment: ChatAttachment;
}

export function AttachmentBadge({attachment}: AttachmentBadgeProps) {
  const {name, status, uri, mimeType, size, error} = attachment;
  const formattedSize = size > 0 ? `${Math.round(size / 1024)} KB` : undefined;

  return (
    <span
      className={clsx("attachment-badge", {
        "attachment-uploading": status === "uploading",
        "attachment-error": status === "error",
      })}
      title={error ?? mimeType}
    >
      <span className="attachment-name">{name}</span>
      {formattedSize ? <span className="attachment-size">{formattedSize}</span> : null}
      <span className="attachment-status">
        {status === "ready" && uri ? "pronto" : status === "uploading" ? "enviando" : status === "error" ? "erro" : status}
      </span>
    </span>
  );
}
