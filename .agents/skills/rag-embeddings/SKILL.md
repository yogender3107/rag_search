---
name: rag-embeddings
description: "Diagnose MiniLM model loading, vector dimensions or mismatched query and document embeddings."
---

# Local embeddings

[embedding.ts](../../../js_rags/src/embedding.ts) caches a feature-extraction pipeline and resets the promise after a load failure. Check model availability separately from the library import. The first invocation can download `Xenova/all-MiniLM-L6-v2` in q8 format.

## Workflow

Check that each input produces one finite 384-element vector in input order. Confirm mean pooling and unit normalization for nonempty text. Use the same model for passages and questions.

## Verification

When switching models, inspect `js_rags/schema.sql` for dimension compatibility and plan a full reindex, even if dimensions match. Avoid mixing old and new vectors.
