// components/mission/ui/LogViewer.jsx
import "./LogViewer.css"

const LEVEL_COLORS = {
  ERROR: "#ff5555", WARN: "#ffaa33", INFO: "#7799ff",
  ATTACK: "#ff3333", VULN: "#ff7700", MANUAL: "#666",
  QUERY: "#aa77ff", VISUAL: "#77ffaa", CSS: "#33aaff",
  PERF: "#ff8800", SCHEMA: "#88aaff", METRIC: "#ffdd33",
  CRITICAL: "#ff0000", target: "#88ff88", tech: "#777", audit: "#999",
}

export default function LogViewer({ logs, showLogAnalysis }) {
  if (!logs) return null
  return (
    <div className="ms-logviewer">
      {!showLogAnalysis && (
        <div className="ms-logviewer__no-analysis">
          ⚡ NO GUIDED ANALYSIS AT YOUR RANK — READ THE LOGS YOURSELF
        </div>
      )}
      <div className="ms-logviewer__chrome">
        <div className="ms-logviewer__dot" style={{ background: "#ff5f56" }} />
        <div className="ms-logviewer__dot" style={{ background: "#ffbd2e" }} />
        <div className="ms-logviewer__dot" style={{ background: "#27c93f" }} />
        <span className="ms-logviewer__filename">system.log</span>
      </div>
      <div className="ms-logviewer__body">
        {logs.map((log, i) => (
          <div key={i} className="ms-log-row">
            <span className="ms-log-time">{log.time}</span>
            <span className="ms-log-level" style={{ color: LEVEL_COLORS[log.level] || "#666" }}>
              [{log.level}]
            </span>
            <span className="ms-log-msg">{log.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}