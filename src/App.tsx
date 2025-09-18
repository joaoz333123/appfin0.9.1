import {useMemo, useState} from "react";
import {ThemeProvider} from "./state/theme";
import {SettingsProvider, useSettings} from "./state/settings";
import {AppStateProvider} from "./state/appState";
import {SettingsButton} from "./components/SettingsButton";
import {SettingsModal} from "./components/SettingsModal";
import {StatusOverlay} from "./components/StatusOverlay";
import {ThemeToggle} from "./components/ThemeToggle";
import {AppFinAI} from "./lib/ai";
import {WorkspacePanel} from "./components/WorkspacePanel";
import {ChatPanel} from "./components/ChatPanel";
import {ToolLibrary} from "./components/ToolLibrary";

function AppContent() {
  const {apiKey, model, status} = useSettings();
  const ai = useMemo(() => {
    if (!apiKey || status !== "ok") {
      return undefined;
    }
    return new AppFinAI(apiKey, model);
  }, [apiKey, model, status]);

  if (!ai) {
    return null;
  }

  return (
    <AppStateProvider>
      <div className="app-shell">
        <WorkspacePanel />
        <ChatPanel ai={ai} />
        <ToolLibrary />
      </div>
    </AppStateProvider>
  );
}

function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <ThemeToggle />
      <SettingsButton onClick={() => setSettingsOpen(true)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <StatusOverlay onConfigure={() => setSettingsOpen(true)} />
      <AppContent />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <AppShell />
      </SettingsProvider>
    </ThemeProvider>
  );
}

export default App;
