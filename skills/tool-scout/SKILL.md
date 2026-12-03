---
name: tool-scout
description: Analyze websites, open-source tools, GitHub repositories, frameworks, and competing products for technical architecture, claims vs. evidence, competitive positioning, and engineering implications. Use when evaluating a tool, library, SaaS product, website, or competitor.
---

# Tool & Competitor Scout

Analyze websites, open-source tools, GitHub repositories, and competing products to extract verifiable technical insights and actionable implications.

## Process

### Step 1 — Gather Primary Evidence

- If pre-staged files are provided (e.g. `metadata.json`, `extracted.txt`, subpage files), read them first before making extra web requests.
- Prefer primary artifacts over marketing copy: documentation, GitHub repository (`README`, code structure, license, recent commits/issues), pricing/deployment pages, `/llms.txt`, and public benchmarks.
- If a critical page was JS-rendered or missing from staged files, fetch targeted pages as needed and note what could or could not be verified.

### Step 2 — Separate Marketing Claims from Evidence

Before drawing conclusions, distinguish:
- **Verified facts** (observable in docs, source code, pricing, license, live API/CLI specs)
- **Unverified claims** (marketing copy, self-reported benchmarks without reproducible methodology or code)
- **Unknowns / gaps** (what the site omits: e.g. model lock-in, data privacy, evaluation setup, pricing)

### Step 3 — Evaluate Through the Injected Research Context

Apply the injected research context (goals, stack, active priorities, relevance rubric, and lenses) to assess how this tool/product relates to our work—specifically across harness/skills/HITL UX, benchmarking (including whether to benchmark *against* it), cheap-models+skills vs. frontier models, library ecosystem fit, and competitive overlap.

If running in **plain mode** (no product/research context injected), evaluate the tool/website objectively on its own merits, keep **Practical Implications** general for practitioners, and skip product-specific comparison bullets.

### Step 4 — Save & Maintain the Obsidian Note

Save the analysis as a Markdown note in `/Users/rcap/Documents/obsidian/Atlas/Notes/Sources/Tools/<Tool Name>.md` (unless the injected context specifies another location), and keep it updated in place after follow-up discussion per the living-note instructions.

## Output Format

```markdown
---
up: []
related: []
year: <YYYY>
encountered: <YYYY-MM-DD>
tags:
  - source
  - tool
type: "[[Tool]]"
url: "<canonical URL>"
repo: "<GitHub URL if applicable>"
license: "<OSS license / Proprietary / Open-core / Unknown>"
category: <Competitor | Adjacent Tool | Building Block | Inspiration>
relevance: <High | Medium | Low>
action: <Benchmark against | Try | Borrow pattern | Monitor | Ignore>
pi_session_id: ""
pi_session_file: ""
---

# Tool Analysis: <Tool / Product Name>

**URL:** <URL>
**Repo:** <GitHub URL or N/A>
**Model / License:** <Open-source (license) / Open-core / SaaS / BYO-key / etc.>
**Harness session:** `pi --session "<session_file>"` ([session log](file://<session_file>))

## TL;DR

[2-3 sentences: what it is, who it targets, and why it matters (or doesn't) to us.]

## Product & Positioning

- **Target user:** [Data scientists, analysts, software engineers, enterprise teams, etc.]
- **Core workflow:** [Autonomous vs. human-in-the-loop, notebook/CLI/web/IDE, end-to-end vs. point tool]
- **Business / key model:** [SaaS, self-hosted, BYO-key, pricing tiers, OSS vs. proprietary]

## Architecture & Technical Approach

- **Harness & runtime:** [Execution sandbox, notebook/Python runtime, agent loop, planning/verification]
- **Models & extensibility:** [Model support, skills/tools/MCP/plugins, fine-tuned vs. prompted]
- **Data & ML stack:** [Tabular/forecasting/EDA coverage, libraries used or preferred, guardrails against ML pitfalls]

## Claims vs. Evidence

| # | Claim or Capability | Evidence / Source | Status |
|---|---|---|---|
| 1 | [Claim] | [URL / docs page / repo path] | Verified / Unverified / Partially verified |
| 2 | [Claim] | [URL / docs page / repo path] | Verified / Unverified / Partially verified |

## Practical Implications (Through Our Lens)

- **Harness, Skills & HITL:** [UX patterns, tool designs, or guardrails worth borrowing—or failure modes to avoid]
- **Benchmarking:** [Should we benchmark against it? Any evaluation/task ideas we can adopt?]
- **Cheap + Skills vs. Frontier:** [Does it rely on frontier models, fine-tuning, or harness scaffolding?]
- **Library Adoption (`skrub` / `skore` / `scikit-learn`):** [How it handles Python ML libraries and methodology]
- **Competitive Overlap & Differentiation:** [Where we overlap, where we differ, and what our edge is]

## Limitations, Risks & Unknowns

- [Gaps in documentation, lock-in, missing methodology checks, unverified benchmark claims, etc.]

## Verdict

**Category:** Competitor / Adjacent Tool / Building Block / Inspiration
**Relevance to us:** High / Medium / Low
**Action:** Benchmark against / Try / Borrow pattern / Monitor / Ignore
```
