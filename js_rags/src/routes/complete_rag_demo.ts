import { split } from "../chunks.ts";
import { indexAndSearch } from "../db.ts";
import { route } from "../http.ts";
import {
  policies,
  questions,
  promptTemplate,
  simulatedResponse,
} from "../policies.ts";
import { input } from "../search.ts";

export function loadAndChunkDocuments() {
  return policies.flatMap(({ id, title, category, content }) =>
    split(content, 200, 50).map((chunk, i) => ({
      id: id + "_chunk_" + i,
      content: chunk,
      metadata: { title, category, source: id },
    })),
  );
}

// Run one sample question per request.
export default route(input(questions[0]), async ({ query, limit }) => {
  const { results } = await indexAndSearch(
    "infotech_policies",
    loadAndChunkDocuments(),
    query,
    limit,
  );
  const context = results
    .map(
      (r, i) =>
        "Source " + (i + 1) + ": " + r.metadata?.title + "\n" + r.content,
    )
    .join("\n\n");
  const prompt = promptTemplate
    .replace("{context}", () => context)
    .replace("{query}", () => query);
  return {
    query,
    results,
    prompt,
    simulated: true,
    response: simulatedResponse,
    exampleQueries: questions,
  };
});
