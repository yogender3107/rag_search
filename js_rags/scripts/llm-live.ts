import { writeFile } from "node:fs/promises";
import { documents } from "../src/search.ts";
import assert from "node:assert/strict";

const docs = await documents();
const faq = docs.find((d) => d.id.includes("general-faqs"))!;
const query = faq.content.match(/^### (.*support.*\?)$/im)?.[1];
assert.ok(query);
const examples = [];
for (const [path, body] of [
  ...docs
    .filter((d) => /\/(pet-policy|remote-work-policy)\.md$/.test(d.id))
    .map((d) => ["agentic_chunking_demo", { text: d.content }] as const),
  ["rag_search", { query, retrieveOnly: true }] as const,
  ["rag_search", { query, retrieveOnly: false }] as const,
]) {
  const url = "http://localhost:3000/" + path;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  examples.push({
    url,
    method: "POST",
    body,
    status: res.status,
    response: data,
  });
  console.log(
    path,
    res.status,
    data.error ?? data.model,
    data.chunkCount ?? data.answer,
  );
  if (!res.ok) {
    process.exitCode = 1;
    continue;
  }
  if ("text" in body) {
    assert.equal(data.usedApi, true);
    assert.equal(data.chunks.join(""), body.text);
    console.log(data.chunks.map((s: string) => s.trim().slice(0, 38)));
  } else {
    if (body.retrieveOnly) {
      assert.ok(data.results.length);
      console.log(data.results.map((r: { id: string }) => r.id));
      continue;
    }
    assert.ok(data.sources.length);
    for (const s of data.sources) {
      const original = docs.find((d) => d.id === s.document)!;
      assert.equal(
        original.content
          .split(/\r?\n/)
          .slice(s.startLine - 1, s.endLine)
          .join("\n")
          .trim(),
        s.quote,
      );
      console.log(s.document, s.startLine, s.endLine);
    }
  }
}
await writeFile("llm-live.json", JSON.stringify(examples, null, 2) + "\n");
