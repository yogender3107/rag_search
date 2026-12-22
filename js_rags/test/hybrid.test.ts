import { test } from "node:test";
import assert from "node:assert/strict";
import { rankChunks } from "../src/hybrid.ts";
import ragSearch from "../src/routes/rag_search.ts";

const rows = [
  "policy overview",
  "vacation",
  "HR-2024",
  "benefits",
  "finance",
].map((content) => ({ content }));
test("fusion promotes a lexical hit outside vector top k and preserves component ranks", () => {
  const [hit] = rankChunks(rows, "2024", "hybrid", 1);
  assert.equal(hit.content, "HR-2024");
  assert.equal(hit.vectorRank, 3);
  assert.equal(hit.bm25Rank, 1);
  assert.equal(hit.rrfScore, 1 / 63 + 1 / 61);
  const [vector] = rankChunks(rows, "2024", "vector", 1);
  assert.equal(vector.content, "policy overview");
  assert.equal(vector.bm25Score, null);
});
test("no matching keywords preserves vector order", () => {
  const hits = rankChunks(rows, "unmatched", "hybrid", 3);
  assert.deepEqual(
    hits.map((h) => h.vectorRank),
    [1, 2, 3],
  );
  assert.ok(hits.every((h) => h.bm25Rank === null));
});
test("equal BM25 scores receive equal ranks", () => {
  const hits = rankChunks([...rows, rows[2]], "2024", "hybrid", 2);
  assert.deepEqual(
    hits.map((h) => h.bm25Rank),
    [1, 1],
  );
  assert.deepEqual(
    hits.map((h) => h.vectorRank),
    [3, 6],
  );
});
test("invalid search mode is rejected before retrieval", () =>
  assert.throws(() => ragSearch({ mode: "bad" })));
