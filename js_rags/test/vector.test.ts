import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite/vector";
import { refreshCollection, numbered } from "../src/db.ts";

test("pgvector ranks by cosine, isolates collections and rolls back invalid vectors", async (t) => {
  const db = new PGlite({ extensions: { vector } });
  t.after(() => db.close());
  await db.exec(
    await readFile(new URL("../schema.sql", import.meta.url), "utf8"),
  );
  const a = Array(384).fill(0),
    b = Array(384).fill(0);
  a[0] = 1;
  b[1] = 1;
  await refreshCollection(db, "second", numbered(["other"]), [a]);
  const { results } = await refreshCollection(
    db,
    "first",
    numbered(["travel", "desk"]),
    [a, b],
    b,
    1,
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].content, "desk");
  assert.equal(results[0].similarity, 1);
  await assert.rejects(
    refreshCollection(db, "first", numbered(["invalid"]), [[1]]),
  );
  assert.equal((await db.query("select * from rag_chunks")).rows.length, 3);
});
