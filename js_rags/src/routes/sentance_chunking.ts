import { split, textInput, sentences } from "../chunks.ts";
import { sentance_chunking } from "../samples.ts";
import { route } from "../http.ts";
export default route(textInput(sentance_chunking), ({ text }) => {
  const inspect = (chunks: string[]) => ({
    chunks,
    cleanBreaks: chunks.filter((c) => /[.!?]$/.test(c)).length,
  });
  return {
    basic: inspect(split(text, 400, 50)),
    sentence: inspect(sentences(text)),
  };
});
