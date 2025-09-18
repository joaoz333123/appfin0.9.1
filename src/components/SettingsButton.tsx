interface SettingsButtonProps {
  onClick: () => void;
}

export function SettingsButton({onClick}: SettingsButtonProps) {
  return (
    <button type="button" className="settings-button" onClick={onClick}>
      Configurar API
    </button>
  );
}
