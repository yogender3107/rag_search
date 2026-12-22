import { route } from "../http.ts";
import { split } from "../chunks.ts";
import { input } from "../search.ts";
import { chunked_search, chunkQuestions } from "../samples.ts";
import { indexAndSearch, numbered } from "../db.ts";
export default route(
  input(chunkQuestions[0]).omit({ limit: true }),
  async ({ query }) => ({
    full: await indexAndSearch(
      "no_chunking",
      numbered([chunked_search]),
      query,
      1,
    ),
    chunks: await indexAndSearch(
      "chunked",
      numbered(split(chunked_search, 300, 50)),
      query,
      2,
    ),
  }),
);
