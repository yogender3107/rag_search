---
name: rag-citations
description: "Debug source references, shifted line numbers and unsupported claims in generated RAG answers."
---

# Citation verification

Trace [citedAnswer()](../../../js_rags/src/llm.ts) and [markdownChunks()](../../../js_rags/src/markdown.ts). Resolve the one-based source index against the exact ranked passages sent to the model.

## Workflow

Map each one-based local line to `chunkStartLine + localLine - 1`. Slice the stored chunk inclusively and compare the returned quote with the corresponding original file lines. Account for line endings and trimmed quote edges. Investigate stale indexes separately from model errors.

## Verification

Reject missing sources, invalid ranges, empty excerpts and fabricated reference markers. An exact quote alone cannot establish entailment. Test unsupported questions and report unsupported or omitted details independently of source matching.
