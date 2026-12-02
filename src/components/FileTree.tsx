import type { TreeNode } from "@/lib/template";

function Nodes({ nodes }: { nodes: TreeNode[] }) {
  return (
    <ul>
      {nodes.map((n, i) => (
        <li key={`${n.name}-${i}`}>
          <span className={n.kind}>
            {n.name}
            {n.kind === "dir" ? "/" : ""}
          </span>
          {n.when && <span className="when">if {n.when}</span>}
          {n.children && n.children.length > 0 && <Nodes nodes={n.children} />}
        </li>
      ))}
    </ul>
  );
}

/** The project's skeleton, drawn along a red spine. */
export function FileTree({ nodes }: { nodes: TreeNode[] }) {
  return (
    <div className="panel tree">
      <Nodes nodes={nodes} />
    </div>
  );
}
