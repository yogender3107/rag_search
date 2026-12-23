---
name: rag-environment
description: "Diagnose missing Markdown, model configuration, Transformers imports or PostgreSQL readiness. Use for POST /verify_environment in RAG Search."
---

# POST `/verify_environment`

Start at [routes/verify_environment.ts](../../../js_rags/src/routes/verify_environment.ts). Compare `node` with `.nvmrc` and `documents` with nonempty Markdown files in `infotech-docs/`. Investigate a zero count as either a load error or an empty corpus.

## Check the behavior

Read `schemaReady` as table visibility, `apiConfigured` as local validation of settings, and `transformers` as import success. A 200 cannot verify embeddings, indexed rows or provider credits. Report failed checks individually without printing credentials.

```sh
curl -sS http://127.0.0.1:3000/verify_environment -H 'Content-Type: application/json' -d '{}'
```
