import { empty, route } from "../http.ts";
import { documents } from "../search.ts";
import { indexAndSearch } from "../db.ts";
import { markdownChunks } from "../markdown.ts";

export default route(empty, async () => {
  const docs = await documents();
  const chunks = docs.flatMap(markdownChunks);
  const { collection, count } = await indexAndSearch("infotech_docs", chunks);
  return {
    collection,
    count,
    documentCount: docs.length,
    chunkCount: count,
    chunks: chunks.map(({ id, metadata }) => ({ id, ...metadata })),
  };
});
