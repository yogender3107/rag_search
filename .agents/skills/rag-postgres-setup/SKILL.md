---
name: rag-postgres-setup
description: "Set up or diagnose the local pgvector schema, connection and collection isolation for RAG Search."
---

# PostgreSQL and pgvector setup

Follow the [database setup](../../../README.md#run-the-app) for the selected instance. Check the existing container and volume before creating new ones. Keep `DATABASE_URL` private. `npm start` loads `js_rags/.env`, while psql needs its own connection settings.

## Workflow

Check `SELECT current_database(), to_regclass('rag_chunks');` and `SELECT extversion FROM pg_extension WHERE extname='vector';`. On an approved fresh database apply [schema.sql](../../../js_rags/schema.sql) with `ON_ERROR_STOP=1`. The setup is distinct from sample seeding.

## Verification

Verify the composite key `(collection, id)` and vector dimension 384. Check row counts by collection before and after any requested refresh. Use `js_rags/test/vector.test.ts` for isolated transaction and rollback tests.
