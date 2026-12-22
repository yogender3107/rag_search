import { requireLlmConfig } from "../llm-config.ts";
import { z } from "zod";
import { route } from "../http.ts";
import { input } from "../search.ts";
import { retrieveDocuments } from "../db.ts";
import { generate } from "../llm.ts";

const schema = input(
  "Which days are mandatory in the office under the hybrid work schedule?",
).extend({
  mode: z.enum(["hybrid", "vector"]).default("hybrid"),
  retrieveOnly: z.boolean().default(true),
});
export default route(schema, async ({ query, limit, mode, retrieveOnly }) => {
  if (retrieveOnly) {
    const results = await retrieveDocuments(query, limit, mode);
    return { query, mode, retrieveOnly, results };
  }
  const config = requireLlmConfig();
  const docs = await retrieveDocuments(query, limit, mode);
  return {
    query,
    mode,
    ranking: docs.map(({ content, ...info }) => info),
    ...(await generate(query, docs, config)),
  };
});
