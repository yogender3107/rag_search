import { documents, input, rank, remote, scores } from "../search.ts";
import { route } from "../http.ts";
import { z } from "zod";
export default route(
  input(remote).extend({ tfidfWeight: z.number().min(0).max(1).optional() }),
  async ({ query, limit, tfidfWeight }) => {
    const docs = await documents();
    const texts = docs.map((d) => d.content);
    const tf = scores(texts, query),
      bm = scores(texts, query, true);
    const max = Math.max(...bm);
    return (tfidfWeight === undefined ? [0.5, 0.3, 0.7] : [tfidfWeight]).map(
      (weight) => ({
        tfidfWeight: weight,
        bm25Weight: 1 - weight,
        results: rank(
          docs,
          tf.map(
            (v, i) => weight * v + ((1 - weight) * bm[i]) / (max > 0 ? max : 1),
          ),
          limit,
        ),
      }),
    );
  },
);
