---
name: rag-basic-chunking
description: "Inspect or fix the character splitter and its paragraph, word and hard boundaries. Use for POST /basic_chunking in RAG Search."
---

# POST `/basic_chunking`

Start at [routes/basic_chunking.ts](../../../js_rags/src/routes/basic_chunking.ts). Follow `split()` in `js_rags/src/chunks.ts`. The route targets 200 characters with 50 characters of overlap. Keep paragraph, line and space preference while ensuring progress on long tokens.

## Check the behavior

Check a short heading followed by a long paragraph, a 201-character token and whitespace-only input. Verify nonempty bounded chunks, no repeated heading fragments and a 400 for blank input.

```sh
curl -sS http://127.0.0.1:3000/basic_chunking -H 'Content-Type: application/json' -d '{"text":"Remote work requires approval. Use an approved device."}'
```
