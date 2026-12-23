---
name: rag-semantic-search
description: "Run in-memory MiniLM search on whole Markdown files and assess semantic matches for paraphrases. Use for POST /sementic_search_demo in RAG Search."
---

# POST `/sementic_search_demo`

Start at [routes/sementic_search_demo.ts](../../../js_rags/src/routes/sementic_search_demo.ts). Use the existing spelling `sementic_search_demo`. Trace `documents()` in `js_rags/src/search.ts` and `embed()` in `js_rags/src/embedding.ts`. The first embedding call can download model files.

## Check the behavior

The first vector belongs to the question. Match each remaining vector to the corresponding file ID. Check the normalized dot-product ordering against the relevant passage. The route reads files directly and needs no PostgreSQL index.

```sh
curl -sS http://127.0.0.1:3000/sementic_search_demo -H 'Content-Type: application/json' -d '{"query":"Can I do my job from home?","limit":3}'
```
