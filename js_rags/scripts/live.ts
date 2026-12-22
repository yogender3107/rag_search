import { writeFile } from "node:fs/promises";
import { routes } from "../src/routes.ts";

const cases: Record<keyof typeof routes, object> = {
  "/verify_environment": {},
  "/requirement": {},
  "/utils": {},
  "/basic_chunking": {
    text: "Employees may work from home three days a week with manager approval. Use a company laptop and connect through the VPN. Schedule your remote days in advance. Keep all files on approved cloud storage and never use personal devices.",
  },
  "/overlap_chunking": {},
  "/sentance_chunking": {},
  "/agentic_chunking_demo": {},
  "/tfid_search": { query: "remote work policy" },
  "/bm25_chunking": { query: "health insurance benefits" },
  "/compare_methods": { query: "remote work" },
  "/hybrid_search": { query: "pet policy dogs", tfidfWeight: 0.3 },
  "/keyword_limitation_demo": { query: "distributed workforce policies" },
  "/sementic_search_demo": { query: "Can I do my job from home?" },
  "/vector_db_concept_demo": {},
  "/init_vector_db": {},
  "/store_documents": {},
  "/save_vector_db": {},
  "/vector_search_demo": { query: "Can I bring my dog to the office?" },
  "/chunking_problem_demo": { query: "What internet speed do I need?" },
  "/chunked_search": { query: "What internet speed do I need?" },
  "/complete_rag_demo": { query: "Can I get money back for buying a desk?" },
  "/rag_search": {
    retrieveOnly: true,
    query:
      "Which days are mandatory in the office under the hybrid work schedule?",
    limit: 3,
  },
};
const base = "http://localhost:3000";
const noBody = process.argv.includes("--no-body");
let report =
  "# Live API examples\n\n" +
  base +
  " • " +
  new Date().toISOString() +
  "\n\nAll POST requests use Content-Type application/json.\n\n";
for (const [path, body] of Object.entries({
  "/": null,
  "/health": null,
  ...cases,
})) {
  const method = body ? "POST" : "GET";
  const response = await fetch(
    base + path,
    body
      ? {
          method,
          headers: { "Content-Type": "application/json" },
          body: noBody ? undefined : JSON.stringify(body),
        }
      : {},
  );
  const data = await response.json();
  console.log(response.status, path, JSON.stringify(data).slice(0, 195));
  report +=
    "## " +
    method +
    " " +
    path +
    "\n\n" +
    (body
      ? noBody
        ? "~~~sh\ncurl -X POST " +
          base +
          path +
          ' -H "Content-Type: application/json"\n~~~\n\n'
        : "Request\n\n~~~json\n" + JSON.stringify(body, null, 2) + "\n~~~\n\n"
      : "") +
    "Response " +
    response.status +
    "\n\n~~~json\n" +
    JSON.stringify(data, null, 2) +
    "\n~~~\n\n";
  if (!response.ok) process.exitCode = 1;
}
await writeFile(noBody ? "bodyless-examples.md" : "live-examples.md", report);
