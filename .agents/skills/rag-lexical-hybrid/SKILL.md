---
name: rag-lexical-hybrid
description: "Tune or explain the whole-file TF-IDF and BM25 weighting lesson. Use this for tfidfWeight experiments. Use for POST /hybrid_search in RAG Search."
---

# POST `/hybrid_search`

Start at [routes/hybrid_search.ts](../../../js_rags/src/routes/hybrid_search.ts). Omit `tfidfWeight` to compare 0.5, 0.3 and 0.7. For a custom weight w, verify `w × TF-IDF + (1 − w) × BM25`, dividing BM25 by its maximum only when positive.

## Check the behavior

Check 0, 1 and an out-of-range value. Compare the top IDs and scores across weights. This route uses files directly. For pgvector plus BM25, use hybrid mode on `/rag_search`.

```sh
curl -sS http://127.0.0.1:3000/hybrid_search -H 'Content-Type: application/json' -d '{"query":"pet policy dogs","limit":3}'
```
