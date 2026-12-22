import { documents } from "../search.ts";
import { empty, route } from "../http.ts";
export default route(empty, documents);
