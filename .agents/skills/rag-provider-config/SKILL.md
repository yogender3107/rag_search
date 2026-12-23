---
name: rag-provider-config
description: "Configure or troubleshoot the shared Chat Completions client, credentials, response formats and rate limits."
---

# Model provider configuration

Read [llm-config.ts](../../../js_rags/src/llm-config.ts) and [llm.ts](../../../js_rags/src/llm.ts). Configure `API_KEY`, `MODEL_NAME` and `API_BASE_URL` together in the private environment. Never forward an existing credential to a new provider. Use HTTPS except for supported loopback addresses.

## Workflow

Check the final path ends in `/chat/completions` once. The endpoint must accept bearer authentication, system and user messages, and return JSON text in `choices[0].message.content`. Choose `API_RESPONSE_FORMAT` from `text`, `json_object` or `json_schema` according to provider support.

## Verification

Restart after configuration changes. Use `js_rags/test/llm.test.ts` for offline checks. For authorized live checks, use approved documents only. Stop on exhausted quota. Respect temporary retry delays and avoid exposing tokens, prompts or private provider errors.
