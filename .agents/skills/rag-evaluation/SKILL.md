---
name: rag-evaluation
description: "Run repository checks or compare retrieval quality, answer support and live integration results."
---

# Regression and live evaluation

Select `.nvmrc` with `nvm use` and work from `js_rags/`. Run `npm run check` and `npm test` first. Local tests use PGlite and stubbed model contracts. Keep those results separate from live evidence.

## Workflow

With an indexed local server, run `node --import tsx scripts/rag.ts --compare` for retrieval only. Review actual expected lines, rank and file hits. Report the sample size. For approved generation runs add `--llm` and review quotation fidelity and factual completeness separately.

## Verification

`npm run test:live` and its `-- --no-body` variant replace demo collections and invoke a paid model route. `node --import tsx scripts/llm-live.ts` sends policy text and FAQ evidence externally. Run these only within authorized scope. Keep reports private and distinguish failed requests from successful generation.
