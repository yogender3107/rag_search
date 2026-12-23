# Repository Guidelines

## Project Structure & Module Organization

The TypeScript application lives in `js_rags/`. Its HTTP server starts in `src/server.ts`. Add each POST handler under `src/routes/` and register it in `src/routes.ts`. Keep shared logic in focused modules such as `src/markdown.ts` for chunking, `src/db.ts` for pgvector queries, and `src/hybrid.ts` for ranking.

The repository root contains the sample Markdown corpus in `infotech-docs/` and the architecture diagram in `docs/architecture.svg`. After editing the corpus, call `POST /store_documents` to refresh stored passages and citation line numbers.

## Build, Test, and Development Commands

Run these commands from the repository root to prepare the project.

```sh
nvm install
nvm use
cd js_rags
npm ci --ignore-scripts
```

Run subsequent commands from `js_rags/`.

- `npm run check` type-checks source, tests, and scripts without emitting JavaScript.
- `npm test` runs the local test suite.
- `npm start` runs TypeScript directly through tsx on `127.0.0.1:3000` by default.

For stored search, apply `schema.sql` to a dedicated PostgreSQL database with pgvector. See the root README for Docker setup.

## Coding Style & Naming Conventions

Use strict TypeScript, ES modules, explicit `.ts` import extensions, and camelCase functions. Match Prettier’s two-space indentation, double quotes, and semicolons. Format changed files with `npx prettier --write src/routes/rag_search.ts`, substituting the relevant paths.

Match route filenames to their public paths, such as `rag_search.ts` and `/rag_search`. Validate inputs with Zod through the shared `route()` helper.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `test/*.test.ts`. Add regression tests for changed behavior. Use PGlite for database tests and stub external model calls. No coverage threshold is configured.

`npm run test:live` requires a running server, refreshes database collections, and can incur model charges. Keep credentials in `.env` and generated reports private.

## Commits & Pull Requests

The single existing commit establishes no recurring convention. Use short, imperative subjects such as `Preserve source lines during chunking`.

Describe the change, link relevant issues, and list checks run. For API changes, include a sanitized request and expected response. Flag schema changes or reindexing steps.
