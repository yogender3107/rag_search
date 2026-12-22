import { empty, route } from "../http.ts";
import { backup } from "../samples.ts";
import { indexAndSearch, numbered } from "../db.ts";
export default route(empty, async () => {
  const docs = numbered(backup);
  await indexAndSearch("backup_demo", docs);
  return { documents: backup, ids: docs.map((d) => d.id), count: docs.length };
});
