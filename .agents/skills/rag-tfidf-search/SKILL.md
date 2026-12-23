---
name: rag-tfidf-search
description: "Rank whole Markdown documents with TF-IDF cosine similarity or investigate lexical scoring. Use for POST /tfid_search in RAG Search."
---

# POST `/tfid_search`

Start at [routes/tfid_search.ts](../../../js_rags/src/routes/tfid_search.ts). Use the public spelling `tfid_search`. Trace `keyword(false)` and `scores()` in `js_rags/src/search.ts`. Check lowercasing, tokens of at least two characters, document frequencies and vector norms.

## Check the behavior

Compare an exact policy phrase with an absent term. Report top IDs, scores and `weakMatch`. A zero-score row may still appear in the top results. Check the best score against the 0.05 threshold.

```sh
curl -sS http://127.0.0.1:3000/tfid_search -H 'Content-Type: application/json' -d '{"query":"remote work policy","limit":3}'
```
