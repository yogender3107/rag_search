---
name: rag-route-discovery
description: "Discover registered API routes or add a TypeScript POST endpoint to this server. Use for GET / in RAG Search."
---

# GET `/`

Start at [http.ts](../../../js_rags/src/http.ts). Inspect `js_rags/src/routes.ts` and `js_rags/src/http.ts`. The `POST` array comes from registered keys. GET handlers live in the HTTP dispatcher.

## Check the behavior

For a new POST route, match the filename in `js_rags/src/routes/` to its public path. Use `route()` and a strict Zod schema. Test both the default request and invalid input before side effects. Update the root README and the route cases in `js_rags/scripts/live.ts`. Run `npm run check` and `npm test` from `js_rags/`.

```sh
curl -sS http://127.0.0.1:3000/
```
