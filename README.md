# SkelPro Hub

A site for finding SkelPro templates that developers keep in their own GitHub repos.

- Templates live in `templates/*.json` in **any repo** the developer chooses when they install the SkelPro GitHub App. Any name works.
- The repo's GitHub visibility decides who sees a template: templates in a public repo are public, and templates in a private repo need a passcode.
- A template name must be unique per owner across their repos, so `@owner/name` points to one file. If two repos use the same name, the first repo (sorted by name) is kept and the other is skipped with a warning.
- The hub stores no templates. It keeps a small index (owner, name, branches, commit SHAs) and links to GitHub.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

It runs without any setup, using demo data from `data/seed/`. Sign-in stays switched off until the GitHub App settings are filled in (see below).

## What's built

| Path | What it is |
| --- | --- |
| `/` | Home: search, how it works, latest templates |
| `/search?q=` | Search public templates |
| `/@owner` | Profile. Shows public templates, and private ones as locked |
| `/@owner/name?ref=<branch>` | Template page: branch picker, Site / Raw / Pinned URLs, variables, file tree, rules, agent instructions |
| `/signin`, `/setup` | GitHub sign-in, then: pick or create repos → install the app → publish |
| `GET /api/search?q=` | Public templates as JSON (for `skelpro search` and the MCP tool) |
| `GET /api/t/@owner/name?ref=` | Metadata plus the commit SHA to pin to |
| `GET /api/t/@owner/name/raw` | Private template download. Returns 501 for now |

`/@owner` URLs are rewritten to `/u/owner` in `next.config.ts`, because App Router folders can't start with `@`.

## Demo data

The layout of `data/seed/<owner>/<repo>/<branch>/templates/<name>.json` mirrors what the indexer sees on GitHub.

- A branch only shows up for a template whose file differs from `main` (checked by git blob SHA).
- A repo is private if it has `repo.json` containing `{ "private": true }`. This stands in for GitHub's repo setting. `demo/web-starters` shows that a repo with any name works.
- In the demo, `skelpro/SKeletons/postgres` changes only `node-api`. So `node-api` gets a `postgres` branch, and the other templates on that branch are hidden.

Everything goes through the `HubIndex` interface in `src/lib/store.ts`. There are two versions:

- **GitHub** (`src/lib/github-index.ts`), used when `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY` are set. As the SkelPro App, it lists every installation, reads `templates/*.json` on the default branch of each repo people chose, and keeps the result in memory for 60 seconds. GitHub is the store; the hub has no database.
- **Seed**, the demo data in `data/seed`, used otherwise.

## GitHub sign-in

1. Create a GitHub App:
   - Callback URL: `<HUB_URL>/api/auth/callback`
   - Setup URL (optional): `<HUB_URL>/api/auth/github`, with **Redirect on update** ticked. After someone chooses or changes repos on GitHub, this signs them in again so `/setup` shows the repos they picked.
   - Permission: Repository → Contents: read
   - Webhook: push, create and delete events
2. Copy `.env.example` to `.env.local` and fill it in.

Sign-in uses the App's user authorization. The session is an HMAC-signed cookie, and the GitHub token is not kept.

The flow is: **Continue with GitHub** → **Choose a repo** (GitHub's install screen, where the user picks any repo) → `/setup` shows "Ready to share" with the repos they picked. At sign-in, the callback asks GitHub for the user's installation of the App and its repos (`GET /user/installations`), and keeps their names in the session cookie.

## Design

The design is black, white and red, in light and dark themes. It follows the system theme until the visitor uses the toggle in the header, then remembers their choice.

The poster effect comes from the `Echo` component (`src/components/Echo.tsx`): heavy Archivo letters, three grey copies trailing to the left with soft shadows, and a thin cut across each line. Smaller headings get the same look from the `.echo-text` class, which uses `text-shadow`. All colors are tokens on `:root` in `src/app/globals.css`.

## Next steps

These follow the plan's build order:

- Branch variants from GitHub: the live index reads only each repo's default branch.
- If the number of users grows, move from live reads to the GitHub App webhook (`/api/github/webhook`) plus KV, so a cold start doesn't read every repo.
- Private templates: a scrypt check against `skelpro-passcodes.json` in the private repo, rate limiting, and the raw endpoint.
- Report button and owner removal.
# skelpro-hub
