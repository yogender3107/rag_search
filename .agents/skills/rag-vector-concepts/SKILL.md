---
name: rag-vector-concepts
description: "Explain the vector database concept lesson or update its comparison of memory and persistent storage. Use for POST /vector_db_concept_demo in RAG Search."
---

# POST `/vector_db_concept_demo`

Start at [routes/vector_db_concept_demo.ts](../../../js_rags/src/routes/vector_db_concept_demo.ts). Inspect the returned `memory` and `database` strings. Relate them to whole-file vectors in `/sementic_search_demo` and persisted passages in `/store_documents`.

## Check the behavior

Check the descriptions against `js_rags/schema.sql` and `js_rags/src/db.ts`. The application orders by exact cosine distance. Keep this concept endpoint free of database writes, downloads and generated answers.

```sh
curl -sS http://127.0.0.1:3000/vector_db_concept_demo -H 'Content-Type: application/json' -d '{}'
```
