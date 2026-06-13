"use client";

import { useState, useEffect } from "react";

interface Control {
  key: string;
  type: string;
  disabled: boolean;
}

interface LogEntry {
  id: number;
  createdAt: string;
  type: string;
  page: number;
  controlKey: string | null;
}

export function AdminContent() {
  const [controls, setControls] = useState<Control[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedKey, setSelectedKey] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/controls")
      .then((r) => r.json() as Promise<Control[]>)
      .then((list) => {
        if (cancelled) return;
        setControls(list);
        setSelectedKey((prev) =>
          list.find((c) => c.key === prev)?.key ?? list[0]?.key ?? "",
        );
      });

    fetch("/api/logs")
      .then((r) => r.json() as Promise<LogEntry[]>)
      .then((data) => {
        if (cancelled) return;
        setLogs(data);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggle() {
    if (!selectedKey) return;
    await fetch("/api/controls/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: selectedKey }),
    });

    const [controlsRes, logsRes] = await Promise.all([
      fetch("/api/controls"),
      fetch("/api/logs"),
    ]);

    if (controlsRes.ok) {
      const list: Control[] = await controlsRes.json();
      setControls(list);
    }
    if (logsRes.ok) {
      setLogs(await logsRes.json());
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="text-sm text-[var(--color-muted)] mb-1 block">
            Control
          </label>
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          >
            {controls.map((c) => (
              <option key={c.key} value={c.key}>
                {c.key} ({c.disabled ? "disabled" : "enabled"})
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleToggle}
          disabled={!selectedKey}
          className="h-11 px-5 rounded-[6px] border border-[var(--color-accent)] text-[var(--color-accent)] text-sm font-medium bg-transparent hover:bg-[var(--color-accent)]/10 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg)] disabled:text-[var(--color-muted)] disabled:border-[var(--color-border)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          Toggle
        </button>
      </div>

      <div>
        <h2 className="text-sm font-medium text-[var(--color-muted)] mb-3">
          Event log
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] italic">No events yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--color-muted)] border-b border-[var(--color-border)]">
                  <th className="text-left font-medium py-2 pr-3">ID</th>
                  <th className="text-left font-medium py-2 pr-3">Time</th>
                  <th className="text-left font-medium py-2 pr-3">Type</th>
                  <th className="text-left font-medium py-2 pr-3">Page</th>
                  <th className="text-left font-medium py-2">Control</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-[var(--color-border)] last:border-0"
                  >
                    <td className="py-2 pr-3 text-[var(--color-muted)]">{log.id}</td>
                    <td className="py-2 pr-3 text-[var(--color-muted)] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-2 pr-3">{log.type}</td>
                    <td className="py-2 pr-3">{log.page}</td>
                    <td className="py-2">{log.controlKey ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
