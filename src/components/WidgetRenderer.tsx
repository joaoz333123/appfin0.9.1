import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ReactECharts from "echarts-for-react";
import type {WorkspaceWidget} from "../types";

interface WidgetRendererProps {
  widget: WorkspaceWidget;
}

export function WidgetRenderer({widget}: WidgetRendererProps) {
  switch (widget.type) {
    case "markdown":
      return (
        <section className="widget widget-markdown">
          {widget.title ? <h3>{widget.title}</h3> : null}
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{widget.content}</ReactMarkdown>
          {widget.caption ? <p className="widget-caption">{widget.caption}</p> : null}
        </section>
      );
    case "table":
      return (
        <section className="widget widget-table">
          {widget.title ? <h3>{widget.title}</h3> : null}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {widget.columns.map(column => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {widget.rows.map((row, index) => (
                  <tr key={`${widget.id}-row-${index}`}>
                    {row.map((cell, cellIndex) => (
                      <td key={`${widget.id}-cell-${index}-${cellIndex}`}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {widget.caption ? <p className="widget-caption">{widget.caption}</p> : null}
        </section>
      );
    case "chart":
      return (
        <section className="widget widget-chart">
          {widget.title ? <h3>{widget.title}</h3> : null}
          <ReactECharts option={widget.option} notMerge lazyUpdate theme="dark" style={{height: 320}} />
          {widget.caption ? <p className="widget-caption">{widget.caption}</p> : null}
        </section>
      );
    case "kpi":
      return (
        <section className="widget widget-kpi">
          <div className="kpi-header">
            {widget.title ? <h3>{widget.title}</h3> : <h3>Indicador</h3>}
            {widget.caption ? <span className="widget-caption">{widget.caption}</span> : null}
          </div>
          <div className="kpi-body">
            <span className="kpi-value">{widget.value}</span>
            {widget.delta ? <span className="kpi-delta">{widget.delta}</span> : null}
          </div>
        </section>
      );
    case "document":
      return (
        <section className="widget widget-document">
          <h3>{widget.title ?? widget.fileName}</h3>
          <p className="widget-caption">
            {widget.mimeType} - <span>{widget.fileName}</span>
          </p>
          <button
            type="button"
            className="open-document"
            onClick={() => window.open(widget.uri, "_blank", "noopener,noreferrer")}
          >
            Abrir documento
          </button>
        </section>
      );
  }
  return null;
}
