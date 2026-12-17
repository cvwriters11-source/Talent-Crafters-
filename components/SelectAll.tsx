"use client";

import { useEffect, useState } from "react";

export function SelectAll({ form }: { form: string }) {
  const [selected, setSelected] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const boxes = () => [...document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][form="${form}"]`)];
    const update = () => {
      const all = boxes();
      setTotal(all.length);
      setSelected(all.filter((box) => box.checked).length);
    };
    update();
    document.addEventListener("change", update);
    return () => document.removeEventListener("change", update);
  }, [form]);

  function toggle(checked: boolean) {
    document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][form="${form}"]`).forEach((box) => {
      box.checked = checked;
    });
    setSelected(checked ? total : 0);
  }

  return (
    <label className="select-all">
      <input type="checkbox" checked={total > 0 && selected === total} onChange={(event) => toggle(event.target.checked)} disabled={total === 0} />
      <span>{selected > 0 ? `${selected} selected` : "Select all on this page"}</span>
    </label>
  );
}
