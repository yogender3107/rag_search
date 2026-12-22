import { test } from "node:test";
import assert from "node:assert/strict";
import { generate, citedAnswer } from "../src/llm.ts";
import { documents } from "../src/search.ts";
import { HttpError } from "../src/http.ts";

import { readLlmConfig } from "../src/llm-config.ts";
const config = readLlmConfig({
  API_KEY: "test-only",
  MODEL_NAME: "example/model",
  API_BASE_URL: "https://example.test/custom/v1/",
  API_RESPONSE_FORMAT: "json_schema",
})!;
test("provider request and response contract with real Markdown and a stub completion", async () => {
  const doc = (await documents()).find((d) => d.id.endsWith("pet-policy.md"))!;
  const quote = "Dogs are welcome in the office every Friday";
  const line = doc.content.split("\n").findIndex((l) => l.includes(quote)) + 1;
  const result = await generate(
    "When may I bring a dog?",
    [{ ...doc, similarity: 0.6 }],
    config,
    async (url, options) => {
      assert.equal(url, "https://example.test/custom/v1/chat/completions");
      assert.ok(String(options?.body).includes(quote));
      return Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({
                claims: [
                  {
                    text: "Dogs can visit on Fridays.",
                    source: 1,
                    startLine: line,
                    endLine: line,
                  },
                ],
              }),
            },
          },
        ],
      });
    },
  );
  assert.equal(result.answer, "Dogs can visit on Fridays. [1]");
  assert.equal(result.sources[0].document, doc.id);
  assert.equal(result.sources[0].quote, doc.content.split("\n")[line - 1]);
});
test("rejects unknown sources, invalid line ranges and malformed answers", () => {
  const docs = [{ id: "a", content: "Friday", similarity: 0.8 }];
  for (const [source, endLine] of [
    [2, 1],
    [1, 2],
  ]) {
    assert.throws(
      () =>
        citedAnswer(
          JSON.stringify({
            claims: [{ source, startLine: 1, endLine, text: "Example" }],
          }),
          docs,
        ),
      HttpError,
    );
  }
  assert.throws(() => citedAnswer("bad", docs), HttpError);
  assert.deepEqual(citedAnswer('{"claims":[]}', docs).sources, []);
});
test("propagates provider retry delay without exposing response bodies", async () => {
  await assert.rejects(
    generate(
      "test",
      [],
      config,
      async () =>
        new Response("private", {
          status: 429,
          headers: { "Retry-After": "12" },
        }),
    ),
    (e: unknown) =>
      e instanceof HttpError &&
      e.status === 429 &&
      e.retryAfter === 12 &&
      !e.message.includes("private"),
  );
});
import { reconstruct } from "../src/routes/agentic_chunking_demo.ts";
test("topic boundaries preserve all text and fail closed on invalid indexes", () => {
  const units = ["One. ", "Two.\n", "Three."];
  assert.deepEqual(reconstruct(units, '{"starts":[1,3]}'), [
    "One. Two.\n",
    "Three.",
  ]);
  for (const starts of [[], [2], [1, 1], [1, 3, 2], [1, 4]])
    assert.throws(
      () => reconstruct(units, JSON.stringify({ starts })),
      HttpError,
    );
});
test("exhausted credit is distinct from a temporary throttle", async () => {
  await assert.rejects(
    generate("test", [], config, async () =>
      Response.json(
        {
          error: {
            type: "insufficient_quota",
            code: "credit_balance_exhausted",
          },
        },
        { status: 429 },
      ),
    ),
    (err: unknown) =>
      err instanceof HttpError &&
      err.status === 429 &&
      /quota exhausted/.test(err.message) &&
      !err.retryAfter,
  );
});

test("base URL supports provider paths and local servers without duplicating the endpoint", () => {
  for (const [base, target] of [
    [
      "https://host.test/gateway/v2/",
      "https://host.test/gateway/v2/chat/completions",
    ],
    [
      "http://localhost:8080/v1/chat/completions",
      "http://localhost:8080/v1/chat/completions",
    ],
  ]) {
    assert.equal(
      readLlmConfig({ ...config, API_BASE_URL: base })?.API_BASE_URL,
      target,
    );
  }
  for (const base of [
    "",
    "http://external.test/v1",
    "https://user:pass@host.test",
    "https://host.test?key=test",
  ]) {
    assert.equal(readLlmConfig({ ...config, API_BASE_URL: base }), undefined);
  }
  assert.equal(readLlmConfig({ ...config, API_KEY: " " }), undefined);
  assert.equal(readLlmConfig({ ...config, MODEL_NAME: "" }), undefined);
});
test("request uses configured model, credentials and provider output format", async () => {
  for (const mode of ["text", "json_object", "json_schema"] as const) {
    const result = await generate(
      "question",
      [],
      { ...config, API_RESPONSE_FORMAT: mode },
      async (url, options) => {
        assert.equal(url, config.API_BASE_URL);
        assert.equal(
          new Headers(options?.headers).get("Authorization"),
          "Bearer test-only",
        );
        assert.equal(options?.redirect, "error");
        const body = JSON.parse(String(options?.body));
        assert.equal(body.model, config.MODEL_NAME);
        assert.equal(
          body.response_format?.type,
          mode === "text" ? undefined : mode,
        );
        assert.match(body.messages[0].content, /JSON/);
        return Response.json({
          choices: [{ message: { content: '{"claims":[]}' } }],
        });
      },
    );
    assert.equal(result.model, config.MODEL_NAME);
  }
});
