import { pipeline } from "@huggingface/transformers";

// The same model as the notebook, converted to run in a browser.
// "q8" is a compressed version, so scores differ slightly from the notebook.
const MODEL = "Xenova/all-MiniLM-L6-v2";

export function loadModel(onProgress) {
  return pipeline("feature-extraction", MODEL, {
    dtype: "q8",
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx") && event.total) {
        onProgress(event.loaded / event.total);
      }
    },
  });
}

// Like embedder.encode(texts) in the notebook: one vector per text.
export async function encode(model, texts) {
  const output = await model(texts, { pooling: "mean", normalize: true });
  return output.tolist();
}

// The vectors are normalized, so the dot product is the cosine similarity.
export function similarity(a, b) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}
