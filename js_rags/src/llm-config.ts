import { z } from "zod";
import { HttpError } from "./http.ts";

const baseUrl = z
  .string()
  .trim()
  .transform((value, ctx) => {
    const url = URL.parse(value);
    const local =
      url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      !url ||
      (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      ctx.addIssue({ code: "custom", message: "Invalid API base URL" });
      return z.NEVER;
    }
    const path = url.pathname.replace(/\/+$/, "");
    url.pathname = path.endsWith("/chat/completions")
      ? path
      : path + "/chat/completions";
    return url.href;
  });

const settings = z.object({
  API_KEY: z.string().trim().min(1),
  MODEL_NAME: z.string().trim().min(1),
  API_BASE_URL: baseUrl,
  API_RESPONSE_FORMAT: z
    .enum(["text", "json_object", "json_schema"])
    .default("text"),
});
export type LlmConfig = z.infer<typeof settings>;

// Never infer a destination from a credential or accept it from an HTTP request.
export function readLlmConfig(env: NodeJS.ProcessEnv = process.env) {
  const parsed = settings.safeParse(env);
  return parsed.success ? parsed.data : undefined;
}
export function requireLlmConfig(): LlmConfig {
  const config = readLlmConfig();
  if (!config)
    throw new HttpError(
      503,
      "Check API_KEY, MODEL_NAME, API_BASE_URL and optional API_RESPONSE_FORMAT in js_rags/.env, then restart.",
    );
  return config;
}
