---
name: rag-chunked-search
description: "Compare whole-policy and chunk-level pgvector retrieval for the same question. Use for POST /chunked_search in RAG Search."
---

# POST `/chunked_search`

Start at [routes/chunked_search.ts](../../../js_rags/src/routes/chunked_search.ts). This refreshes both `no_chunking` and `chunked` in the demo database. Check `split()` in `js_rags/src/chunks.ts` for the 300-character target and 50-character overlap. Each collection refresh has its own transaction.

## Check the behavior

Inspect the single `full.results` hit and up to two `chunks.results`. Check if a passage contains both download and upload requirements. Report supporting text and omitted context. Test more questions before claiming a general improvement.

```sh
curl -sS http://127.0.0.1:3000/chunked_search -H 'Content-Type: application/json' -d '{"query":"What are the internet speed requirements?"}'
```
