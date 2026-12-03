import type { TemplateDoc, VariableSpec } from "./types";

export interface TreeNode {
  name: string;
  kind: "file" | "dir";
  /** The $when condition, if the file or folder is conditional. */
  when?: string;
  children?: TreeNode[];
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/**
 * Turns a template's `files` into a tree. A string is a file, an object is a
 * folder, an object with `$content` is a conditional file, and keys may hold
 * nested paths like "src/routes/index.ts".
 */
/**
 * Reads a template file in either format, the same way the CLI does:
 * - v2 has "skelpro": 2 and keeps the tree under "files".
 * - v1 (anything without a "skelpro" key) is the file tree itself.
 * Returns undefined for JSON that can't be a template (an array, a string...).
 */
export function toTemplateDoc(x: unknown): TemplateDoc | undefined {
  if (typeof x !== "object" || x === null || Array.isArray(x)) return undefined;
  const obj = x as Record<string, unknown>;
  if ("skelpro" in obj) {
    return typeof obj.files === "object" && obj.files !== null ? (obj as TemplateDoc) : undefined;
  }
  return { files: obj };
}

export function fileTree(files: Record<string, unknown> | undefined): TreeNode[] {
  const root: TreeNode = { name: "", kind: "dir", children: [] };

  const dirIn = (parent: TreeNode, name: string, when?: string): TreeNode => {
    let d = parent.children!.find((c) => c.kind === "dir" && c.name === name);
    if (!d) {
      d = { name, kind: "dir", children: [], when };
      parent.children!.push(d);
    } else if (when && !d.when) d.when = when;
    return d;
  };

  const walk = (obj: Record<string, unknown>, parent: TreeNode) => {
    for (const [key, value] of Object.entries(obj)) {
      if (key === "$when") continue;
      const parts = key.split("/").filter(Boolean);
      const leaf = parts.pop();
      if (!leaf) continue;
      let at = parent;
      for (const p of parts) at = dirIn(at, p);

      if (typeof value === "string") {
        at.children!.push({ name: leaf, kind: "file" });
      } else if (isObject(value) && "$content" in value) {
        at.children!.push({ name: leaf, kind: "file", when: typeof value.$when === "string" ? value.$when : undefined });
      } else if (isObject(value)) {
        const d = dirIn(at, leaf, typeof value.$when === "string" ? value.$when : undefined);
        walk(value, d);
      }
    }
  };

  if (files) walk(files, root);

  const sort = (n: TreeNode) => {
    n.children?.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "dir" ? -1 : 1));
    n.children?.forEach(sort);
  };
  sort(root);
  return root.children!;
}

export function countFiles(nodes: TreeNode[]): number {
  return nodes.reduce((n, c) => n + (c.kind === "file" ? 1 : countFiles(c.children ?? [])), 0);
}

export interface VariableRow {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description?: string;
  choices?: string[];
}

export function variableRows(doc: TemplateDoc): VariableRow[] {
  return Object.entries(doc.variables ?? {}).map(([name, spec]: [string, VariableSpec]) => {
    const choices = spec.enum ?? spec.choices ?? spec.options;
    return {
      name,
      type: spec.type ?? "string",
      required: spec.default === undefined,
      defaultValue: spec.default === undefined ? undefined : JSON.stringify(spec.default),
      description: spec.description,
      choices: Array.isArray(choices) ? choices.map(String) : undefined,
    };
  });
}

export interface RuleRow {
  id: string;
  severity: string;
  summary: string;
  fix?: string;
}

export function ruleRows(doc: TemplateDoc): RuleRow[] {
  return (doc.rules ?? []).map((r) => {
    const s = (k: string) => (typeof r[k] === "string" ? (r[k] as string) : undefined);
    const except = Array.isArray(r.except) ? ` (except ${(r.except as string[]).join(", ")})` : "";
    let summary = "";
    if (s("mustNotImport")) summary = `${s("from")} must not import ${s("mustNotImport")}${except}`;
    else if (s("forbid")) summary = `No files matching ${s("forbid")}${except}`;
    else if (s("match")) summary = `Each ${s("match")} needs ${s("expect")}`;
    return { id: r.id, severity: r.severity ?? "error", summary, fix: s("fix") };
  });
}
