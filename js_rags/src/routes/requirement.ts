import { readFile } from "node:fs/promises";
import { empty, route } from "../http.ts";
export default route(empty, async () => {
  const { engines, dependencies } = JSON.parse(
    await readFile(new URL("../../package.json", import.meta.url), "utf8"),
  );
  return { engines, dependencies };
});
