---
name: rag-complete-demo
description: "Trace or maintain the simulated policy RAG lesson with built-in examples and prompt assembly. Use for POST /complete_rag_demo in RAG Search."
---

# POST `/complete_rag_demo`

Start at [routes/complete_rag_demo.ts](../../../js_rags/src/routes/complete_rag_demo.ts). The handler refreshes the isolated `infotech_policies` collection. Inspect `js_rags/src/policies.ts` and `loadAndChunkDocuments()` for the five examples, 200-character target and 50-character overlap. Keep source IDs, categories and titles.

## Check the behavior

Check that retrieved titles and passages appear in `prompt` with the original question. Verify `simulated` is true and the fixed response stays labeled. Use `exampleQueries` to test different retrieval results. Real cited generation belongs to `/rag_search`.

```sh
curl -sS http://127.0.0.1:3000/complete_rag_demo -H 'Content-Type: application/json' -d '{"query":"How many vacation days do I get?"}'
```
