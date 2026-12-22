async function load() {
  const { pipeline } = await import("@huggingface/transformers");
  return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
    dtype: "q8",
  });
}
let pending: ReturnType<typeof load> | undefined;
export async function embed(texts: string[]) {
  const model = await (pending ??= load().catch((error) => {
    pending = undefined;
    throw error;
  }));
  const output = await model(texts, { pooling: "mean", normalize: true });
  return output.tolist() as number[][];
}
