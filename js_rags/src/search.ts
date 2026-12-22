import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { HttpError, question, route } from "./http.ts";
import { z } from "zod";

export async function documents() {
  const root = fileURLToPath(new URL("../../infotech-docs/", import.meta.url));
  const paths = (await readdir(root, { recursive: true }))
    .filter((p) => p.endsWith(".md"))
    .sort();
  const docs = [];
  for (const id of paths) {
    const content = await readFile(join(root, id), "utf8");
    if (content.trim()) docs.push({ id, content });
  }
  if (!docs.length) throw new HttpError(503, "No Markdown documents found");
  return docs;
}

export const input = (sample: string) =>
  z
    .object({
      query: question.default(sample),
      limit: z.number().int().min(1).max(50).default(3),
    })
    .strict();
export const remote = "remote work policy";
export const distributed = "distributed workforce policies";
export function rank(docs: { id: string }[], scores: number[], limit: number) {
  return docs
    .map(({ id }, i) => ({ id, score: scores[i] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function counts(text: string, bm: boolean) {
  const tokens = bm
    ? text.toLowerCase().match(/[\p{L}\p{N}]+/gu)
    : text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu);
  const map = new Map<string, number>();
  for (const t of tokens ?? []) map.set(t, (map.get(t) ?? 0) + 1);
  return map;
}
export function scores(texts: string[], query: string, bm = false) {
  const docs = texts.map((t) => counts(t, bm));
  const q = counts(query, bm);
  const df = new Map<string, number>();
  for (const d of docs)
    for (const t of d.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const n = docs.length;
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const idf = new Map(
    [...df].map(([t, f]) => [
      t,
      bm
        ? Math.log((n - f + 0.5) / (f + 0.5))
        : 1 + Math.log((1 + n) / (1 + f)),
    ]),
  );
  if (bm) {
    const lengths = docs.map((d) => sum([...d.values()]));
    const average = sum(lengths) / n || 1;
    const floor = (0.25 * sum([...idf.values()])) / (idf.size || 1);
    return docs.map((d, i) =>
      sum(
        [...q].map(([t, count]) => {
          const f = d.get(t) ?? 0,
            w = idf.get(t) ?? 0;
          return (
            (count * (w < 0 ? floor : w) * f * 2.5) /
            (f + 1.5 * (0.25 + (0.75 * lengths[i]) / average))
          );
        }),
      ),
    );
  }
  const norm = (d: Map<string, number>) =>
    Math.sqrt(sum([...d].map(([t, f]) => (f * (idf.get(t) ?? 0)) ** 2))) || 1;
  const queryNorm = norm(q);
  return docs.map(
    (d) =>
      sum(
        [...q].map(([t, f]) => f * (d.get(t) ?? 0) * (idf.get(t) ?? 0) ** 2),
      ) /
      norm(d) /
      queryNorm,
  );
}
export function keyword(bm = false, sample = remote) {
  return route(input(sample), async ({ query, limit }) => {
    const docs = await documents();
    const results = rank(
      docs,
      scores(
        docs.map((d) => d.content),
        query,
        bm,
      ),
      limit,
    );
    return { query, results, weakMatch: !bm && results[0].score < 0.05 };
  });
}
