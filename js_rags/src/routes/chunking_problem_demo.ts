import { route } from "../http.ts";
import { input } from "../search.ts";
import { chunking_problem_demo } from "../samples.ts";
import { indexAndSearch, numbered } from "../db.ts";
export default route(
  input("internet speed requirements").omit({ limit: true }),
  ({ query }) =>
    indexAndSearch("policies", numbered([chunking_problem_demo]), query, 1),
);
