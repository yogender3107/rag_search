import { empty, route } from "../http.ts";
import { indexAndSearch } from "../db.ts";
export default route(empty, () =>
  indexAndSearch("initialization", [
    {
      id: "test_doc_1",
      content: "InfoTech allows remote work up to 3 days per week",
    },
  ]),
);
