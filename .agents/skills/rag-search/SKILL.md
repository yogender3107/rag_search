---
name: rag-search
description: "Search stored PostgreSQL passages in vector or hybrid mode and verify generated answers with source citations. Use for POST /rag_search in RAG Search."
---

# POST `/rag_search`

Start at [routes/rag_search.ts](../../../js_rags/src/routes/rag_search.ts). Start with `retrieveOnly` true to inspect matching chunks locally. Trace `retrieveDocuments()` in `js_rags/src/db.ts` and `rankChunks()` in `js_rags/src/hybrid.ts`. A 409 indicates missing indexed data. Confirm reindexing is intended before refreshing it.

## Check the behavior

For a requested live answer, `retrieveOnly: false` sends the question and top passages to the configured provider and can incur charges. Inspect `ranking`, `answer` and `sources`. Trace `citedAnswer()` in `js_rags/src/llm.ts`.

```sh
curl -sS http://127.0.0.1:3000/rag_search -H 'Content-Type: application/json' -d '{"query":"Which days are mandatory in the office?","mode":"hybrid","limit":3,"retrieveOnly":true}'
```

Match each reference to its retrieved chunk and original file. Verify the one-based quote range is inside the chunk and supports the claim. Report missing evidence or stale citations explicitly.
