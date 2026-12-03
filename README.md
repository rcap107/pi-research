# pi-research

CLI launchers, Pi skill, and Pi extension for analyzing **academic papers** (`paper-summarizer`) and **websites / tools / competitors** (`tool-scout`) through a single shared research context, with Zotero staging, JS-safe web fetching, and Obsidian living notes.

## Contents

- `bin/pi-paper` — Stages a paper from a Zotero title (or `zotero://` URI), local PDF, or URL (arXiv, OpenReview, direct PDF, or web page) into `/Users/rcap/research/papers/<slug>/`, extracts page-numbered text via PyMuPDF, and launches an interactive Pi session in `/Users/rcap/research`.
- `bin/pi-tool` — Stages a website, product, or GitHub repo into `/Users/rcap/research/tools/<slug>/` (checking `/llms.txt`, GitHub API metadata/README, key subpages like `/pricing` & `/docs`, and `r.jina.ai` fallback for JS-rendered pages), and launches Pi with `/skill:tool-scout`.
- `skills/tool-scout/SKILL.md` — Pi skill for evaluating websites, OSS tools, GitHub repos, and competitors with a Claims vs. Evidence table and strategic lens.
- `extensions/research-context.ts` — Pi extension that watches `paper-summarizer` and `tool-scout`, injecting `/Users/rcap/research/context.md` and the current Pi session resume metadata (`pi --session "..."`) with zero token overhead in non-research sessions.
- `install.sh` — Symlinks the CLIs, extension, and skill into `~/bin/` and `~/.pi/agent/`.

## Install

```bash
./install.sh
```

Then run `/reload` inside Pi (or restart Pi).

## Usage

### Papers

```bash
pi-paper "Weights & Caches"
pi-paper --plain "Weights & Caches"   # objective summary without product/benchmark lens
pi-paper https://arxiv.org/abs/2401.12345
pi-paper ~/Downloads/paper.pdf
pi-paper "Weights & Caches" -- --model anthropic/claude-sonnet-4-5
pi-paper --prepare-only "Weights & Caches"
```

### Websites, Tools & Competitors

```bash
pi-tool https://github.com/probabl-ai/skore
pi-tool --plain https://julius.ai     # objective summary without product/benchmark lens
pi-tool https://julius.ai
pi-tool cursor.com -- --model anthropic/claude-sonnet-4-5
pi-tool --prepare-only https://github.com/probabl-ai/skore
```

### Plain mode inside Pi

When launching Pi directly, pass `--no-research-context` (or `PI_RESEARCH_NO_CONTEXT=1`) to skip the product/harness/benchmark lens while still saving Obsidian notes with Zotero and session resume links.

## Configuration (optional environment variables)

- `PI_RESEARCH_DIR` — Research directory where Pi launches and sources are staged (default: `/Users/rcap/research`)
- `PI_RESEARCH_CONTEXT_PATH` — Context file injected by `research-context.ts` (default: `/Users/rcap/research/context.md`)
- `ZOTERO_DATA_DIR` — Zotero data directory (default: `~/Zotero`)
