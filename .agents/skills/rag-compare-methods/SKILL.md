---
name: rag-compare-methods
description: "Compare substring counts, TF-IDF and BM25 on identical Markdown inputs. Use for POST /compare_methods in RAG Search."
---

# POST `/compare_methods`

Start at [routes/compare_methods.ts](../../../js_rags/src/routes/compare_methods.ts). Use one query and limit for all three branches. Read `documents()`, `scores()` and `rank()` in `js_rags/src/search.ts`. The grep branch counts nonoverlapping case-insensitive literal occurrences.

## Check the behavior

Report the top file per method and explain disagreements using term frequency or phrase order. Empty `grep` and nonempty zero-score lists can coexist. Compare ranks across scorers rather than treating their raw scores as equivalent.

```sh
curl -sS http://127.0.0.1:3000/compare_methods -H 'Content-Type: application/json' -d '{"query":"remote work","limit":3}'
```
