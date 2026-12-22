import { empty, route } from "../http.ts";
export default route(empty, () => ({
  memory: "In-process vectors disappear on exit.",
  database:
    "PostgreSQL stores vectors and metadata across restarts. pgvector ranks passages by cosine distance.",
}));
