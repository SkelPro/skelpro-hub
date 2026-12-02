"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

export function CopyField({ label, value, dark = false, hint }: { label: string; value: string; dark?: boolean; hint?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {}
  };
  return (
    <div className={`field ${dark ? "field--dark" : ""}`}>
      <span className="field__label">{label}</span>
      <div className="field__row">
        <code className="field__value" tabIndex={0}>
          {value}
        </code>
        <button
          type="button"
          className="field__copy"
          onClick={copy}
          data-done={done}
          aria-label={done ? "Copied" : `Copy ${label}`}
          title={done ? "Copied" : "Copy"}
        >
          {done ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
