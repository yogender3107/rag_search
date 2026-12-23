---
name: rag-read-documents
description: "Inspect how the app discovers Markdown files and resolve missing source paths or line offsets. Use for POST /utils in RAG Search."
---

# POST `/utils`

Start at [routes/utils.ts](../../../js_rags/src/routes/utils.ts). Trace `documents()` in `js_rags/src/search.ts`. It resolves `infotech-docs/` relative to the module, recursively sorts relative `.md` paths, and skips whitespace-only files. Preserve original whitespace for source mapping.

## Check the behavior

Compare returned IDs with files on disk. Report IDs and lengths by default because the response includes full text. A stale database match after editing a file needs a separate index refresh.

```sh
curl -sS http://127.0.0.1:3000/utils -H 'Content-Type: application/json' -d '{}'
```
