---
name: rag-agentic-chunking
description: "Use or debug model-selected topic boundaries while preserving the exact input text. Use for POST /agentic_chunking_demo in RAG Search."
---

# POST `/agentic_chunking_demo`

Start at [routes/agentic_chunking_demo.ts](../../../js_rags/src/routes/agentic_chunking_demo.ts). This call sends numbered sentence units to the configured model and may incur charges. Use approved text only. An empty body sends the bundled pet policy. `useApi` accepts only true when supplied.

## Check the behavior

Trace `structuredChat()` in `js_rags/src/llm.ts` and `reconstruct()` in the handler. Starts must begin at 1, increase strictly and stay within the unit count. Reject empty chunks or invalid output. Never substitute local results for provider failure.

```sh
curl -sS http://127.0.0.1:3000/agentic_chunking_demo -H 'Content-Type: application/json' -d '{}'
```

Verify `usedApi`, `chunkCount` and exact equality of `chunks.join("")` with the original text. Exercise malformed boundaries offline in `js_rags/test/llm.test.ts`.
