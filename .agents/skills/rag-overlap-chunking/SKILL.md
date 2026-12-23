---
name: rag-overlap-chunking
description: "Compare zero overlap with overlapping passages and inspect shared boundary text. Use for POST /overlap_chunking in RAG Search."
---

# POST `/overlap_chunking`

Start at [routes/overlap_chunking.ts](../../../js_rags/src/routes/overlap_chunking.ts). Use the same input for both 300-character splits in `js_rags/src/chunks.ts`. The sample policy spans several boundaries. Compare `withoutOverlap` and `withOverlap` in order.

## Check the behavior

Verify each `shared` value is the longest suffix of the preceding chunk that starts the next. The 50-character target can shrink at word boundaries. Repeated phrases can also create incidental matches. Report one concrete boundary.

```sh
curl -sS http://127.0.0.1:3000/overlap_chunking -H 'Content-Type: application/json' -d '{}'
```
