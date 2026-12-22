import { createServer } from "node:http";
import { z } from "zod";
import { handler } from "./http.ts";
import { routes } from "./routes.ts";

const port = z.coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .parse(process.env.PORT ?? 3000);
createServer(handler(routes)).listen(port, "127.0.0.1", () =>
  console.log("Listening on http://127.0.0.1:" + port),
);
