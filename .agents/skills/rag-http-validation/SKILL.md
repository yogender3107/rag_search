---
name: rag-http-validation
description: "Fix shared request parsing, JSON defaults, validation errors and HTTP response behavior across routes."
---

# HTTP input validation

Inspect [http.ts](../../../js_rags/src/http.ts). Preserve strict Zod validation before side effects. POST requires `application/json`. Empty and whitespace-only bodies should reach schemas as `{}`. Preserve explicit `null` for rejection.

## Workflow

Check malformed input, unknown fields, out-of-range limits and unsupported content types in [http.test.ts](../../../js_rags/test/http.test.ts). Keep the 65,536-character body limit distinct from the 30,000-character text and 1,000-character question limits.

## Verification

Run `node --import tsx --test test/http.test.ts` from `js_rags/`. Ensure client errors are actionable and server failures omit private details. Preserve `Retry-After` when available.
