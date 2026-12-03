import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { DocsNav, type DocsGroup } from "@/components/DocsNav";
import { SkullMark } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Docs",
  description: "Install SkelPro, create projects from templates, publish templates to the Hub, and set SkelPro up for coding agents.",
};

/*
 * Writing conventions for this page (Google Technical Writing One and Two):
 * - One term per concept: "template", never "skeleton" (the Hub's nickname, defined once).
 * - Define each new term on first use.
 * - Introduce every list, table and code block with a sentence.
 * - Task sections get task headings ("Check a project's structure"); reference sections get noun headings.
 * - Show real output after commands, so readers know what success looks like.
 * - Output samples below were captured from skelpro 1.5.3.
 */

const REPO = "https://github.com/SkelPro/skelpro";
const TEMPLATE_REF = `${REPO}/blob/main/docs/templates.md`;
const AGENTS_REF = `${REPO}/blob/main/docs/mcp.md`;

const GROUPS: DocsGroup[] = [
  {
    title: "Getting started",
    items: [
      { id: "introduction", label: "What SkelPro does" },
      { id: "audience", label: "Who this guide is for" },
      { id: "install", label: "Install SkelPro" },
      { id: "quick-start", label: "Create your first project" },
    ],
  },
  {
    title: "The Hub",
    items: [
      { id: "hub-use", label: "Use a Hub template" },
      { id: "hub-publish", label: "Publish your templates" },
    ],
  },
  {
    title: "Templates",
    items: [
      { id: "template-format", label: "Write a template" },
      { id: "variables", label: "Add variables" },
      { id: "agent-ready", label: "Make it agent-ready" },
    ],
  },
  {
    title: "Projects",
    items: [
      { id: "check", label: "Check structure" },
      { id: "update", label: "Update a project" },
      { id: "modules", label: "Add a module" },
    ],
  },
  {
    title: "AI agents",
    items: [
      { id: "agent-skill", label: "Install the Agent Skill" },
      { id: "mcp", label: "Connect over MCP" },
      { id: "worktrees", label: "Give agents worktrees" },
    ],
  },
  {
    title: "Reference",
    items: [
      { id: "commands", label: "Commands" },
      { id: "json-output", label: "JSON output and exit codes" },
      { id: "glossary", label: "Glossary" },
    ],
  },
];

const COMMANDS: [string, string][] = [
  ["skelpro launch", "Opens the interactive menu. Needs a terminal."],
  ["skelpro list", "Lists the templates SkelPro can find."],
  ["skelpro create <project> <template>", "Creates a project from a template name, file or URL."],
  ["skelpro save <name> <path>", "Saves an existing project as a template."],
  ["skelpro info <template>", "Shows a template's name, description, variables and files."],
  ["skelpro init-agents [path]", "Adds AGENTS.md, CLAUDE.md and .skelpro.json to an existing project."],
  ["skelpro check [path]", "Compares a project with its layout and rules."],
  ["skelpro update [path]", "Updates a project to its template's latest version and keeps your changes."],
  ["skelpro install-hooks [path]", "Runs check automatically in Claude Code, before commits and in GitHub Actions."],
  ["skelpro install-skill", "Installs the Agent Skill."],
  ["skelpro mcp", "Starts the MCP server."],
  ["skelpro agents spawn | list | cleanup", "Creates, lists and removes worktrees for coding agents."],
];

const VARIABLE_TYPES: [string, string, string][] = [
  ["string", '{ "type": "string", "pattern": "^[a-z0-9-]+$" }', "The pattern is optional."],
  ["number", '{ "type": "number", "default": 3000 }', ""],
  ["boolean", '{ "type": "boolean", "default": true }', "Accepts true/false, yes/no and 1/0."],
  ["enum", '{ "type": "enum", "options": ["none", "postgres"] }', "The value must be one of the options."],
];

const CASES: [string, string][] = [
  ["{{kebab projectName}}", "my-api"],
  ["{{snake projectName}}", "my_api"],
  ["{{camel projectName}}", "myApi"],
  ["{{pascal projectName}}", "MyApi"],
  ["{{upper projectName}}", "MY_API"],
];

const MCP_TOOLS: [string, string][] = [
  ["list_templates", "The name, description, origin and variables of each template."],
  ["describe_template", "A template's variables, files, layout, rules and AGENTS.md."],
  ["scaffold_project", "The files a project would contain. Set dryRun to false to write them."],
  ["check_structure", "The same report as skelpro check, plus a passed flag."],
  ["update_project", "The change to each file and any conflicts. Set dryRun to false to apply them."],
  ["save_template", "The template's path and file count, and each skipped path with the reason."],
];

const GLOSSARY: [string, string][] = [
  ["Template", "A JSON file that describes a project's folders and files. The Hub also calls templates skeletons."],
  ["v1 template", "A plain file tree that SkelPro copies exactly."],
  ["v2 template", 'A template with "skelpro": 2. It adds a name, a description, variables and optional files.'],
  ["Variable", "A value a v2 template asks for, such as a port number. It replaces {{placeholders}} in files and file names."],
  ["Layout", "The part of a v2 template that says what each folder is for."],
  [".skelpro.json", "A file in each new project that records its template, variable values, layout and rules."],
  ["AGENTS.md", "A Markdown file that coding agents read for a project's conventions."],
  ["Agent Skill", "A short set of instructions that tells a coding agent when to use a tool."],
  ["MCP", "Model Context Protocol: a standard way for AI apps to call tools on your machine."],
  ["Worktree", "A second working folder for the same Git repository, checked out on its own branch."],
  ["Hub", "This site. It indexes templates that developers keep in their own GitHub repos."],
];

const TEMPLATE_JSON = `{
  "$schema": "https://raw.githubusercontent.com/SkelPro/skelpro/main/schema/template-v2.json",
  "skelpro": 2,
  "name": "node-api",
  "description": "Express API with TypeScript, Vitest and Docker",
  "variables": {
    "projectName": { "type": "string", "pattern": "^[a-z0-9-]+$" },
    "port": { "type": "number", "default": 3000 },
    "includeDocker": { "type": "boolean", "default": true },
    "database": { "type": "enum", "options": ["none", "postgres", "sqlite"], "default": "none" }
  },
  "files": {
    "package.json": "{ \\"name\\": \\"{{projectName}}\\" }",
    "src": {
      "server.ts": "app.listen({{port}});",
      "{{pascal projectName}}Service.ts": "export class {{pascal projectName}}Service {}"
    },
    "Dockerfile": { "$when": "includeDocker", "$content": "FROM node:22-alpine\\n" },
    "src/db": { "$when": "database != 'none'", "client.ts": "// {{database}} client" }
  }
}`;

function Section({ id, eyebrow, title, children }: { id: string; eyebrow?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="doc">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="doc__title">
        <a href={`#${id}`} className="doc__anchor" aria-label={`Link to ${title}`}>
          #
        </a>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Table({ head, rows, mono = true }: { head: string[]; rows: string[][]; mono?: boolean }) {
  return (
    <div className="panel table-wrap">
      <table className="table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((cell, i) => (
                <td key={i}>{i === 0 && mono ? <code>{cell}</code> : cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DocsPage() {
  return (
    <>
      <section className="page-head docs-head">
        <div className="wrap">
          <span className="eyebrow">Documentation</span>
          <h1 className="page-title">SkelPro docs</h1>
          <p className="page-lede">
            This guide shows you how to create projects from templates, share templates on the Hub, and let coding agents use SkelPro.
            For every option, see the{" "}
            <a className="link" href={TEMPLATE_REF}>
              full reference on GitHub
            </a>
            .
          </p>
          <div className="docs-head__cards">
            <a href="#quick-start" className="docs-card">
              <strong>Create your first project</strong>
              <span>Takes about a minute</span>
            </a>
            <a href="#hub-use" className="docs-card">
              <strong>Use a Hub template</strong>
              <span>Start from someone else&rsquo;s template</span>
            </a>
            <a href="#agent-skill" className="docs-card">
              <strong>Set up coding agents</strong>
              <span>Claude Code, Codex, Cursor, Copilot</span>
            </a>
          </div>
        </div>
      </section>

      <div className="wrap docs">
        <aside className="docs__aside">
          <DocsNav groups={GROUPS} />
        </aside>

        <article className="docs__main">
          {/* ── Getting started ─────────────────────────── */}
          <Section id="introduction" eyebrow="Getting started" title="What SkelPro does">
            <p>
              SkelPro is a command-line tool that creates projects from templates. A <strong>template</strong> is a JSON file that
              describes a project&rsquo;s folders and files. SkelPro reads the template and writes those files for you.
            </p>
            <p>SkelPro helps in two ways:</p>
            <ul className="doc__list">
              <li>
                <strong>You</strong> skip the same setup steps each time you start a project.
              </li>
              <li>
                <strong>Your coding agent</strong> builds new code from a template your team approved. It doesn&rsquo;t write
                dozens of files from memory.
              </li>
            </ul>
            <p>
              The Hub calls templates <em>skeletons</em>. Both words mean the same thing. This guide uses <em>template</em>.
            </p>
          </Section>

          <Section id="audience" title="Who this guide is for">
            <p>This guide is for developers who want to create projects from templates or share their own. You should know how to:</p>
            <ul className="doc__list">
              <li>run commands in a terminal.</li>
              <li>install packages with npm.</li>
              <li>use Git and GitHub, if you plan to publish templates or use worktrees.</li>
            </ul>
            <p>
              The AI agents sections also assume that you use a coding agent, such as Claude Code, Codex, Cursor or GitHub Copilot.
              Unfamiliar terms are defined in the <a className="link" href="#glossary">glossary</a>.
            </p>
          </Section>

          <Section id="install" title="Install SkelPro">
            <p>SkelPro needs Node.js 20.19 or later, 22.12 or later, or 23 or later.</p>
            <p>To install SkelPro and confirm that it works, run these commands:</p>
            <CodeBlock code={`npm install -g skelpro\nskelpro --version`} />
            <p className="muted small">
              To run SkelPro without installing it, put <code>npx</code> before any command, such as <code>npx skelpro list</code>.
            </p>
          </Section>

          <Section id="quick-start" title="Create your first project">
            <p>The following steps turn a project you already have into a template, then create a new project from that template.</p>
            <ol className="doc__steps">
              <li>
                <h3>Save a project as a template</h3>
                <p>
                  Run <code>skelpro save</code> with a name for the template and the path to the project:
                </p>
                <CodeBlock code={`skelpro save my-template ./my-project`} />
                <p>SkelPro writes the template to a JSON file and prints:</p>
                <CodeBlock lang="text" title="output" code={`DONE  Template created and saved to my-template.json`} />
                <p>
                  SkelPro skips files listed in your <code>.gitignore</code>. It also skips <code>node_modules</code>, <code>.git</code>
                  , <code>.env</code> files, keys and build folders, and lists each skipped file.
                </p>
              </li>
              <li>
                <h3>Look inside the template</h3>
                <p>
                  To see which files and variables the template contains, run <code>skelpro info</code>:
                </p>
                <CodeBlock code={`skelpro info ./my-template.json`} />
                <CodeBlock
                  lang="text"
                  title="output"
                  code={`./my-template.json (template v1)

Variables: none

Files (2)
  package.json
  src/index.js`}
                />
              </li>
              <li>
                <h3>Create a project from the template</h3>
                <p>
                  Run <code>skelpro create</code> with a name for the new project and the template file:
                </p>
                <CodeBlock code={`skelpro create my-new-app ./my-template.json`} />
                <p>SkelPro creates the project and tells you what to do next:</p>
                <CodeBlock
                  lang="text"
                  title="output"
                  code={`DONE  Created my-new-app: 2 file(s).

Next steps:
  - cd my-new-app
  - npm install`}
                />
                <p>
                  A template can also come from a URL, such as a raw GitHub link:
                </p>
                <CodeBlock code={`skelpro create my-new-app https://raw.githubusercontent.com/user/repo/main/template.json`} />
              </li>
            </ol>
            <p className="muted small">
              To browse actions in a menu instead, run <code>skelpro launch</code>.
            </p>
          </Section>

          {/* ── Hub ─────────────────────────────────────── */}
          <Section id="hub-use" eyebrow="The Hub" title="Use a Hub template">
            <p>
              The <strong>Hub</strong> is this site. It lists templates that developers keep in their own GitHub repos. You can browse
              them on the{" "}
              <Link className="link" href="/search">
                templates page
              </Link>
              .
            </p>
            <p>To create a project from a public Hub template:</p>
            <ol className="doc__list">
              <li>Open the template&rsquo;s page.</li>
              <li>
                Copy the <strong>Command</strong>. It uses the template&rsquo;s pinned URL, which points to one commit, so the
                template can&rsquo;t change after you review it.
              </li>
              <li>Run the command in your terminal.</li>
            </ol>
            <p>The copied command looks like this:</p>
            <CodeBlock code={`npx -y skelpro create my-app https://raw.githubusercontent.com/<owner>/<repo>/<commit>/templates/<name>.json`} />
            <div className="notice">
              <span className="notice__title">
                <SkullMark size={18} /> Coming soon
              </span>
              <p>
                The following commands aren&rsquo;t in SkelPro yet: <code>skelpro search</code> to find templates from the terminal,
                short names such as <code>@skelpro/node-api</code>, and <code>skelpro unlock</code> for private templates. Until{" "}
                <code>unlock</code> is released, private templates can&rsquo;t be downloaded from the Hub.
              </p>
            </div>
          </Section>

          <Section id="hub-publish" title="Publish your templates">
            <p>The Hub doesn&rsquo;t store your templates. Your templates stay in your GitHub repos, and the Hub links to them. To publish:</p>
            <ol className="doc__steps">
              <li>
                <h3>Sign in and choose a repo</h3>
                <p>
                  Select <strong>Continue with GitHub</strong> on the{" "}
                  <Link className="link" href="/signin">
                    sign-in page
                  </Link>
                  . Then select <strong>Choose a repo</strong> and pick the repo that holds your templates. Any repo and any name work.
                  If you don&rsquo;t have a repo yet, select <strong>Create a new repo</strong> first.
                </p>
                <p>
                  The repo&rsquo;s GitHub visibility decides who sees a template: templates in a public repo are public, and templates in
                  a private repo stay private. If you choose more than one repo, give each template a name you haven&rsquo;t used in
                  the other repos.
                </p>
              </li>
              <li>
                <h3>Push templates to the repo</h3>
                <p>
                  Put each template file in the repo&rsquo;s <code>templates/</code> folder and push. The Hub indexes every push.
                </p>
                <p>
                  A branch becomes a <strong>variant</strong> of a template when the branch changes that template. Each variant has
                  its own link.
                </p>
              </li>
              <li>
                <h3>Share your profile link</h3>
                <p>
                  Your templates appear at <code>/@your-github-name</code>.
                </p>
              </li>
            </ol>
          </Section>

          {/* ── Templates ───────────────────────────────── */}
          <Section id="template-format" eyebrow="Templates" title="Write a template">
            <p>SkelPro reads two template formats:</p>
            <ul className="doc__list">
              <li>
                <strong>v1</strong> is a plain file tree. SkelPro copies it exactly. <code>skelpro save</code> makes v1 templates
                unless you add variables.
              </li>
              <li>
                <strong>v2</strong> adds a name, a description, variables and optional files. A template is v2 when it contains{" "}
                <code>&quot;skelpro&quot;: 2</code>.
              </li>
            </ul>
            <p>The following v2 template creates a Node.js API. It asks for four variables and adds a Dockerfile only when asked to:</p>
            <CodeBlock lang="json" title="node-api.json" code={TEMPLATE_JSON} />
            <p>In the <code>files</code> object:</p>
            <ul className="doc__list">
              <li>A string value is a file. The string is the file&rsquo;s content.</li>
              <li>An object value is a folder.</li>
              <li>
                <code>$when</code> makes a file or folder optional. SkelPro creates it only when the condition is true.
              </li>
            </ul>
            <p>The following command creates a project from that template with a Postgres database:</p>
            <CodeBlock code={`skelpro create my-api ./node-api.json --var database=postgres`} />
            <p>
              The new project contains <code>my-api/src/MyApiService.ts</code>, a <code>Dockerfile</code> and{" "}
              <code>src/db/client.ts</code>.
            </p>
            <p className="muted small">
              For safety, a template can&rsquo;t write outside the project folder, and a template can&rsquo;t run code.
            </p>
          </Section>

          <Section id="variables" title="Add variables">
            <p>
              A <strong>variable</strong> is a value that a v2 template asks for, such as a port number. Each variable has one of the
              following types:
            </p>
            <Table head={["Type", "Definition", "Notes"]} rows={VARIABLE_TYPES.map(([t, d, n]) => [t, d, n])} />
            <p>
              A variable without a <code>default</code> is required. Three variables are always available without being declared:{" "}
              <code>projectName</code>, <code>year</code> and <code>date</code>.
            </p>
            <p>
              Write <code>{"{{name}}"}</code> to insert a variable&rsquo;s value. Placeholders work in file contents and in file
              names. To change the value&rsquo;s case, add a helper before the name. The following table shows each helper with
              the project name <code>my-api</code>:
            </p>
            <Table head={["Placeholder", "Result"]} rows={CASES.map(([p, v]) => [p, v])} />
            <p>The following commands show the common ways to pass variables:</p>
            <CodeBlock
              code={`skelpro info ./node-api.json                                     # list the variables
skelpro create my-api ./node-api.json --var port=8080           # prompt for any that are missing
skelpro create my-api ./node-api.json --vars answers.json --yes # never prompt, for CI and agents`}
            />
            <p>To turn an existing project into a v2 template, name the values that should become variables:</p>
            <CodeBlock code={`skelpro save node-api ./my-api --var projectName=my-api`} />
            <p>
              SkelPro replaces <code>my-api</code> and its variants, such as <code>MyApi</code>, with{" "}
              <code>{"{{projectName}}"}</code>. SkelPro lists every replacement so you can check each one.
            </p>
          </Section>

          <Section id="agent-ready" title="Make a template agent-ready">
            <p>A v2 template can include three optional sections for coding agents:</p>
            <ul className="doc__list">
              <li>
                <code>layout</code> says what each folder is for.
              </li>
              <li>
                <code>rules</code> sets structure rules, such as &ldquo;every service needs a test&rdquo;.
              </li>
              <li>
                <code>agents</code> holds instructions for coding agents.
              </li>
            </ul>
            <p>Each project created from an agent-ready template starts with these three files:</p>
            <div className="file-cards">
              <div className="file-card">
                <code>AGENTS.md</code>
                <span>Instructions for coding agents, plus a generated list of what each folder is for.</span>
              </div>
              <div className="file-card">
                <code>CLAUDE.md</code>
                <span>Imports AGENTS.md, because Claude Code reads CLAUDE.md instead.</span>
              </div>
              <div className="file-card">
                <code>.skelpro.json</code>
                <span>Records the template, the variable values, and the layout and rules.</span>
              </div>
            </div>
            <p>
              To create an agent-ready template in one step, add <code>--infer-layout</code> to <code>skelpro save</code>.
            </p>
            <p>
              To add the same three files to a project that SkelPro didn&rsquo;t create, run <code>skelpro init-agents</code> in the
              project folder:
            </p>
            <CodeBlock code={`skelpro init-agents`} />
            <CodeBlock
              lang="text"
              title="output"
              code={`Setting up /path/to/my-new-app for coding agents:
  create  AGENTS.md
  create  CLAUDE.md
  create  .skelpro.json

Next: replace the TODOs in AGENTS.md and .skelpro.json with what each folder is for, then commit.`}
            />
            <p className="muted small">
              <code>init-agents</code> never overwrites an existing <code>AGENTS.md</code>.
            </p>
          </Section>

          {/* ── Projects ────────────────────────────────── */}
          <Section id="check" eyebrow="Projects" title="Check a project's structure">
            <p>
              <code>skelpro check</code> compares a project with the layout and rules in its <code>.skelpro.json</code>. The check
              reports problems such as missing folders, forbidden files, missing tests and folders that aren&rsquo;t in the layout.
            </p>
            <p>To check the project in the current folder, run:</p>
            <CodeBlock code={`skelpro check`} />
            <p>
              The following output comes from a project with one unexplained folder, <code>stray/</code>. Notes don&rsquo;t fail
              the check; errors do.
            </p>
            <CodeBlock
              lang="text"
              title="output"
              code={`skelpro check: my-new-app -- 0 errors, 0 warnings, 2 notes

  info   src/    purpose is still a TODO in .skelpro.json and AGENTS.md  [todo]
  info   stray/  isn't in the layout                                     [unknown-folder]`}
            />
            <p>The following options change what the check does:</p>
            <CodeBlock
              code={`skelpro check --format github  # show problems as pull request annotations
skelpro check --fix            # create missing required folders
skelpro check --staged         # check only staged files, for pre-commit hooks`}
            />
            <p>
              To run the check automatically, run <code>skelpro install-hooks</code>. It adds a Claude Code hook, a Git pre-commit
              hook and a GitHub Actions workflow. It doesn&rsquo;t overwrite existing files.
            </p>
          </Section>

          <Section id="update" title="Update a project">
            <p>
              When a template improves, <code>skelpro update</code> brings each project made from that template up to date. SkelPro
              treats each file in one of three ways:
            </p>
            <ul className="doc__list">
              <li>If only the template changed the file, SkelPro uses the new version.</li>
              <li>If only you changed the file, SkelPro keeps your version.</li>
              <li>If both changed the file, SkelPro merges the changes and marks any conflicts the way Git does.</li>
            </ul>
            <p>The following commands preview, apply and check for updates:</p>
            <CodeBlock
              code={`skelpro update --dry-run   # show what would change
skelpro update             # apply the update, then review it with git diff
skelpro update --check     # in CI, exit with code 1 if an update is available`}
            />
          </Section>

          <Section id="modules" title="Add a module to a project">
            <p>
              A <strong>feature-module template</strong> holds only the files that one feature needs, such as a route, a service and a
              test. The <code>--into</code> option adds those files to a folder in a project you already have.
            </p>
            <p>The following commands preview the files, then add them:</p>
            <CodeBlock
              code={`skelpro create payments feature-module --into ./src/modules --dry-run   # preview
skelpro create payments feature-module --into ./src/modules             # add the files`}
            />
            <p>
              The name <code>payments</code> becomes <code>projectName</code>, so SkelPro adds{" "}
              <code>src/modules/payments/payments.routes.ts</code>, <code>payments.service.ts</code> and{" "}
              <code>payments.test.ts</code>. SkelPro doesn&rsquo;t replace existing files unless you add <code>--force</code>.
            </p>
          </Section>

          {/* ── AI agents ───────────────────────────────── */}
          <Section id="agent-skill" eyebrow="AI agents" title="Install the Agent Skill">
            <p>
              An <strong>Agent Skill</strong> is a short set of instructions that tells a coding agent when to use a tool. The SkelPro
              skill tells agents to use SkelPro for requests such as &ldquo;start a new API&rdquo; or &ldquo;add a service&rdquo;.
              The skill is two Markdown files and contains no scripts.
            </p>
            <p>Choose the command that matches where you want the skill:</p>
            <CodeBlock
              code={`npx skelpro install-skill                  # this project: Claude Code, Codex, Gemini CLI, Cursor
npx skelpro install-skill --agent copilot  # this project, plus GitHub Copilot
npx skelpro install-skill --global         # every project on this computer`}
            />
            <p>
              Commit the skill files with your project. Everyone who clones the project then gets the same agent behavior.
            </p>
            <p>If you use Claude Code, you can install the skill and the MCP server together as a plugin:</p>
            <CodeBlock code={`claude plugin marketplace add SkelPro/skelpro-plugin\nclaude plugin install skelpro@skelpro`} />
          </Section>

          <Section id="mcp" title="Connect agents over MCP">
            <p>
              <strong>MCP</strong> (Model Context Protocol) is a standard way for AI apps to call tools on your computer. The SkelPro
              MCP server lets agents call SkelPro directly, without typing shell commands. The server only writes inside the folder it
              starts in.
            </p>
            <p>Run the command for your agent:</p>
            <CodeBlock
              code={`claude mcp add skelpro -- npx -y skelpro mcp   # Claude Code
codex mcp add skelpro -- npx -y skelpro mcp    # Codex
npx skelpro mcp --print-config                 # prints settings for Cursor, Claude Desktop and others`}
            />
            <p>The server gives agents the following tools:</p>
            <Table head={["Tool", "Returns"]} rows={MCP_TOOLS.map(([t, r]) => [t, r])} />
            <p className="muted small">
              The server is listed in the MCP Registry as <code>io.github.SkelPro/skelpro</code>. For setup in other apps, see the{" "}
              <a className="link" href={AGENTS_REF}>
                agents guide
              </a>
              .
            </p>
          </Section>

          <Section id="worktrees" title="Give each agent a worktree">
            <p>
              A <strong>worktree</strong> is a second working folder for the same Git repository, checked out on its own branch.
              When each agent works in its own worktree, agents don&rsquo;t overwrite each other&rsquo;s changes.
            </p>
            <p>The following commands create, list and remove worktrees:</p>
            <CodeBlock
              code={`skelpro agents spawn invoices-api auth-refactor --from main  # two worktrees, one per task
skelpro agents spawn --count 3 --prefix try --from main      # three attempts at one task
skelpro agents list
skelpro agents cleanup --merged                              # remove worktrees whose work is merged`}
            />
            <p>
              SkelPro puts worktrees in a folder next to your repo, so they never appear inside it. <code>skelpro agents list</code>{" "}
              prints a table like this one:
            </p>
            <CodeBlock
              lang="text"
              title="output"
              code={`NAME           BRANCH               BASE  AHEAD  CHANGES  PATH
auth-refactor  agent/auth-refactor  main  1      3 files  ../myrepo.agents/auth-refactor
invoices-api   agent/invoices-api   main  4      clean    ../myrepo.agents/invoices-api`}
            />
            <p className="muted small">
              <code>cleanup</code> doesn&rsquo;t delete uncommitted work or unmerged branches unless you add <code>--force</code>.
            </p>
          </Section>

          {/* ── Reference ───────────────────────────────── */}
          <Section id="commands" eyebrow="Reference" title="Commands">
            <p>The following table lists every SkelPro command:</p>
            <Table head={["Command", "Description"]} rows={COMMANDS.map(([c, d]) => [c, d])} />
            <p className="muted small">
              To see a command&rsquo;s options and examples, run <code>skelpro &lt;command&gt; --help</code>.
            </p>
          </Section>

          <Section id="json-output" title="JSON output and exit codes">
            <p>
              Scripts and agents can add <code>--json</code> to any command. SkelPro then prints exactly one JSON object and sends
              logs to stderr. The following examples show a success and an error:
            </p>
            <CodeBlock
              lang="json"
              code={`{ "ok": true, "command": "create", "result": { "projectDir": "...", "filesCreated": 5 }, "nextSteps": ["cd invoices-api", "npm install"], "warnings": [] }
{ "ok": false, "command": "create", "error": { "code": "missing_variable", "message": "...", "fix": "..." } }`}
            />
            <p>
              Each error includes a <code>fix</code> that says how to solve the problem. SkelPro exits with one of these codes:
            </p>
            <Table
              head={["Code", "Meaning"]}
              rows={[
                ["0", "The command succeeded."],
                ["1", "The input has a problem. The error says how to fix it. For check, the project has errors."],
                ["2", "SkelPro itself failed."],
              ]}
            />
            <p className="muted small">SkelPro never asks questions when it isn&rsquo;t running in a terminal.</p>
          </Section>

          <Section id="glossary" title="Glossary">
            <p>This guide uses the following terms:</p>
            <dl className="glossary">
              {GLOSSARY.map(([term, def]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{def}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <div className="banner">
            <div>
              <h2>Need every option?</h2>
              <p>The full template reference covers rules, the manifest, editor autocomplete and template limits.</p>
            </div>
            <a href={TEMPLATE_REF} className="btn">
              Template reference
            </a>
          </div>
        </article>
      </div>
    </>
  );
}
