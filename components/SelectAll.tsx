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

  const [publishing, setPublishing] = useState(false);

  function setAll(checked: boolean) {
    document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][form="${form}"]`).forEach((box) => {
      box.checked = checked;
    });
    setSelected(checked ? total : 0);
  }

  function toggle(checked: boolean) {
    if (!checked) return setAll(false);
    const target = document.getElementById(form) as HTMLFormElement | null;
    const publish = target?.querySelector<HTMLButtonElement>('button[name="decision"][value="publish"]');
    if (!target || !publish) return setAll(true);
    if (!window.confirm(`Publish all ${total} ${total === 1 ? "vacancy" : "vacancies"} on this page? Registered candidates will be emailed about new jobs.`)) return;
    setAll(true);
    setPublishing(true);
    target.requestSubmit(publish);
  }

  return (
    <label className="select-all">
      <input type="checkbox" checked={total > 0 && selected === total} onChange={(event) => toggle(event.target.checked)} disabled={total === 0 || publishing} />
      <span>{publishing ? `Publishing ${total}…` : selected > 0 ? `${selected} selected` : "Select all and publish"}</span>
    </label>
  );
}
