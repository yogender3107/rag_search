---
name: rag-store-documents
description: "Build or refresh the Markdown corpus in pgvector and verify chunk metadata, embeddings and original lines. Use for POST /store_documents in RAG Search."
---

# POST `/store_documents`

Start at [routes/store_documents.ts](../../../js_rags/src/routes/store_documents.ts). Confirm the intended demo database before replacing `infotech_docs`. Read `documents()` in `js_rags/src/search.ts`, `markdownChunks()` in `js_rags/src/markdown.ts` and `refreshCollection()` in `js_rags/src/db.ts`. Missing files disappear from this collection on successful refresh.

## Check the behavior

Preserve one-based inclusive lines, nonoverlapping sections and the 800-character target. A single longer line stays whole. Keep embedding batches before the transaction and collection-scoped locking, rollback and client release intact.

```sh
curl -sS http://127.0.0.1:3000/store_documents -H 'Content-Type: application/json' -d '{}'
```

Compare `documentCount` and `chunkCount` with the current corpus. Check that each nonblank line belongs to one chunk in `js_rags/test/markdown.test.ts`. Verify retrieval after reindexing and check that other collections are unchanged.
