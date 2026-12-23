---
name: rag-init-vector-db
description: "Seed or troubleshoot the single-vector initialization lesson after the PostgreSQL schema exists. Use for POST /init_vector_db in RAG Search."
---

# POST `/init_vector_db`

Start at [routes/init_vector_db.ts](../../../js_rags/src/routes/init_vector_db.ts). Verify `js_rags/schema.sql` was applied to the intended demo database. This request refreshes only `initialization` through `indexAndSearch()` in `js_rags/src/db.ts`. It can trigger a model download.

## Check the behavior

Expect `count` of 1, ID `test_doc_1` in storage and empty `results` because the route supplies no question. A second call should leave one row. For missing tables address schema setup separately.

```sh
curl -sS http://127.0.0.1:3000/init_vector_db -H 'Content-Type: application/json' -d '{}'
```
