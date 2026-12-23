---
name: rag-keyword-limitations
description: "Demonstrate why paraphrases can yield weak keyword matches and compare against semantic search. Use for POST /keyword_limitation_demo in RAG Search."
---

# POST `/keyword_limitation_demo`

Start at [routes/keyword_limitation_demo.ts](../../../js_rags/src/routes/keyword_limitation_demo.ts). Run the same query on the keyword lesson and `/sementic_search_demo` when model use is available. Inspect the exact tokens against the Markdown files before changing the threshold.

## Check the behavior

Show `weakMatch`, the top TF-IDF score and the semantic top ID. A best TF-IDF score below 0.05 triggers this demonstration flag. It does not control stored retrieval.

```sh
curl -sS http://127.0.0.1:3000/keyword_limitation_demo -H 'Content-Type: application/json' -d '{"query":"distributed workforce policies"}'
```
