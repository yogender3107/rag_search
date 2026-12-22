# RAG Search

A TypeScript API for searching Markdown files and generating answers with source citations. Try keyword search on the eight included [InfoTech sample documents](infotech-docs/), compare it with semantic search, then inspect the exact lines used to answer a question.

**You can start without an API key.** Keyword search runs with Node.js alone. For stored search, add PostgreSQL with pgvector and a local embedding model. Only cited answer generation and agentic chunking require a compatible model provider.

[Quick start](#quick-start) · [PostgreSQL setup](#run-the-app) · [Try a search](#try-a-search) · [RAG variants](#rag-variants) · [API reference](#all-routes) · [Architecture](#indexing-and-retrieval) · [Accuracy](#accuracy) · [Tests](#tests) · [Troubleshooting](#troubleshooting)

## Quick start

Use **Node.js 26.15.1 LTS**, npm and curl. The repository pins the tested runtime in [`.nvmrc`](.nvmrc). These examples use a macOS or Linux shell. Clone the repository using the URL from GitHub's **Code** menu, then open a terminal at the repository root.

**Select Node.js.** With [nvm](https://github.com/nvm-sh/nvm), run these commands from the repository root. Run `nvm use` again in each new terminal where you run Node.js commands. If you prefer a standalone installation, download [Node.js 26.15.1](https://nodejs.org/dist/v26.15.1/) and skip the nvm commands.

```sh
nvm install
nvm use
node --version  # v26.15.1
```

**Terminal 1** — install the locked dependencies and start the server.

```sh
cd js_rags
npm ci --ignore-scripts
npm start
```

**Terminal 2** — check the server and search the sample files.

```sh
curl -sS http://127.0.0.1:3000/health
curl -sS http://127.0.0.1:3000/tfid_search \
  -H 'Content-Type: application/json' \
  -d '{"query":"remote work policy","limit":1}'
```

Health should return `{"ok":true}`. The first search result should be `employee-handbook/remote-work-policy.md`. Open [the policy](infotech-docs/employee-handbook/remote-work-policy.md) to see why it matched. You can also send a POST with an empty body to run the built-in example.

For passage search and citations, stop the server with **Ctrl+C** and follow the steps below. For more no-database examples, jump to [search lessons](#search-lessons-over-whole-markdown-files).

## Run the app

### 1. Check the project layout

| Path | Purpose |
|---|---|
| [js_rags/](js_rags/) | Node.js app. Run npm commands here. |
| [js_rags/src/routes/](js_rags/src/routes/) | One TypeScript handler per POST route. |
| [js_rags/schema.sql](js_rags/schema.sql) | Creates the pgvector extension and passage table. |
| [infotech-docs/](infotech-docs/) | Example Markdown files. Keep this directory beside `js_rags/`. |
| [js_rags/test/](js_rags/test/) and [scripts/](js_rags/scripts/) | Automated tests and live HTTP examples. |

Continue from `js_rags/`. If you skipped the quick start, run `cd js_rags` and `npm ci --ignore-scripts` from the root first. The first embedding request needs internet access to download MiniLM. PostgreSQL and the app run locally.

### 2. Prepare PostgreSQL

Use one of the following options. Use a dedicated database because indexing replaces rows in named collections.

**Fresh Docker setup.** Run this once on a new machine with Docker and OpenSSL. It creates a persistent PostgreSQL 17 container and generates a URL-safe password. If you already have a `DATABASE_URL` in `.env`, use the existing setup or edit that entry instead of appending a duplicate.

```sh
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
docker run -d --name js-rags-pg17 \
  -p 127.0.0.1:55432:5432 \
  -e POSTGRES_USER=js_rags -e POSTGRES_DB=js_rags -e POSTGRES_PASSWORD \
  -v js-rags-pg17-data:/var/lib/postgresql/data pgvector/pgvector:pg17

# Save the generated connection string privately.
umask 077
printf '\nDATABASE_URL=postgresql://js_rags:%s@127.0.0.1:55432/js_rags\n' "$POSTGRES_PASSWORD" >> .env
unset POSTGRES_PASSWORD
docker exec js-rags-pg17 pg_isready -h 127.0.0.1 -U js_rags -d js_rags
```

Wait for `accepting connections`, repeating the readiness command if needed. Then apply [schema.sql](js_rags/schema.sql).

```sh
docker exec -i js-rags-pg17 psql -U js_rags -d js_rags -v ON_ERROR_STOP=1 < schema.sql
```

On later runs, use `docker start js-rags-pg17` if the container is stopped. The named volume retains the database. To stop it, run `docker stop js-rags-pg17`.

**Existing PostgreSQL installation.** Install pgvector for that PostgreSQL version, create a dedicated database, and put its connection URL in `.env`. With the same URL exported as `DATABASE_URL` in your shell, run the following as a role allowed to create the extension and table. The psql client does not load `.env` automatically.

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f schema.sql
```

### 3. Configure and start the server

Edit `.env` inside `js_rags/`. Keep the database URL from step 2. The other settings are optional for local retrieval.

```dotenv
PORT=3000
API_KEY=
MODEL_NAME=
API_BASE_URL=
API_RESPONSE_FORMAT=text
```

**Choose a model provider.** See [the environment template](js_rags/.env.example). Local search works with all three model settings blank. To enable generation or agentic chunking, set these together in `js_rags/.env` and restart the server.

| Variable | Value |
|---|---|
| `API_KEY` | The provider's secret bearer token. Never put this in the request body or commit it. |
| `MODEL_NAME` | The exact model ID available to that token. |
| `API_BASE_URL` | Trusted API root including any version path, such as `https://provider.example/v1`. Replace the example with the provider's actual URL. The client appends `/chat/completions` unless already present. Use HTTPS except on loopback. |
| `API_RESPONSE_FORMAT` | Optional. Start with `text` for prompt-only JSON instructions. Select `json_object` for JSON mode or `json_schema` for providers supporting strict structured outputs. |

Both AI routes use the same Chat Completions protocol. The endpoint must accept bearer authentication and system/user messages and return JSON text in `choices[0].message.content`. Providers with different native protocols need a compatible gateway or adapter. The app validates generated JSON in every mode. Never change the destination while leaving another provider's key configured. Only send documents to a provider you trust.

`npm start` loads this file. Exported shell variables take precedence. Restart after changing settings. Keep credentials out of source control. The server binds to `127.0.0.1`, has no authentication and exposes document text. Keep it local.

```sh
npm start
```

In a **second terminal**, define this helper. It sends an empty request when the second argument is omitted. Change the port here if needed. The bundled live test scripts assume port 3000.

```sh
BASE=http://127.0.0.1:3000
post_rag() {
  curl -sS -H 'Content-Type: application/json' -X POST "$BASE/$1" --data-binary "${2-}"
  printf '\n'
}
curl -sS "$BASE/health"
post_rag verify_environment
```

Expect `{"ok":true}` from health. The `node` field from `/verify_environment` shows the running server version. If it still shows an earlier release, stop the server, run `nvm use` and restart with `npm start`. Check `schemaReady`, `documents` and `transformers` separately. The example corpus has eight files. `apiConfigured` checks that the model configuration is complete and valid locally. It cannot verify credits, model access or whether a request will succeed.

## Try a search

### Index once and inspect the evidence

```sh
post_rag store_documents
post_rag rag_search '{"query":"Which days are mandatory in the office under the hybrid work schedule?","limit":3}'
```

The first call downloads the embedding model if needed, then writes the index. The supplied corpus produced **8 documents and 82 chunks**. The second call returns ranked passages under `results`. For this question the first match in the recorded run was [remote-work-policy.md, lines 11–21](infotech-docs/employee-handbook/remote-work-policy.md#L11-L21). Line 14 identifies Tuesday and Thursday.

To add your own data, place UTF-8 `.md` files under `../infotech-docs/`. Run `post_rag store_documents` after additions, edits, renames or deletions. The file-based lessons see changes immediately. Stored search sees the last successful index. Reindexing replaces the entire `infotech_docs` collection, including removal of old chunks. An empty corpus fails before replacement.

### Compare retrieval or generate an answer

```sh
# Same question and limit, two ranking methods. Both run locally.
post_rag rag_search '{"query":"When are dogs welcome in the office under the pet policy?","mode":"vector","limit":3}'
post_rag rag_search '{"query":"When are dogs welcome in the office under the pet policy?","mode":"hybrid","limit":3}'

# Paid external request. Only send material approved for your provider.
post_rag rag_search '{"query":"When are dogs welcome in the office under the pet policy?","retrieveOnly":false}'
```

With generation enabled, the server sends the question and selected chunk text to the configured provider. A successful response contains `query`, `mode`, `ranking`, `model`, `answer` and `sources`. Match each marker such as `[1]` to `sources[].reference`. Check the quote before relying on the answer. If the model returns no supported claims, the API reports insufficient information and an empty sources array.

## RAG variants

Retrieval-augmented generation (RAG) first searches a collection for evidence, then puts the best passages into a model prompt along with the question. Changing retrieval changes the evidence the model sees. With `retrieveOnly: true`, you can debug that evidence without paying for generation.

| Workflow | Routes and options | How it works |
|---|---|---|
| Vector RAG | `/store_documents` → `/rag_search` with `mode: "vector"`, `retrieveOnly: false` | Semantic similarity finds passages even when the question uses different words. The model answers from the selected passages. |
| Hybrid RAG | `/store_documents` → `/rag_search` with `mode: "hybrid"`, `retrieveOnly: false` | Combines semantic matches with keyword rankings. Useful when exact policy names, codes or numbers matter. |
| Retrieval only | Either mode of `/rag_search` with `retrieveOnly: true` (default) | Returns chunks and scores for inspection. No generated answer or external model call. |
| Simulated RAG lesson | `/complete_rag_demo` | Searches five built-in policies, assembles a real prompt and returns a fixed answer. Use it to study the pipeline, never as evidence of answer quality. |

`/hybrid_search` combines two **keyword** methods over whole files. It does not use pgvector. `/agentic_chunking_demo` lets a model choose topic boundaries. It is a standalone splitting lesson. It neither builds the PostgreSQL index nor implements an agent that decides which tools to call.

## All routes

There are **2 GET and 22 POST routes**. Use the spellings below, including `sentance`, `sementic` and `tfid`. Use `Content-Type: application/json` on POST. An empty or whitespace-only body is equivalent to `{}` and runs the example defaults. Every field listed below is optional. Unknown fields are rejected.

- `query` is one nonblank question up to 1,000 trimmed characters. `limit` is an integer from 1 to 50, normally 3.
- `text` is nonblank and limited to 30,000 characters. The HTTP handler also limits the serialized body to 65,536 characters.
- **Empty requests can write data or incur charges.** Database examples refresh their own collections. The agentic example always calls the configured provider, even with an empty request.

### Discovery and diagnostics

| Method and path | Inputs | What happens and what comes back |
|---|---|---|
| GET `/` | None | Lists registered POST paths in the `POST` array. |
| GET `/health` | None | Returns `{"ok":true}` if the HTTP process is responding. No dependency checks. |
| POST `/requirement` | None | Reads [package.json](js_rags/package.json) and returns declared Node engine and dependency ranges. |
| POST `/verify_environment` | None | Returns Node version, readable document count, table visibility, key presence and whether Transformers imports. A 200 can include false checks. |
| POST `/utils` | None | Recursively loads nonempty Markdown files. Returns an array of relative `id` paths and full `content`. |

### Chunking lessons

| POST path | Inputs | What happens and what comes back |
|---|---|---|
| `/basic_chunking` | `text` | Prefers paragraph, line and word boundaries. Returns strings up to 200 characters with a target 50-character overlap. |
| `/overlap_chunking` | `text` | Compares 300-character splits with 0 and 50 characters of target overlap. Inspect `withoutOverlap`, `withOverlap` and each chunk's actual `shared` text. |
| `/sentance_chunking` | `text` | Compares 400-character basic splitting against English sentence grouping with `Intl.Segmenter`. Both outputs contain `chunks` and a `cleanBreaks` punctuation count. |
| `/agentic_chunking_demo` | `text`, optionally `useApi: true` | Sends numbered sentence units to the configured provider. Defaults to the pet policy. Returns `usedApi`, `model`, `chunkCount`, `chunks` and the sample path when applicable. The server validates increasing topic starts and slices the original text. No local fallback. |

### Search lessons over whole Markdown files

These read the filesystem on each call. They do not require a PostgreSQL index.

| POST path | Inputs | What happens and what comes back |
|---|---|---|
| `/tfid_search` | `query`, `limit` | Scores term frequency weighted by rarity across files (TF‑IDF), then compares by cosine similarity. Returns the query, ranked file IDs and scores, plus `weakMatch`. |
| `/bm25_chunking` | `query`, `limit` | BM25 rewards matching terms while accounting for document length and repeated words. Returns ranked **whole files** despite the route name. |
| `/compare_methods` | `query`, `limit` | Returns separate `grep`, `tfidf` and `bm25` lists. The substring search only lists matches. The scorers can return zeroes. |
| `/hybrid_search` | `query`, `limit`, `tfidfWeight` | Mixes TF-IDF and normalized BM25. A weight from 0 to 1 gives BM25 the remainder. Omit it to compare 0.5, 0.3 and 0.7 in one response. |
| `/keyword_limitation_demo` | `query`, `limit` | Tries “distributed workforce policies” by default. Flags `weakMatch: true` if the highest TF-IDF score is below 0.05. |
| `/sementic_search_demo` | `query`, `limit` | Embeds the question and files in memory. Returns file IDs ranked by dot product of normalized vectors. Compare against the keyword lesson with the same query. |

### Database and RAG routes

All rows in this section except the concept lesson require PostgreSQL and the local embedding model.

| POST path | Inputs | What happens and what comes back |
|---|---|---|
| `/vector_db_concept_demo` | None | Returns explanatory text comparing in-process memory and persistent database storage. Performs no writes. |
| `/init_vector_db` | None | Seeds one sample in `initialization`. Returns count 1 and empty search results. Apply the schema separately. |
| `/store_documents` | None | Rebuilds `infotech_docs` from Markdown. Returns `documentCount`, `chunkCount`, `count`, collection and a list of chunk IDs, paths and line ranges. |
| `/save_vector_db` | None | Stores four examples in `backup_demo` and returns their texts, IDs and count. The export excludes vectors and does not back up the indexed corpus. |
| `/vector_search_demo` | `query`, `limit` | Refreshes four `vector_demo` examples. Returns the nearest two by default, with content and similarity. |
| `/chunking_problem_demo` | `query` | Stores one long example in `policies`. Even a narrow internet-speed query retrieves the entire policy. |
| `/chunked_search` | `query` | Compares `no_chunking` and `chunked` using a 300-character target and 50-character overlap. Returns one full result and two passage results under `full` and `chunks`. |
| `/complete_rag_demo` | `query`, `limit` | Refreshes `infotech_policies` with five samples split at 200 characters and 50 overlap. Returns `results`, `prompt`, `simulated: true`, fixed `response` and five `exampleQueries`. The first question runs by default. |
| `/rag_search` | `query`, `limit`, `mode`, `retrieveOnly` | Reads previously indexed `infotech_docs`. Defaults to hybrid retrieval, three chunks and no generation. Set `retrieveOnly: false` for cited answers. |

## Indexing and retrieval

![Markdown indexing, hybrid search and optional generated answers](docs/architecture.svg)

### From a file to a row

1. [search.ts](js_rags/src/search.ts) finds nonempty Markdown files recursively, sorts their relative paths and reads their UTF-8 text. The file path is the source ID.
2. [markdown.ts](js_rags/src/markdown.ts) starts a new chunk at level-one or level-two headings. Around **800 characters**, it prefers a paragraph break, then a whole-line boundary. A single long line can exceed 800 characters. Indexed chunks have **no overlap**. Blank lines at chunk edges are skipped but count toward the original line numbers. The standalone character, sentence and model-based splitting lessons do not run during ingestion.
3. [embedding.ts](js_rags/src/embedding.ts) loads the quantized `Xenova/all-MiniLM-L6-v2` model with Transformers.js and reuses it in the server process. It averages token representations (mean pooling) and normalizes the result. Each passage becomes a 384-number vector. This part runs locally even when the model generates an answer.
4. [db.ts](js_rags/src/db.ts) embeds up to 16 passages per batch. After embedding succeeds it takes a transaction-scoped lock for the collection, deletes that collection's old rows and inserts the replacements. A failed transaction rolls back. Other collections stay intact.

The primary key is `(collection, id)`. A stored row for the pet policy illustrates how to find evidence later.

| Column | Example or meaning |
|---|---|
| `collection` | `infotech_docs` |
| `id` | `employee-handbook/pet-policy.md#L10-L14` |
| `content` | Text from the [approved pet days section](infotech-docs/employee-handbook/pet-policy.md#L10-L14) |
| `metadata` | JSONB with `source`, `startLine: 10` and `endLine: 14`. Lines are one-based and inclusive. |
| `embedding` | pgvector `vector(384)` used for cosine distance |

### Inspect the stored data

For the Docker setup, open psql with the command below. For a separate installation use `psql "$DATABASE_URL"` with the URL exported in your shell.

```sh
docker exec -it js-rags-pg17 psql -U js_rags -d js_rags
```

Run these read-only queries in psql. The first checks the index size. The second displays the evidence in file order. Exit with `\q`.

```sql
SELECT count(DISTINCT metadata->>'source') AS files,
       count(*) AS chunks,
       min(vector_dims(embedding)) AS dimensions
FROM rag_chunks
WHERE collection = 'infotech_docs';

SELECT id, (metadata->>'startLine')::int AS first_line,
       (metadata->>'endLine')::int AS last_line, content
FROM rag_chunks
WHERE collection = 'infotech_docs'
  AND metadata->>'source' = 'employee-handbook/pet-policy.md'
ORDER BY first_line;
```

### From question to citation

[rag_search.ts](js_rags/src/routes/rag_search.ts) validates one question. The server lowercases and trims it for embedding, then uses the same local model as ingestion. PostgreSQL orders rows by cosine distance with chunk ID as a deterministic tie-breaker. This is the parameterized query shape used by the application. The driver supplies the vector and limit.

```sql
SELECT id, content, metadata, 1 - (embedding <=> $1::vector) AS similarity
FROM rag_chunks
WHERE collection = 'infotech_docs'
ORDER BY embedding <=> $1::vector, id
LIMIT $2;
```

- **Vector mode** sets `$2` to the requested limit. The nearest vector has the lowest distance and the highest cosine similarity.
- **Hybrid mode** sets `$2` to SQL `NULL` to retrieve the full vector ranking. TypeScript removes common English question words and computes BM25 over the same stored chunk text. BM25 rewards rare, matching terms and accounts for document length. [hybrid.ts](js_rags/src/hybrid.ts) combines the ranks using reciprocal rank fusion (RRF), then applies the limit. A chunk outside the vector top three can move into the final three.
- **Scoring** uses `1 / (60 + vectorRank) + 1 / (60 + bm25Rank)`. A nonpositive BM25 score contributes zero. Equal BM25 scores share a rank. Fusion ties favor vector order. `similarity` remains cosine similarity. `bm25Score` is lexical relevance and `rrfScore` is the combined ranking score. None is an accuracy percentage.
- **Generation** uses [llm.ts](js_rags/src/llm.ts). The model selects numbered passages and supporting line ranges for each claim. The server rejects invalid references, copies the quote from the stored passage and maps local line numbers back to the source file. `chunkStartLine` and `chunkEndLine` cover the retrieved passage. `startLine` and `endLine` cover the cited excerpt inside it. Multiple results can come from the same file.

There is no minimum relevance threshold in stored retrieval. Even an unrelated question can return the nearest chunks. The database uses exact vector search and hybrid mode reads all chunks into memory on each query. This is practical for the lesson corpus. Measure latency and memory before scaling up.

## Accuracy

**Both modes put the expected passage first for three of three sample questions.** This is a small retrieval check. It does not establish a general answer-accuracy percentage.

The historical comparison used 82 stored chunks, a limit of three, and the same three questions for both modes. The saved run used Groq's `openai/gpt-oss-20b` for generation. The document ranking happened locally, before generation. The following are actual **historical hybrid answers**. Use your own configured model to repeat this comparison.

| Question | Recorded response | Evidence and review |
|---|---|---|
| Which days are mandatory in the office under the hybrid work schedule? | “The mandatory in‑office days are Tuesday and Thursday. [1]” | [Remote work policy, lines 14–15](infotech-docs/employee-handbook/remote-work-policy.md#L14-L15). Both mandatory days are correct. |
| When are dogs welcome in the office under the pet policy? | “Dogs are welcome in the office every Friday during Furry Fridays. [1]” | [Pet policy, lines 12–14](infotech-docs/employee-handbook/pet-policy.md#L12-L14). Correct for regular Fridays. The answer omits quarterly pet days and possible individual approvals. |
| What health insurance benefits are offered? | “Medical insurance covers 100% of employee costs and 80% for dependents, with BlueCross, Kaiser, and Aetna providers, a $500 individual/$1,000 family deductible, and a $1,500 annual HSA contribution from InfoTech. [1]” | [Benefits overview, lines 8–13](infotech-docs/employee-handbook/benefits-overview.md#L8-L13). The numbers are present. “100% of employee costs” goes beyond the policy's coverage label, which also lists deductibles. |

| Check from that run | Vector | Hybrid |
|---|---:|---:|
| First passage contained the needed evidence | 3/3 | 3/3 |
| Top-three slots from the expected file, across three questions | 8/9 | 9/9 |
| Returned quotations matched stored text | 3/3 | 3/3 |

Hybrid replaced a Q3 planning note with a remote-work passage. The other two questions produced identical answers across modes. A file match alone cannot tell us whether a passage is useful. A valid quote cannot prove that the model interpreted it correctly.

The table measures a past run. To evaluate the configured model, use the live tests below with a funded API project. Review citations against your own source files.

For a larger evaluation, label expected passages and required facts before testing. Include paraphrases, policy codes, numbers and questions the corpus cannot answer. Compare the fraction with correct evidence first and anywhere in the top three. Separately review factual support, missing details and whether the model declines unsupported questions. Keep the corpus, question set, limit and model fixed across comparisons.

## Tests

Run these commands from `js_rags/`. The first two checks run without a server. The remaining scripts expect the local server on port 3000. Index the corpus before running stored search tests.

| Command | What it verifies or changes |
|---|---|
| `npm run check` | Type-checks the source, tests and scripts. |
| `npm test` | Runs local tests including HTTP validation, line mapping, hybrid ranking, stubbed provider contracts and in-memory pgvector tests. No live provider calls. |
| `node --import tsx scripts/rag.ts --compare` | Compares both retrieval modes locally. Checks for the expected filename among the results. Inspect the actual passages separately. |
| `node --import tsx scripts/rag.ts --llm --compare` | Sends six generation requests, subject to retries. Saves paired requests, rankings and citations to `llm-comparison.json`. |
| `node --import tsx scripts/llm-live.ts` | Reads two policy files and an FAQ question. Tests agentic splitting, local retrieval and generation. Saves `llm-live.json`. |
| `npm run test:live` | Exercises the routes with examples and writes `live-examples.md`. Refreshes demo collections and calls the paid agentic endpoint. |
| `npm run test:live -- --no-body` | Repeats the route checks with empty POST bodies and writes `bodyless-examples.md`. Same database and API side effects. |

Keep live reports private. They can include the full text of source files. Historical reports may show previous route names, providers or response formats. [routes.ts](js_rags/src/routes.ts) and the running server's `GET /` list the current routes.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Cannot connect to port 3000 | Run `npm start` in `js_rags/`, keep that terminal open and check `PORT`. Use the configured port for curl. |
| 400 or 415 | Send a JSON object and `Content-Type: application/json`. Remove unknown fields, blank questions or out-of-range limits. For an example, try `curl -X POST http://localhost:3000/requirement -H 'Content-Type: application/json'`. |
| 413 | Reduce the request size. The body limit includes JSON formatting and escape characters. |
| 409 on stored search | Run `POST /store_documents` first. Seeding `/init_vector_db` only fills its sample collection. |
| No documents or stale citations | Confirm `POST /utils` sees the intended sibling files. Reindex after editing them. Stored lines refer to the indexed version. |
| Database check fails | Check Docker, the port, credentials and the selected database. Apply `schema.sql` with pgvector available. A shell variable can override the URL in `.env`. |
| Embedding request fails or takes time | Check network access for the first model download and local cache permissions. A successful library import does not confirm the model is cached. |
| 503 on a generation route | Check `API_KEY`, `MODEL_NAME`, `API_BASE_URL` and the optional response format, then restart. Use local `/rag_search` while generation is unavailable. Agentic splitting requires the API. |
| 429 | Read the error. For temporary throttling respect `Retry-After` when supplied. For quota exhaustion check the API project's balance and limits. |
| 502 | Check provider credentials, model availability, network and quota. Invalid topic boundaries or citations are also rejected. No synthetic answer replaces a failed model request. |
| The answer is always the same | Check the path. `/complete_rag_demo` intentionally simulates generation. Use `/rag_search` with `retrieveOnly: false` for the configured provider. |
