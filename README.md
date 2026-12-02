# pi-paper

CLI wrapper and Pi extension for summarizing academic and technical papers with Pi's `paper-summarizer` skill, custom research context, Zotero integration, and Obsidian living notes.

## Contents

- `bin/pi-paper` — Stages a paper from a Zotero title (or `zotero://` URI), local PDF, or URL (arXiv, OpenReview, direct PDF, or web page) into `/Users/rcap/research/papers/<slug>/`, extracts page-numbered text via PyMuPDF, and launches an interactive Pi session in `/Users/rcap/research`.
- `extensions/paper-context.ts` — Pi extension that injects `/Users/rcap/research/context.md` and the current Pi session resume metadata (`pi --session "..."`) whenever `paper-summarizer` is invoked (either via `/skill:paper-summarizer` or when the model reads `paper-summarizer/SKILL.md`), with zero token overhead in non-paper sessions.
- `install.sh` — Symlinks `bin/pi-paper` into `~/bin/` and `extensions/paper-context.ts` into `~/.pi/agent/extensions/`.

## Install

```bash
./install.sh
```

Then run `/reload` inside Pi (or restart Pi).

## Usage

```bash
# By Zotero title (or zotero://select/library/items/<KEY>)
pi-paper "Weights & Caches"

# By URL or bare arXiv ID
pi-paper https://arxiv.org/abs/2401.12345
pi-paper 2401.12345

# By local PDF
pi-paper ~/Downloads/paper.pdf

# Pass extra flags to Pi after --
pi-paper "Weights & Caches" -- --model anthropic/claude-sonnet-4-5

# Stage files only without launching Pi
pi-paper --prepare-only "Weights & Caches"
```

## Configuration (optional environment variables)

- `PI_RESEARCH_DIR` — Research directory where Pi launches and papers are staged (default: `/Users/rcap/research`)
- `PI_PAPER_CONTEXT_PATH` — Context file injected by `paper-context.ts` (default: `/Users/rcap/research/context.md`)
- `ZOTERO_DATA_DIR` — Zotero data directory (default: `~/Zotero`)
