import { rankChunks, type SearchMode } from "./hybrid.ts";
import type { ChunkMetadata } from "./markdown.ts";
import pg from "pg";
import { embed } from "./embedding.ts";
import { HttpError } from "./http.ts";

type Doc = {
  id: string;
  content: string;
  metadata?: Record<string, string | number>;
};
type Hit = Doc & { similarity: number };
let pool: pg.Pool | undefined;
function database() {
  if (!process.env.DATABASE_URL)
    throw new HttpError(503, "Set DATABASE_URL and apply schema.sql");
  return (pool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
  }));
}
export async function ready() {
  const result = await database().query(
    "SELECT to_regclass('rag_chunks') IS NOT NULL AS ready",
  );
  return Boolean(result.rows[0].ready);
}

// Each lesson owns a fixed collection. Refresh and query one consistent snapshot.
export async function indexAndSearch(
  collection: string,
  docs: Doc[],
  query?: string,
  limit = 3,
) {
  const db = database();
  const vectors: number[][] = [];
  for (let i = 0; i < docs.length; i += 16) {
    vectors.push(...(await embed(docs.slice(i, i + 16).map((d) => d.content))));
  }
  const needle = query
    ? (await embed([query.toLowerCase().trim()]))[0]
    : undefined;
  const client = await db.connect();
  try {
    return await refreshCollection(
      client,
      collection,
      docs,
      vectors,
      needle,
      limit,
    );
  } finally {
    client.release();
  }
}
interface SqlClient {
  query<T extends pg.QueryResultRow>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export async function refreshCollection(
  client: SqlClient,
  collection: string,
  docs: Doc[],
  vectors: number[][],
  needle?: number[],
  limit = 3,
) {
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
      collection,
    ]);
    await client.query("DELETE FROM rag_chunks WHERE collection=$1", [
      collection,
    ]);
    for (const [i, doc] of docs.entries()) {
      await client.query(
        "INSERT INTO rag_chunks(collection,id,content,metadata,embedding) VALUES ($1,$2,$3,$4,$5::vector)",
        [
          collection,
          doc.id,
          doc.content,
          doc.metadata ?? {},
          JSON.stringify(vectors[i]),
        ],
      );
    }
    const results = needle
      ? (
          await client.query<Hit>(
            "SELECT id,content,metadata,1 - (embedding <=> $2::vector) AS similarity FROM rag_chunks WHERE collection=$1 ORDER BY embedding <=> $2::vector,id LIMIT $3",
            [collection, JSON.stringify(needle), limit],
          )
        ).rows
      : [];
    await client.query("COMMIT");
    return { collection, count: docs.length, results };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}
export function numbered(texts: string[]) {
  return texts.map((content, i) => ({ id: "doc_" + (i + 1), content }));
}

// Read only the corpus populated by /store_documents.
export async function retrieveDocuments(
  query: string,
  limit: number,
  mode: SearchMode,
) {
  const db = database();
  const [needle] = await embed([query.trim().toLowerCase()]);
  const { rows } = await db.query<Hit & { metadata: ChunkMetadata }>(
    `SELECT id,content,metadata,1 - (embedding <=> $1::vector) AS similarity
     FROM rag_chunks WHERE collection='infotech_docs'
     ORDER BY embedding <=> $1::vector,id LIMIT $2`,
    [JSON.stringify(needle), mode === "vector" ? limit : null],
  );
  if (!rows.length)
    throw new HttpError(
      409,
      "No stored documents. Run POST /store_documents first.",
    );
  return rankChunks(rows, query, mode, limit);
}
