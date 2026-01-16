"use client";

import { useDiagnostics } from "./diagnostics-context";

export default function DiagnosticsPanel({ title }: { title: string }) {
  const { diagnostics, clearDiagnostics } = useDiagnostics();

  return (
    <div className="panel">
      <div className="section-title">{title}</div>
      {diagnostics.length === 0 ? (
        <p className="muted">No diagnostics yet.</p>
      ) : (
        <ul>
          {diagnostics.map((item) => (
            <li key={item.id}>
              <strong>[{item.level}]</strong> {item.scope}: {item.message}
            </li>
          ))}
        </ul>
      )}
      {diagnostics.length > 0 ? (
        <button type="button" onClick={clearDiagnostics}>
          Clear diagnostics
        </button>
      ) : null}
    </div>
  );
}
