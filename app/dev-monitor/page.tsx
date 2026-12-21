"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const QUICK_ROUTES = [
  { label: "Home", path: "/" },
  { label: "Jobs", path: "/jobs" },
  { label: "Login", path: "/login" },
  { label: "Interview coaching", path: "/interview-coaching" },
  { label: "Junior guide", path: "/interview-coaching/junior-guide" },
] as const;

type ProbeState = "checking" | "online" | "offline";

export default function DevMonitorPage() {
  const [path, setPath] = useState("/");
  const [probe, setProbe] = useState<ProbeState>("checking");
  const [lastCheck, setLastCheck] = useState<string>("");

  const probeServer = useCallback(async () => {
    setProbe("checking");
    try {
      const res = await fetch(path, { method: "HEAD", cache: "no-store" });
      setProbe(res.ok || res.status === 405 ? "online" : "offline");
    } catch {
      setProbe("offline");
    }
    setLastCheck(new Date().toLocaleTimeString());
  }, [path]);

  useEffect(() => {
    void probeServer();
    const id = window.setInterval(() => void probeServer(), 15000);
    return () => window.clearInterval(id);
  }, [probeServer]);

  const targets = useMemo(
    () => [
      {
        label: "Local (this server)",
        url: typeof window !== "undefined" ? window.location.origin : "http://localhost:3001",
        note: "What you are previewing now",
      },
      { label: "Production", url: "https://talentcrafters.co.za", note: "Live site" },
      { label: "Vercel", url: "https://talent-crafters.vercel.app", note: "Hosted deploy" },
    ],
    [],
  );

  return (
    <div className="dm-root">
      <style>{monitorStyles}</style>
      <header className="dm-header">
        <div className="dm-brand">
          <div className="dm-logo" aria-hidden>
            TC
          </div>
          <div>
            <p className="dm-kicker">Talent Crafters · workspace</p>
            <h1>Live app monitor</h1>
            <p className="dm-sub">
              Watch pages render while you edit — pick a route and see it update instantly.
            </p>
          </div>
        </div>
        <div className="dm-status">
          <span className={`dm-pill dm-pill--${probe}`}>
            {probe === "checking" ? "Checking…" : probe === "online" ? "Server online" : "Server unreachable"}
          </span>
          {lastCheck ? <span className="dm-muted">Last check {lastCheck}</span> : null}
          <button type="button" className="dm-btn dm-btn--ghost" onClick={() => void probeServer()}>
            Refresh status
          </button>
        </div>
      </header>

      <div className="dm-shell">
        <aside className="dm-side">
          <section>
            <h2>Quick routes</h2>
            <div className="dm-chips">
              {QUICK_ROUTES.map((route) => (
                <button
                  key={route.path}
                  type="button"
                  className={`dm-chip${path === route.path ? " dm-chip--on" : ""}`}
                  onClick={() => setPath(route.path)}
                >
                  {route.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2>Deploy targets</h2>
            <ul className="dm-targets">
              {targets.map((t) => (
                <li key={t.url}>
                  <strong>{t.label}</strong>
                  <span className="dm-muted">{t.note}</span>
                  <a href={t.url} target="_blank" rel="noopener noreferrer">
                    {t.url}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Current path</h2>
            <code className="dm-path">{path}</code>
            <a className="dm-btn dm-btn--primary" href={path} target="_blank" rel="noopener noreferrer">
              Open in new tab
            </a>
          </section>
        </aside>

        <main className="dm-stage">
          <div className="dm-stage-bar">
            <span className="dm-muted">Preview</span>
            <span className="dm-path dm-path--inline">{path}</span>
          </div>
          <iframe
            key={path}
            title="Talent Crafters live preview"
            src={path}
            className="dm-frame"
          />
        </main>
      </div>
    </div>
  );
}

const monitorStyles = `
.dm-root { min-height: 100vh; display: flex; flex-direction: column; background: var(--paper); }
.dm-header {
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem;
  padding: 1.25rem 1.5rem 1rem; border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(12, 110, 116, 0.18), transparent);
}
.dm-brand { display: flex; gap: 1rem; align-items: center; }
.dm-logo {
  width: 3rem; height: 3rem; border-radius: 0.85rem; display: grid; place-items: center;
  font-weight: 700; color: white; background: linear-gradient(135deg, #0c6e74, #1aa7a8);
}
.dm-kicker { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.12em; color: var(--gold); margin: 0 0 0.2rem; }
.dm-sub { margin-top: 0.35rem; color: rgba(232,244,244,0.72); max-width: 36rem; }
.dm-status { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
.dm-pill { font-size: 0.78rem; font-weight: 600; padding: 0.35rem 0.65rem; border-radius: 999px; border: 1px solid var(--line); }
.dm-pill--online { background: rgba(26, 167, 168, 0.2); border-color: #1aa7a8; color: #bff7f4; }
.dm-pill--offline { background: rgba(220, 80, 80, 0.15); border-color: rgba(255,120,120,0.45); color: #ffd4d4; }
.dm-pill--checking { background: rgba(232,244,244,0.08); color: var(--ink); }
.dm-muted { font-size: 0.82rem; color: rgba(232,244,244,0.55); }
.dm-shell { flex: 1; display: grid; grid-template-columns: minmax(240px, 300px) minmax(0, 1fr); min-height: 0; }
.dm-side { padding: 1.1rem 1.2rem; border-right: 1px solid var(--line); overflow: auto; display: flex; flex-direction: column; gap: 1.25rem; }
.dm-side h2 { font-size: 0.95rem; margin: 0 0 0.55rem; color: #dff6f5; font-family: var(--sans); letter-spacing: 0.02em; }
.dm-chips { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.dm-chip {
  border: 1px solid var(--line); background: var(--card); color: var(--ink); padding: 0.4rem 0.7rem;
  border-radius: 999px; cursor: pointer; font-size: 0.85rem;
}
.dm-chip--on { background: #0c6e74; border-color: #1aa7a8; color: white; }
.dm-targets { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.75rem; }
.dm-targets a { display: block; font-size: 0.82rem; color: var(--gold); word-break: break-all; margin-top: 0.15rem; }
.dm-path {
  display: block; margin: 0.5rem 0 0.75rem; padding: 0.45rem 0.55rem; border-radius: 0.45rem;
  background: #06262e; border: 1px solid var(--line); font-size: 0.82rem;
}
.dm-path--inline { display: inline; margin: 0 0 0 0.5rem; padding: 0.2rem 0.45rem; }
.dm-btn {
  display: inline-flex; align-items: center; justify-content: center; border-radius: 0.5rem;
  padding: 0.45rem 0.85rem; border: 1px solid transparent; cursor: pointer; text-decoration: none; font-size: 0.86rem;
}
.dm-btn--primary { background: #0c6e74; border-color: #1aa7a8; color: white; }
.dm-btn--ghost { background: transparent; border-color: var(--line); color: var(--ink); }
.dm-stage { display: flex; flex-direction: column; min-height: 0; background: #031820; }
.dm-stage-bar { padding: 0.55rem 0.85rem; border-bottom: 1px solid var(--line); font-size: 0.82rem; }
.dm-frame { flex: 1; width: 100%; border: none; background: white; min-height: 65vh; }
@media (max-width: 900px) {
  .dm-shell { grid-template-columns: 1fr; }
  .dm-side { border-right: none; border-bottom: 1px solid var(--line); max-height: 40vh; }
}
`;