import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";

export const question = z.string().trim().min(1).max(1000);
export const empty = z.object({}).strict().default({});
export function route<S extends z.ZodTypeAny, R>(
  schema: S,
  run: (input: z.output<S>) => R,
) {
  return (body: unknown) => {
    const result = schema.safeParse(body);
    if (!result.success)
      throw new HttpError(
        400,
        result.error.issues
          .map((i) => [i.path.join("."), i.message].filter(Boolean).join(" "))
          .join(", "),
      );
    return run(result.data);
  };
}
export class HttpError extends Error {
  status: number;
  constructor(
    status: number,
    message: string,
    readonly retryAfter?: number,
  ) {
    super(message);
    this.status = status;
  }
}
export function handler(routes: Record<string, (body: unknown) => unknown>) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    try {
      const path = req.url ?? "";
      if (req.method === "GET" && path === "/health")
        return res.end('{"ok":true}');
      if (req.method === "GET" && path === "/")
        return res.end(JSON.stringify({ POST: Object.keys(routes) }));
      if (!Object.hasOwn(routes, path))
        throw new HttpError(404, "Unknown route");
      if (req.method !== "POST") throw new HttpError(405, "Use POST");
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        throw new HttpError(415, "Use application/json");
      let raw = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        raw += part;
        if (raw.length > 65536) throw new HttpError(413, "Body too large");
      }
      let body: unknown;
      try {
        body = raw.trim() ? JSON.parse(raw) : {};
      } catch {
        throw new HttpError(400, "Invalid JSON");
      }
      res.end(JSON.stringify(await routes[path](body)));
    } catch (error) {
      if (error instanceof HttpError && error.retryAfter)
        res.setHeader("Retry-After", String(error.retryAfter));
      res.statusCode = error instanceof HttpError ? error.status : 500;
      res.end(
        JSON.stringify({
          error:
            error instanceof HttpError
              ? error.message
              : "Operation failed. Check local data, model and database setup.",
        }),
      );
    }
  };
}
