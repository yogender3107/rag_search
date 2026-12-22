import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import { handler } from "../src/http.ts";
import { routes } from "../src/routes.ts";

test("HTTP dispatch without a listener", async () => {
  const send = async (url: string, raw: string, method = "POST") => {
    const req = Object.assign(Readable.from([raw]), {
      url,
      method,
      headers: { "content-type": "application/json" },
    });
    const res = { statusCode: 200, setHeader() {}, end(_body: string) {} };
    await handler(routes)(
      req as IncomingMessage,
      res as unknown as ServerResponse,
    );
    return res.statusCode;
  };
  assert.equal(await send("/requirement", ""), 200);
  assert.equal(await send("/agentic_chunking_demo", '{"text":""}'), 400);
  assert.equal(await send("/basic_chunking", "  "), 200);
  assert.equal(await send("/tfid_search", "null"), 400);
  assert.equal(await send("/requirement", "{"), 400);
  assert.equal(await send("/requirement", '{"unexpected":true}'), 400);
  assert.equal(await send("/health", "", "GET"), 200);
  assert.equal(await send("/tfid_search", "{}"), 200);
  assert.equal(await send("/tfid_search", '{"query":""}'), 400);
  assert.equal(await send("/tfid_search", "{"), 400);
  assert.equal(await send("/tfid_search", "x".repeat(65537)), 413);
  assert.equal(await send("/missing", "{}"), 404);
  assert.equal(await send("/utils", "", "GET"), 405);
});
