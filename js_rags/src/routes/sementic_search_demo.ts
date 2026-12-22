import { route } from "../http.ts";
import { distributed, documents, input, rank } from "../search.ts";
import { embed } from "../embedding.ts";
export default route(input(distributed), async ({ query, limit }) => {
  const docs = await documents();
  const [q, ...vectors] = await embed([query, ...docs.map((d) => d.content)]);
  return rank(
    docs,
    vectors.map((v) => v.reduce((s, x, i) => s + x * q[i], 0)),
    limit,
  );
});
