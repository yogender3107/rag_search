import { writeFile } from "node:fs/promises";
const examples = [];
const live = process.argv.includes("--llm");
const compare = process.argv.includes("--compare");
for (const [query, file] of [
  [
    "Which days are mandatory in the office under the hybrid work schedule?",
    "remote-work-policy.md",
  ],
  [
    "When are dogs welcome in the office under the pet policy?",
    "pet-policy.md",
  ],
  ["What health insurance benefits are offered?", "benefits-overview.md"],
]) {
  for (const mode of compare ? ["vector", "hybrid"] : ["hybrid"]) {
    const request = { query, mode, limit: 3, retrieveOnly: !live };
    const post = () =>
      fetch("http://127.0.0.1:3000/rag_search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
    let res = await post();
    for (let attempt = 0; res.status === 429 && attempt < 2; attempt++) {
      const seconds = Number(res.headers.get("retry-after") ?? 0);
      if (!(seconds > 0 && seconds <= 90)) break;
      await res.body?.cancel();
      console.log("Provider rate limit, retrying in", seconds + 1, "seconds");
      await new Promise((resolve) => setTimeout(resolve, (seconds + 1) * 1000));
      res = await post();
    }
    const data = await res.json();
    examples.push({ request, status: res.status, response: data });
    if (!res.ok) {
      console.error(query, res.status, data);
      process.exitCode = 1;
      continue;
    }
    const ids: string[] = live
      ? data.sources.map((s: { document: string }) => s.document)
      : data.results.map(
          (r: { metadata: { source: string } }) => r.metadata.source,
        );
    console.log(mode, query, live ? data.answer : ids);
    if (!ids.some((id) => id.endsWith(file))) {
      console.error("Expected " + file);
      process.exitCode = 1;
    }
  }
}
if (live)
  await writeFile(
    compare ? "llm-comparison.json" : "llm-examples.json",
    JSON.stringify(
      {
        method: "POST",
        url: "http://127.0.0.1:3000/rag_search",
        examples,
      },
      null,
      2,
    ) + "\n",
  );
