import { documents, input, rank, remote, scores } from "../search.ts";
import { route } from "../http.ts";
export default route(input(remote), async ({ query, limit }) => {
  const docs = await documents();
  const texts = docs.map((d) => d.content);
  const occurrences = texts.map(
    (t) => t.toLowerCase().split(query.toLowerCase()).length - 1,
  );
  return {
    grep: rank(docs, occurrences, limit).filter((r) => r.score > 0),
    tfidf: rank(docs, scores(texts, query), limit),
    bm25: rank(docs, scores(texts, query, true), limit),
  };
});
