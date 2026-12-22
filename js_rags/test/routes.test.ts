import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { routes } from "../src/routes.ts";
import { scores } from "../src/search.ts";
import { split } from "../src/chunks.ts";
import { HttpError } from "../src/http.ts";

test("each TypeScript route module has a matching POST path", async () => {
  const files = await readdir(new URL("../src/routes/", import.meta.url));
  assert.deepEqual(
    Object.keys(routes).sort(),
    files
      .filter((file) => file.endsWith(".ts"))
      .map((file) => "/" + file.slice(0, -3))
      .sort(),
  );
});
test("all handlers reject unknown properties before side effects", () => {
  for (const handler of Object.values(routes))
    assert.throws(() => handler({ unexpected: true }), HttpError);
  for (const body of [
    { query: " " },
    { limit: -1 },
    { limit: 51 },
    { limit: "3" },
  ])
    assert.throws(() => routes["/complete_rag_demo"](body), HttpError);
});
test("basic and sentence chunking", async () => {
  assert.deepEqual(split("abcdefghij", 5, 1), ["abcde", "efghi", "ij"]);
  assert.ok(((await routes["/basic_chunking"]({})) as string[]).length > 1);
  assert.ok(await routes["/sentance_chunking"]({}));
  assert.ok(await routes["/overlap_chunking"]({}));
});
test("retrieval ranks known text above unrelated text", () => {
  for (const bm of [true, false]) {
    const result = scores(
      ["health insurance", "remote work", "office desk"],
      "insurance",
      bm,
    );
    assert.ok(result[0] > result[1]);
    assert.equal(result[2], 0);
  }
});
test("Markdown routes read the sibling corpus", async () => {
  for (const key of [
    "/utils",
    "/compare_methods",
    "/hybrid_search",
    "/keyword_limitation_demo",
    "/tfid_search",
    "/bm25_chunking",
    "/requirement",
    "/vector_db_concept_demo",
  ] as const)
    assert.ok(await routes[key]({}));
  const data = (await routes["/compare_methods"]({ query: "remote work" })) as {
    grep: { id: string }[];
  };
  assert.ok(data.grep.some((d) => d.id.includes("remote-work-policy")));
});

test("short heading is not repeatedly emitted and overlapping words remain whole", () => {
  const text =
    "InfoTech Security Policy and Remote Work Guidelines\n\n" +
    "Employees should protect company devices. ".repeat(30);
  const chunks = split(text, 400, 50);
  assert.ok(chunks[0].includes("Employees"));
  assert.ok(chunks.slice(1).every((c) => !c.includes("Guidelines")));
  assert.ok(
    chunks.every(
      (c) =>
        c.length <= 400 &&
        /^(InfoTech|Employees|should|protect|company|devices)/.test(c),
    ),
  );
});

test("Built-in policy demo uses five independent sample policies", async () => {
  const { loadAndChunkDocuments } =
    await import("../src/routes/complete_rag_demo.ts");
  const docs = loadAndChunkDocuments();
  assert.equal(new Set(docs.map((d) => d.metadata.source)).size, 5);
  assert.ok(docs.every((d) => d.content.length <= 200));
  assert.throws(
    () => routes["/complete_rag_demo"]({ mode: "vector" }),
    HttpError,
  );
});
