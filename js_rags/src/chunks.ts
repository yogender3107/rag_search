import { z } from "zod";

export const textInput = (sample: string) =>
  z
    .object({ text: z.string().trim().min(1).max(30000).default(sample) })
    .strict();

// Prefer paragraph, line and word boundaries, with a hard limit for long words.
export function split(text: string, size: number, overlap: number) {
  if (size <= overlap || overlap < 0) throw new RangeError("Invalid overlap");
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      for (const sep of ["\n\n", "\n", " "]) {
        const boundary = text.lastIndexOf(sep, end);
        if (boundary > start + overlap && boundary >= start + size / 2) {
          end = boundary;
          break;
        }
      }
    }
    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end === text.length) break;
    start = end - overlap;
    // Keep whole words in the overlap, except when splitting a long token.
    if (overlap && !/\s/.test(text[start - 1])) {
      const nextSpace = text.slice(start, end).search(/\s/);
      if (nextSpace >= 0) start += nextSpace;
    }
    while (start < text.length && /\s/.test(text[start])) start++;
  }
  return chunks;
}

export function sentences(text: string) {
  const groups: string[] = [];
  let current = "";
  for (const { segment } of new Intl.Segmenter("en", {
    granularity: "sentence",
  }).segment(text)) {
    if (current && (current + segment).length > 400) {
      groups.push(current.trim());
      current = current.length <= 50 ? current : "";
    }
    current += segment;
  }
  if (current.trim()) groups.push(current.trim());
  return groups;
}
