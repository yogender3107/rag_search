---
name: rag-rank-fusion
description: "Implement or evaluate BM25 plus vector reciprocal rank fusion for stored passages."
---

# Hybrid passage ranking

Trace `retrieveDocuments()` in [db.ts](../../../js_rags/src/db.ts) into `rankChunks()` in [hybrid.ts](../../../js_rags/src/hybrid.ts). Preserve the full cosine-ordered candidate set in hybrid mode so an exact term match outside vector top k can enter the final results.

## Workflow

Use one-based ranks and sum `1/(60+rank)` for each contributing method. Nonpositive BM25 scores contribute nothing. Equal BM25 scores share rank. Break fusion ties by vector order. Apply the final limit after fusion.

## Verification

Run `node --import tsx --test test/hybrid.test.ts` from `js_rags/`. Verify no-keyword fallback, ties and lexical promotion. Compare identical queries across modes and keep similarity separate from fusion score.
