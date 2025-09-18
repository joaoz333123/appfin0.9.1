import {useEffect} from "react";
import {useAppState} from "../state/appState";
import {WidgetRenderer} from "./WidgetRenderer";

export function WorkspacePanel() {
  const {state, dispatch} = useAppState();
  const {tabs} = state;

  useEffect(() => {
    if (!state.activeTabId && tabs.length > 0) {
      dispatch({type: "setActiveTab", payload: tabs[0].id});
    }
  }, [state.activeTabId, tabs, dispatch]);

  const activeTab = tabs.find(tab => tab.id === state.activeTabId) ?? tabs[0];

  return (
    <aside className="workspace-column">
      <h2>Workspace</h2>
      {tabs.length === 0 ? (
        <p className="panel-subtitle">
          Nenhuma aba foi criada ainda. Solicite ao AppFin para montar um fluxo
          ou painel e ele aparecera aqui automaticamente.
        </p>
      ) : (
        <div className="workspace-body">
          <nav className="workspace-tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={tab.id === activeTab?.id ? "tab-button tab-active" : "tab-button"}
                onClick={() => dispatch({type: "setActiveTab", payload: tab.id})}
              >
                <span className="tab-title">{tab.title}</span>
                {tab.personas && tab.personas.length > 0 ? (
                  <span className="tab-personas">{tab.personas.join(", ")}</span>
                ) : null}
              </button>
            ))}
          </nav>
          {activeTab ? (
            <div className="workspace-content">
              {activeTab.description ? (
                <p className="tab-description">{activeTab.description}</p>
              ) : null}
              {activeTab.widgets.map(widget => (
                <WidgetRenderer key={widget.id} widget={widget} />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </aside>
  );
}
