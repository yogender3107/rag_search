---
name: rag-bm25-search
description: "Inspect BM25 keyword ranking over whole Markdown files, including numeric terms and document-length effects. Use for POST /bm25_chunking in RAG Search."
---

# POST `/bm25_chunking`

Start at [routes/bm25_chunking.ts](../../../js_rags/src/routes/bm25_chunking.ts). The route calls `keyword(true)` in `js_rags/src/search.ts`. Trace Unicode letter and number tokens, term counts, corpus frequencies, length normalization and the negative-IDF adjustment. No database or splitting step runs here.

## Check the behavior

Compare a rare token and a repeated common token. Test a policy code with digits. Check order and score behavior in `js_rags/test/routes.test.ts`. Changes to `scores()` can also affect stored hybrid retrieval.

```sh
curl -sS http://127.0.0.1:3000/bm25_chunking -H 'Content-Type: application/json' -d '{"query":"health insurance benefits","limit":3}'
```
