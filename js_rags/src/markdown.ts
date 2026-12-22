export type ChunkMetadata = {
  source: string;
  startLine: number;
  endLine: number;
};
export function markdownChunks({
  id: source,
  content,
}: {
  id: string;
  content: string;
}) {
  const lines = content.split(/\r?\n/);
  const chunks = [];
  let start = 0;
  while (start < lines.length) {
    if (!lines[start].trim()) {
      start++;
      continue;
    }
    let end = start + 1;
    let length = lines[start].length;
    let paragraph = end;
    while (end < lines.length && !/^#{1,2}\s/.test(lines[end])) {
      length += 1 + lines[end].length;
      if (length > 800) {
        if (paragraph > start + 1) end = paragraph;
        break;
      }
      if (!lines[end].trim()) paragraph = end + 1;
      end++;
    }
    let last = end;
    while (last > start && !lines[last - 1].trim()) last--;
    const metadata: ChunkMetadata = {
      source,
      startLine: start + 1,
      endLine: last,
    };
    chunks.push({
      id: source + "#L" + metadata.startLine + "-L" + last,
      content: lines.slice(start, last).join("\n"),
      metadata,
    });
    start = end;
  }
  return chunks;
}
