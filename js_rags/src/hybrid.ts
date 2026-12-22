import { scores } from "./search.ts";

export type SearchMode = "hybrid" | "vector";

// Input is already ordered by pgvector cosine distance, then chunk ID.
// Compute BM25 over the entire collection before taking the final top k.
export function rankChunks<T extends { content: string }>(
  rows: T[],
  query: string,
  mode: SearchMode,
  limit: number,
) {
  const terms = query.replace(
    /\b(a|an|the|is|are|in|on|of|to|for|under|what|when|which|how|do|does)\b/gi,
    " ",
  );
  const lexical =
    mode === "hybrid"
      ? scores(
          rows.map((r) => r.content),
          terms,
          true,
        )
      : [];
  const byKeyword = lexical
    .map((score, i) => ({ i, score }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  const ranks = new Map<number, number>();
  let rank = 0;
  byKeyword.forEach(({ i, score }, pos) => {
    if (score !== byKeyword[pos - 1]?.score) rank = pos + 1;
    ranks.set(i, rank);
  });
  return rows
    .map((row, i) => {
      const vectorRank = i + 1;
      const bm25Rank = ranks.get(i) ?? null;
      const rrfScore =
        mode === "vector"
          ? null
          : 1 / (60 + vectorRank) +
            (bm25Rank === null ? 0 : 1 / (60 + bm25Rank));
      return {
        ...row,
        vectorRank,
        bm25Rank,
        bm25Score: lexical[i] ?? null,
        rrfScore,
      };
    })
    .sort(
      (a, b) =>
        (b.rrfScore ?? 0) - (a.rrfScore ?? 0) || a.vectorRank - b.vectorRank,
    )
    .slice(0, limit);
}
