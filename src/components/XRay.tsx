import type { CSSProperties } from "react";
import type { TreeNode } from "@/lib/template";

interface Line {
  name: string;
  kind: "file" | "dir";
  depth: number;
  when?: string;
}

/** Flattens the top of a file tree into at most `max` lines. */
function flatten(nodes: TreeNode[], max: number, maxDepth = 2): Line[] {
  const out: Line[] = [];
  const walk = (list: TreeNode[], depth: number) => {
    for (const n of list) {
      if (out.length >= max) return;
      out.push({ name: n.kind === "dir" ? `${n.name}/` : n.name, kind: n.kind, depth, when: n.when });
      if (n.children && depth + 1 < maxDepth) walk(n.children, depth + 1);
    }
  };
  walk(nodes, 0);
  return out;
}

/** A dark "x-ray" of a real template: its file tree along a red spine. */
export function XRay({ title, tree, command }: { title: string; tree: TreeNode[]; command: string }) {
  const lines = flatten(tree, 12);
  return (
    <figure className="xray" style={{ margin: 0 }} aria-label={`File tree of ${title}`}>
      <div className="xray__bar">
        <span className="xray__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {title}
        <span className="xray__badge">x-ray</span>
      </div>
      <div className="xray__body">
        {lines.map((l, i) => (
          <div key={i} className={`xray__line xray__line--${l.kind}`} style={{ "--depth": l.depth } as CSSProperties}>
            {l.name}
            {l.when && <span className="xray__when">if {l.when}</span>}
          </div>
        ))}
      </div>
      <figcaption className="xray__foot">
        <span className="red">$</span>
        {command}
      </figcaption>
    </figure>
  );
}
