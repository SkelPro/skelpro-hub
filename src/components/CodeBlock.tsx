"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

/** Splits a shell line into command and trailing "# comment" so comments can be dimmed. */
function shellLine(line: string, i: number) {
  if (line.trimStart().startsWith("#")) {
    return (
      <span key={i} className="c">
        {line}
        {"\n"}
      </span>
    );
  }
  const at = line.search(/\s#\s/);
  const cmd = at === -1 ? line : line.slice(0, at);
  const note = at === -1 ? "" : line.slice(at);
  return (
    <span key={i}>
      {cmd && <span className="p">$ </span>}
      {cmd}
      {note && <span className="c">{note}</span>}
      {"\n"}
    </span>
  );
}

export function CodeBlock({ code, lang = "sh", title }: { code: string; lang?: "sh" | "json" | "text"; title?: string }) {
  const [done, setDone] = useState(false);
  const text = code.replace(/^\n+|\s+$/g, "");
  const copyText = lang === "sh" ? text.split("\n").filter((l) => !l.trimStart().startsWith("#")).map((l) => l.replace(/\s#\s.*$/, "")).join("\n") : text;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {}
  };

  return (
    <div className="codeblock">
      <div className="codeblock__bar">
        <span>{title ?? (lang === "sh" ? "terminal" : lang)}</span>
        <button type="button" className="codeblock__copy" onClick={copy} aria-label={done ? "Copied" : "Copy code"} data-done={done}>
          {done ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
          {done ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{lang === "sh" ? text.split("\n").map(shellLine) : text}</code>
      </pre>
    </div>
  );
}
