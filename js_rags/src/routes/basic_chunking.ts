import { split, textInput } from "../chunks.ts";
import { basic_chunking } from "../samples.ts";
import { route } from "../http.ts";
export default route(textInput(basic_chunking), ({ text }) =>
  split(text, 200, 50),
);
