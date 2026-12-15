"use client";

import { useState } from "react";

export function JobPick({ sectors }: { sectors: string[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <fieldset className="job-picks">
      <legend>Choose your sectors</legend>
      <p className="muted">{picked.length} selected</p>
      {sectors.map((sector) => {
        const checked = picked.includes(sector);
        return (
          <label key={sector}>
            <input
              type="checkbox"
              name="sectors"
              value={sector}
              checked={checked}
              onChange={(event) => {
                const on = event.target.checked;
                setPicked((current) => on ? [...current, sector] : current.filter((item) => item !== sector));
              }}
            />
            <span>{sector}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
