import { route } from "../http.ts";
import { input } from "../search.ts";
import { examples, vectorQuestions } from "../samples.ts";
import { indexAndSearch, numbered } from "../db.ts";
export default route(
  input(vectorQuestions[0]).partial({ limit: true }),
  ({ query, limit }) =>
    indexAndSearch("vector_demo", numbered(examples), query, limit ?? 2),
);
