---
name: rag-save-vector-db
description: "Inspect the sample document export and its persistence in the backup_demo collection. Use for POST /save_vector_db in RAG Search."
---

# POST `/save_vector_db`

Start at [routes/save_vector_db.ts](../../../js_rags/src/routes/save_vector_db.ts). Check the intended demo database before refreshing `backup_demo`. Follow `backup` in `js_rags/src/samples.ts` and `numbered()` in `js_rags/src/db.ts` to map texts to IDs.

## Check the behavior

Verify `documents.length`, `ids.length` and `count` agree for the four samples. Explain that the JSON omits embeddings, schema and the stored Markdown corpus. Do not claim it is a restorable database backup.

```sh
curl -sS http://127.0.0.1:3000/save_vector_db -H 'Content-Type: application/json' -d '{}'
```
