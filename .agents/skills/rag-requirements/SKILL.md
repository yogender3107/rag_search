---
name: rag-requirements
description: "Inspect declared Node.js and dependency requirements or diagnose a version mismatch. Use for POST /requirement in RAG Search."
---

# POST `/requirement`

Start at [routes/requirement.ts](../../../js_rags/src/routes/requirement.ts). Read `js_rags/package.json` and `.nvmrc`. Compare the engine range with the pinned runtime and `node --version` in the active shell.

## Check the behavior

The response exposes `engines` and runtime `dependencies`. Use `js_rags/package-lock.json` for resolved versions and `npm ls --depth=0` from `js_rags/` for installed packages. Explain which layer differs before proposing upgrades.

```sh
curl -sS http://127.0.0.1:3000/requirement -H 'Content-Type: application/json' -d '{}'
```
