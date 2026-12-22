import { test } from "node:test";
import assert from "node:assert/strict";
import { markdownChunks } from "../src/markdown.ts";
import { documents } from "../src/search.ts";
import { citedAnswer } from "../src/llm.ts";
test("section ranges count original blank lines and preserve citation offsets", () => {
  const chunks = markdownChunks({
    id: "policy.md",
    content: "\r\n# Policy\r\n\r\n## Schedule\r\nFriday",
  });
  const hit = { ...chunks[1], similarity: 1 };
  const { sources } = citedAnswer(
    JSON.stringify({
      claims: [{ source: 1, startLine: 2, endLine: 2, text: "Friday." }],
    }),
    [hit],
  );
  assert.equal(sources[0].document, "policy.md");
  assert.equal(sources[0].startLine, 5);
  assert.equal(sources[0].endLine, 5);
  assert.equal(sources[0].quote, "Friday");
});
test("every nonblank corpus line is indexed once with its exact position", async () => {
  for (const doc of await documents()) {
    const lines = doc.content.split(/\r?\n/);
    const covered = new Set<number>();
    for (const {
      content,
      metadata: { source, startLine, endLine },
    } of markdownChunks(doc)) {
      assert.equal(source, doc.id);
      assert.equal(content, lines.slice(startLine - 1, endLine).join("\n"));
      assert.ok(content.length <= 800 || startLine === endLine);
      for (let i = startLine - 1; i < endLine; i++) {
        assert.ok(!covered.has(i));
        covered.add(i);
      }
    }
    assert.ok(lines.every((line, i) => !line.trim() || covered.has(i)));
  }
});
