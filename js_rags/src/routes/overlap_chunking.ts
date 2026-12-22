import { split, textInput } from "../chunks.ts";
import { overlap_chunking } from "../samples.ts";
import { route } from "../http.ts";
export default route(textInput(overlap_chunking), ({ text }) => {
  function boundaries(overlap: number) {
    const chunks = split(text, 300, overlap);
    return chunks.map((content, i) => {
      const previous = chunks[i - 1] ?? "";
      let n = Math.min(previous.length, content.length);
      while (n && !previous.endsWith(content.slice(0, n))) n--;
      return { content, shared: content.slice(0, n) };
    });
  }
  return { withoutOverlap: boundaries(0), withOverlap: boundaries(50) };
});
