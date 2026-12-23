---
name: rag-vector-search
description: "Run the four-document pgvector demonstration and inspect nearest-neighbor results. Use for POST /vector_search_demo in RAG Search."
---

# POST `/vector_search_demo`

Start at [routes/vector_search_demo.ts](../../../js_rags/src/routes/vector_search_demo.ts). This route refreshes `vector_demo` from `js_rags/src/samples.ts` in the configured demo database. Examine `indexAndSearch()` in `js_rags/src/db.ts` for query cleanup and SQL parameter order.

## Check the behavior

Verify two hits by default, decreasing cosine similarity and IDs linked to the relevant samples. Report the best passage and score. The demo data can differ from the Markdown handbook used by `/rag_search`.

```sh
curl -sS http://127.0.0.1:3000/vector_search_demo -H 'Content-Type: application/json' -d '{"query":"Can I bring my dog to the office?"}'
```
