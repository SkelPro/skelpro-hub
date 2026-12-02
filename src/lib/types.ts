export type Visibility = "public" | "private";

/** One branch of a template, as the indexer records it. */
export interface BranchInfo {
  branch: string;
  /** Commit the template was read at. Pinned URLs use it. */
  commitSha: string;
  /** Git blob SHA of the template file. Used to hide branches where the file didn't change. */
  blobSha: string;
  description: string;
  version?: string;
  variables: string[];
  agentsPresent: boolean;
  updatedAt: string;
}

/**
 * What the hub keeps about a template. Never the template itself: the bytes
 * stay in the owner's GitHub repo and are fetched by commit SHA.
 */
export interface TemplateEntry {
  owner: string;
  name: string;
  visibility: Visibility;
  /** The GitHub repo holding the template. Any repo; SKeletons is only the suggested default. */
  repo: string;
  /** Path inside the repo, e.g. templates/node-api.json. */
  path: string;
  defaultBranch: string;
  /** Default branch first, then branches where the file differs from it. */
  branches: BranchInfo[];
}

export interface OwnerSummary {
  login: string;
  publicCount: number;
  privateCount: number;
}

/** Shape of a SkelPro v1/v2 template, only as far as the hub needs it. */
export interface TemplateDoc {
  skelpro?: number;
  name?: string;
  version?: string;
  description?: string;
  variables?: Record<string, VariableSpec>;
  files?: Record<string, unknown>;
  layout?: Record<string, { purpose?: string; naming?: string; required?: boolean; $when?: string }>;
  rules?: Array<Record<string, unknown> & { id: string; severity?: string }>;
  agents?: { instructions?: string; pointerFiles?: string[] };
}

export interface VariableSpec {
  type?: string;
  default?: unknown;
  description?: string;
  pattern?: string;
  enum?: unknown[];
  choices?: unknown[];
  options?: unknown[];
}
