import rag_search from "./routes/rag_search.ts";
import requirement from "./routes/requirement.ts";
import agentic_chunking_demo from "./routes/agentic_chunking_demo.ts";
import basic_chunking from "./routes/basic_chunking.ts";
import bm25_chunking from "./routes/bm25_chunking.ts";
import chunked_search from "./routes/chunked_search.ts";
import chunking_problem_demo from "./routes/chunking_problem_demo.ts";
import compare_methods from "./routes/compare_methods.ts";
import complete_rag_demo from "./routes/complete_rag_demo.ts";
import hybrid_search from "./routes/hybrid_search.ts";
import init_vector_db from "./routes/init_vector_db.ts";
import keyword_limitation_demo from "./routes/keyword_limitation_demo.ts";
import overlap_chunking from "./routes/overlap_chunking.ts";
import save_vector_db from "./routes/save_vector_db.ts";
import sementic_search_demo from "./routes/sementic_search_demo.ts";
import sentance_chunking from "./routes/sentance_chunking.ts";
import store_documents from "./routes/store_documents.ts";
import tfid_search from "./routes/tfid_search.ts";
import utils from "./routes/utils.ts";
import vector_db_concept_demo from "./routes/vector_db_concept_demo.ts";
import vector_search_demo from "./routes/vector_search_demo.ts";
import verify_environment from "./routes/verify_environment.ts";

export const routes = {
  "/requirement": requirement,
  "/agentic_chunking_demo": agentic_chunking_demo,
  "/basic_chunking": basic_chunking,
  "/bm25_chunking": bm25_chunking,
  "/chunked_search": chunked_search,
  "/chunking_problem_demo": chunking_problem_demo,
  "/compare_methods": compare_methods,
  "/complete_rag_demo": complete_rag_demo,
  "/rag_search": rag_search,
  "/hybrid_search": hybrid_search,
  "/init_vector_db": init_vector_db,
  "/keyword_limitation_demo": keyword_limitation_demo,
  "/overlap_chunking": overlap_chunking,
  "/save_vector_db": save_vector_db,
  "/sementic_search_demo": sementic_search_demo,
  "/sentance_chunking": sentance_chunking,
  "/store_documents": store_documents,
  "/tfid_search": tfid_search,
  "/utils": utils,
  "/vector_db_concept_demo": vector_db_concept_demo,
  "/vector_search_demo": vector_search_demo,
  "/verify_environment": verify_environment,
};
