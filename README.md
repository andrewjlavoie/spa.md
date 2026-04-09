# spa.md

A static single-page application that turns an [Obsidian](https://obsidian.md) vault into a fast, self-contained website. Point it at any folder of markdown files, and it builds a browsable web app with search, graph view, backlinks, and full Obsidian syntax support — no Obsidian account or Publish subscription required.

## Features

- **Full Obsidian Markdown** — Wikilinks (`[[Page]]`, `[[Page|alias]]`, `[[Page#heading]]`, `[[Page#^block-id]]`), embeds/transclusion (`![[note]]`, `![[image.png]]`), callouts, `==highlights==`, `%%comments%%`, and `^block-ids`
- **Standard Markdown** — CommonMark, GFM tables, task lists, strikethrough, footnotes, and fenced code blocks with syntax highlighting (via [Shiki](https://shiki.style))
- **Math** — LaTeX rendering with [KaTeX](https://katex.org) (`$inline$` and `$$display$$`)
- **Mermaid Diagrams** — Rendered client-side from fenced `mermaid` code blocks
- **Full-Text Search** — Fuzzy search across titles, content, and tags (via [MiniSearch](https://lucaong.github.io/minisearch/)), opened with `Ctrl+K` / `Cmd+K`
- **Interactive Graph View** — Force-directed graph of all notes and links (D3), with full-vault and per-note local views, zoom/pan, drag, and hover highlighting
- **Backlinks Panel** — Every note shows which other notes link to it
- **Tag System** — Tags from frontmatter and inline `#tags`, with a tag index page and per-tag note lists
- **File Tree Sidebar** — Collapsible folder navigation mirroring your vault structure, with expand/collapse state persisted in `localStorage`
- **Dark/Light Theme** — Toggle between themes, respects `prefers-color-scheme`, persisted in `localStorage`
- **Frontmatter Display** — YAML frontmatter rendered as a collapsible metadata table
- **Reading Time & Word Count** — Shown in the note metadata bar
- **SPA Routing** — Hash-based client-side routing, no server configuration needed
- **Static Output** — Builds to a `dist/` folder that can be served from any static host
- **GitHub Pages Deployment** — Includes a workflow that builds and deploys on push to `main`

## How It Works

The build has two phases:

1. **Vault Build** (`build/`) — Scans a directory of markdown files, parses each through a [unified](https://unifiedjs.com) pipeline (remark + rehype) with custom Obsidian plugins, computes backlinks, builds a search index, and writes everything to a single `vault-manifest.json`.
2. **SPA Build** (Vite) — Bundles the TypeScript frontend, which loads the manifest at runtime and renders notes, the sidebar, graph, search, and tags entirely client-side.

## Quick Start

```bash
# Clone and install
git clone <repo-url>
cd md.spa
npm install

# Development (uses the included demo vault)
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

### Use Your Own Vault

**Option A — CLI** (build + serve in one command):

```bash
npx tsx cli.ts ~/path/to/your/vault
npx tsx cli.ts ~/path/to/your/vault --port 8080 --open
```

**Option B — Build step only** (then serve however you like):

```bash
VAULT_PATH=~/path/to/your/vault npm run build
# Serve the dist/ folder with any static server
```

**Option C — Development mode with your vault**:

```bash
VAULT_PATH=~/path/to/your/vault npm run dev
```

## CLI

```
spa.md — Serve an Obsidian vault as a web app

Usage:
  npx tsx cli.ts <vault-path> [options]

Options:
  --port, -p <port>   Port to serve on (default: 3000)
  --open, -o          Open in browser after starting
  --help, -h          Show this help
```

The CLI builds the vault manifest, runs the Vite production build, and starts a static file server with SPA fallback routing. It includes directory traversal protection and appropriate cache headers.

## Project Structure

```
md.spa/
├── build/                    # Build-time vault processing (Node.js)
│   ├── index.ts              # Orchestrator: scan, parse, compute backlinks, write manifest
│   ├── scanner.ts            # Walks vault directory, collects .md files and assets
│   ├── parser.ts             # Unified pipeline: markdown → HTML with Obsidian extensions
│   ├── search-index.ts       # Builds serialized MiniSearch index
│   ├── manifest.ts           # TypeScript interfaces for the vault manifest
│   └── plugins/              # Custom remark plugins for Obsidian syntax
│       ├── remark-obsidian-wikilinks.ts   # [[links]], [[link|alias]], [[link#heading]]
│       ├── remark-obsidian-embeds.ts      # ![[note]] and ![[image.png]] transclusion
│       ├── remark-obsidian-callouts.ts    # > [!type] callout blocks (collapsible too)
│       ├── remark-obsidian-highlights.ts  # ==highlighted text==
│       ├── remark-obsidian-comments.ts    # %%hidden comments%%
│       └── remark-obsidian-block-ids.ts   # ^block-id extraction and anchoring
├── src/                      # Client-side SPA (vanilla TypeScript, no framework)
│   ├── main.ts               # App entry: init, routing, Mermaid rendering
│   ├── router.ts             # Hash-based SPA router with parameterized routes
│   ├── types.ts              # Shared TypeScript interfaces
│   ├── styles/
│   │   └── main.css          # All styles, light/dark themes, responsive layout
│   ├── components/
│   │   ├── layout.ts         # App shell: header, sidebar, main content, backlinks panel
│   │   ├── sidebar.ts        # File tree with collapsible folders
│   │   ├── note-view.ts      # Note rendering: title, metadata, tags, frontmatter, content
│   │   ├── backlinks.ts      # Backlinks panel
│   │   ├── search.ts         # Search modal (Ctrl+K)
│   │   ├── graph-view.ts     # D3 force-directed graph (full + local)
│   │   └── tag-index.ts      # Tag index page and per-tag note list
│   ├── services/
│   │   ├── manifest-loader.ts  # Fetches and caches vault-manifest.json
│   │   ├── search-engine.ts    # Client-side MiniSearch wrapper
│   │   └── theme.ts           # Light/dark theme toggle with persistence
│   └── utils/
│       └── escape.ts         # HTML escaping utility
├── vault/                    # Demo vault (sample Obsidian notes)
├── cli.ts                    # CLI: build vault + Vite build + static server
├── index.html                # SPA entry point
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript config (src/)
├── tsconfig.build.json       # TypeScript config (build/)
└── .github/workflows/
    └── deploy.yml            # GitHub Pages CI/CD
```

## Routes

| Route | Description |
|---|---|
| `#/` | Home — renders `Welcome`, `Home`, `Index`, or `README` note if found |
| `#/note/:slug` | Note view with backlinks and local graph |
| `#/graph` | Full vault graph view |
| `#/tags` | Tag index — all tags with note counts |
| `#/tags/:tag` | Notes with a specific tag |

## Supported Obsidian Syntax

| Syntax | Example | Support |
|---|---|---|
| Wikilinks | `[[Page Name]]` | Full — with alias, heading, and block-id variants |
| Embeds | `![[Note]]`, `![[image.png]]` | Image embeds and note transclusion placeholders |
| Callouts | `> [!note] Title` | All types, collapsible (`+`/`-`), with icons |
| Highlights | `==text==` | Rendered as `<mark>` |
| Comments | `%%hidden%%` | Stripped from output |
| Block IDs | `^block-id` | Extracted, anchored, linkable |
| Math | `$x^2$`, `$$\sum$$` | KaTeX rendering |
| Mermaid | ` ```mermaid ` | Client-side rendering |
| Frontmatter | `---yaml---` | Parsed, displayed as collapsible metadata |
| Tags | `#tag`, frontmatter `tags: []` | Indexed, browsable |
| GFM | Tables, task lists, strikethrough, footnotes | Full |
| Code blocks | ` ```lang ` | Syntax highlighting via Shiki |

## Deployment

### GitHub Pages

The included workflow (`.github/workflows/deploy.yml`) automatically builds and deploys to GitHub Pages on every push to `main`. It uses Node 22 and the official GitHub Pages actions.

To use it:

1. Enable GitHub Pages in your repo settings (set source to "GitHub Actions")
2. Push to `main`

### Any Static Host

```bash
npm run build
# Upload the dist/ folder to Netlify, Vercel, S3, Cloudflare Pages, etc.
```

Since the app uses hash-based routing (`#/note/...`), no server-side URL rewriting is needed.

## Dependencies

### Build-Time
- [unified](https://unifiedjs.com) ecosystem — remark-parse, remark-gfm, remark-math, remark-frontmatter, remark-rehype, rehype-katex, rehype-stringify
- [@shikijs/rehype](https://shiki.style) — Syntax highlighting
- [yaml](https://eemeli.org/yaml/) — Frontmatter parsing
- [glob](https://github.com/isaacs/node-glob) — File matching
- [tsx](https://tsx.is) — TypeScript execution for the CLI and build scripts

### Runtime (bundled)
- [MiniSearch](https://lucaong.github.io/minisearch/) — Client-side full-text search
- [D3](https://d3js.org) (force, selection, zoom, drag) — Graph visualization
- [Mermaid](https://mermaid.js.org) — Diagram rendering (lazy-loaded)

### Build Tool
- [Vite](https://vite.dev) — Development server and production bundler

## Requirements

- Node.js 22+
- npm

## License

MIT
