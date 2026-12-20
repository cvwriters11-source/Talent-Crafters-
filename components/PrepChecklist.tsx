"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "tc-junior-checklist";

export function PrepChecklist({ items }: { items: string[] }) {
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setDone(items.map((_, index) => saved[index] === true));
    } catch {
      // Ignore a corrupted or blocked saved checklist.
    }
  }, [items]);

  function update(next: boolean[]) {
    setDone(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private browsing.
    }
  }

  const count = done.filter(Boolean).length;
  return (
    <div className="prep-checklist">
      <div className="prep-progress">
        <b>{count}/{items.length}</b>
        <span>Candidate preparation progress</span>
        <div className="sam-bar" aria-hidden="true"><span style={{ width: `${(count / items.length) * 100}%` }} /></div>
      </div>
      <ul>
        {items.map((item, index) => (
          <li key={item}>
            <label className="check">
              <input type="checkbox" checked={done[index]} onChange={(event) => update(done.map((value, i) => (i === index ? event.target.checked : value)))} />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="btn small ghost" onClick={() => update(items.map(() => false))} disabled={count === 0}>Reset checklist</button>
    </div>
  );
}
