---
name: rag-sentence-chunking
description: "Compare character grouping with sentence-aware segmentation and diagnose broken sentence endings. Use for POST /sentance_chunking in RAG Search."
---

# POST `/sentance_chunking`

Start at [routes/sentance_chunking.ts](../../../js_rags/src/routes/sentance_chunking.ts). Keep the route spelling `sentance_chunking`. Inspect `sentences()` in `js_rags/src/chunks.ts` and its English `Intl.Segmenter`. Compare `basic.chunks` against `sentence.chunks` on the same text.

## Check the behavior

Check abbreviations, multiline text and a sentence longer than 400 characters. A complete long sentence can exceed the grouping target. `cleanBreaks` counts endings in period, exclamation mark or question mark. Inspect actual boundaries before declaring an improvement.

```sh
curl -sS http://127.0.0.1:3000/sentance_chunking -H 'Content-Type: application/json' -d '{}'
```
