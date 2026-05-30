# Claude Code Dynamic Workflows · Orchestration Visualizer

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

**🔗 Live demo: <https://liutaocode.github.io/WorkflowVisualizer/>**

A single-page, **static and dependency-free** visualizer for [Claude Code](https://claude.com/claude-code) *dynamic workflows* — the deterministic JavaScript orchestration scripts that fan work out across sub-agents. It explains the primitive instruction set, plays a live animated schematic of how data flows through a workflow, and ships a **static parser** that reconstructs any workflow's structure from source — without ever executing it.

> Determinism in the structure. Randomness in the leaves. A coordinator whose context stays empty by design.

## Features

- **The model & primitive instruction set** — `agent` · `parallel` · `pipeline` · `phase` · `workflow` · `log` · `budget`, each with its contract (concurrency caps, failure semantics, what crosses the boundary).
- **Live orchestration diagram** — a data-driven animated schematic. Stages flow left to right; fan-out plays out, pipelines stream without a barrier, parallel barriers gather every unit before the next stage, and a dropped unit (`✗`) shows that failure is isolated, not contagious.
- **Live parser** — paste or upload a workflow script. Strings and comments are masked first, then the orchestration tree is rebuilt purely from how the primitive calls nest. **Nothing is executed.** You get the phase flow, orchestration tree, counts & output-schema contracts, and a source view with detected calls highlighted.
- **Upload re-draws everything** — drop in your own `.js` (or paste it) and both the diagram **and** the parser panels update together.
- **Four languages** — English (default), 简体中文, 日本語, 한국어. UI chrome and explanatory prose are translated; code tokens stay in English by design.
- **Blueprint aesthetic** — monospace, grid paper, drafting ticks. No build step, no framework, no tracking.

## Use it

It's a plain static page — pick whichever is easiest:

```bash
# 1. Just open it
open docs/index.html     # macOS  (or double-click the file)

# 2. Or serve locally (recommended — fonts/relative scripts load cleanly)
cd docs && python3 -m http.server 8000
# then visit http://localhost:8000
```

### Publish for free on GitHub Pages

1. Push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Choose branch `main` and folder `/docs`, then **Save**.
4. Your site goes live at `https://<your-username>.github.io/<repo-name>/`.

## Privacy

Fully client-side. There is **no backend, no analytics, and no tracking**. Any workflow script you upload or paste is parsed locally in your browser and never leaves your machine. The only external requests are to Google Fonts for the typefaces.

## Project layout

The site lives under `docs/` so it can be published with GitHub Pages' **/docs** source.

| File | Purpose |
| --- | --- |
| `docs/index.html` | Page structure + the embedded `deep-research` sample workflow |
| `docs/styles.css` | Blueprint/drafting theme and layout |
| `docs/i18n.js` | EN / ZH / JA / KO dictionary and language switcher |
| `docs/parser.js` | Static analysis: mask → find primitive calls → rebuild the nesting tree |
| `docs/diagram.js` | Data-driven animated SVG schematic |
| `docs/app.js` | Renders the parser output and wires the controls |

Pure vanilla HTML/CSS/JS — no dependencies, no build tooling. Fonts: IBM Plex Mono/Sans and Noto Sans SC/JP/KR via Google Fonts.

## License

[MIT](LICENSE) — free to use, modify, and share.
