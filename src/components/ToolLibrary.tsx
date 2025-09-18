import {useMemo} from "react";
import {useAppState} from "../state/appState";

export function ToolLibrary() {
  const {state} = useAppState();

  const orderedTools = useMemo(() => {
    return [...state.tools].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [state.tools]);

  return (
    <aside className="insights-column">
      <h2>Blueprints</h2>
      {orderedTools.length === 0 ? (
        <p className="panel-subtitle">
          Quando o AppFin finalizar a discovery de uma ferramenta, o blueprint
          completo aparecera aqui com passos, personas e modelo de dados.
        </p>
      ) : (
        <div className="blueprint-list">
          {orderedTools.map(tool => (
            <article key={tool.id} className="blueprint-card">
              <header>
                <h3>{tool.name}</h3>
                <span className="blueprint-date">
                  {new Date(tool.createdAt).toLocaleString()}
                </span>
              </header>
              <p className="blueprint-summary">{tool.summary}</p>
              {tool.personas && tool.personas.length > 0 ? (
                <p className="blueprint-meta">
                  Personas: <strong>{tool.personas.join(", ")}</strong>
                </p>
              ) : null}
              {tool.steps && tool.steps.length > 0 ? (
                <ol className="blueprint-steps">
                  {tool.steps.map((step, index) => (
                    <li key={`${tool.id}-step-${index}`}>{step}</li>
                  ))}
                </ol>
              ) : null}
              {tool.dataModel && tool.dataModel.length > 0 ? (
                <div className="blueprint-data">
                  {tool.dataModel.map(entity => (
                    <div key={`${tool.id}-${entity.entity}`} className="data-entity">
                      <h4>{entity.entity}</h4>
                      <ul>
                        {entity.fields.map(field => (
                          <li key={`${tool.id}-${entity.entity}-${field.name}`}>
                            <strong>{field.name}</strong> ({field.type})
                            {field.description ? ` - ${field.description}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}
