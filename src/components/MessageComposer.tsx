import clsx from "clsx";

interface PendingFile {
  id: string;
  name: string;
  size: number;
}

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onPickFiles: (files: FileList) => void;
  onRemovePendingFile: (id: string) => void;
  pendingFiles: PendingFile[];
  busy: boolean;
}

export function MessageComposer({
  value,
  onChange,
  onSend,
  onPickFiles,
  onRemovePendingFile,
  pendingFiles,
  busy,
}: MessageComposerProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!busy) {
        onSend();
      }
    }
  };

  return (
    <div className="composer">
      <textarea
        className="composer-input"
        placeholder="Digite sua mensagem..."
        value={value}
        onChange={event => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={busy}
        rows={3}
      />
      {pendingFiles.length > 0 ? (
        <div className="pending-files">
          {pendingFiles.map(file => (
            <span key={file.id} className="pending-file">
              <span>{file.name}</span>
              <span className="file-size">{Math.round(file.size / 1024)} KB</span>
              <button
                type="button"
                onClick={() => onRemovePendingFile(file.id)}
                className="remove-file"
                title="Remover arquivo"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <div className="composer-actions">
        <label className="upload-button">
          <input
            type="file"
            multiple
            onChange={event => {
              if (event.target.files) {
                onPickFiles(event.target.files);
                event.target.value = "";
              }
            }}
            disabled={busy}
          />
          Anexar arquivos
        </label>
        <button
          className={clsx("send-button", {"send-button-busy": busy})}
          type="button"
          onClick={onSend}
          disabled={busy || (!value.trim() && pendingFiles.length === 0)}
        >
          {busy ? "Enviando..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}
