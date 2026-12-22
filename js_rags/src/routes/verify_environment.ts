import { readLlmConfig } from "../llm-config.ts";
import { empty, route } from "../http.ts";
import { ready } from "../db.ts";
import { documents } from "../search.ts";
export default route(empty, async () => ({
  node: process.version,
  documents: await documents()
    .then((d) => d.length)
    .catch(() => 0),
  schemaReady: await ready().catch(() => false),
  apiConfigured: Boolean(readLlmConfig()),
  transformers: await import("@huggingface/transformers")
    .then(() => true)
    .catch(() => false),
}));
