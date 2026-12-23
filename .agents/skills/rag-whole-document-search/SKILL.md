---
name: rag-whole-document-search
description: "Demonstrate why a narrow question can return an entire policy when the index has a single vector. Use for POST /chunking_problem_demo in RAG Search."
---

# POST `/chunking_problem_demo`

Start at [routes/chunking_problem_demo.ts](../../../js_rags/src/routes/chunking_problem_demo.ts). The request replaces the `policies` demo collection with the sample in `js_rags/src/samples.ts`. Confirm the target before writing. The handler accepts `query` and fixes the result limit at one.

## Check the behavior

Locate the answer within the returned full text and show how much unrelated context accompanies it. A single candidate wins even for an irrelevant question. Use `/chunked_search` for a separate side-by-side comparison.

```sh
curl -sS http://127.0.0.1:3000/chunking_problem_demo -H 'Content-Type: application/json' -d '{"query":"What internet speed do I need?"}'
```
