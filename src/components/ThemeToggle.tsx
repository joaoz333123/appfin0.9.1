import {useTheme} from "../state/theme";

export function ThemeToggle() {
  const {theme, toggleTheme} = useTheme();
  const nextLabel = theme === "dark" ? "Tema claro" : "Tema escuro";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Alternar para ${nextLabel.toLowerCase()}`}
    >
      <span className="theme-toggle-label">{nextLabel}</span>
    </button>
  );
}
