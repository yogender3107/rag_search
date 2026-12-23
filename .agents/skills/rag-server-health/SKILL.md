---
name: rag-server-health
description: "Start or diagnose the local Node.js API and distinguish process liveness from dependency readiness. Use for GET /health in RAG Search."
---

# GET `/health`

Start at [http.ts](../../../js_rags/src/http.ts). Select the pinned Node version with `nvm use` at the repository root. In `js_rags/`, check dependencies and the configured `PORT`. When startup is requested use `npm start`. The server binds to 127.0.0.1. Identify an existing listener before restarting anything.

## Check the behavior

Inspect `js_rags/src/server.ts` and `js_rags/src/http.ts`. Expect HTTP 200 with `ok` true. Use `POST /verify_environment` separately for PostgreSQL, document and model configuration checks.

```sh
curl -sS http://127.0.0.1:3000/health
```
