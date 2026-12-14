import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0/+esm";

env.allowLocalModels = false;

let transcriberPromise = null;

const WHISPER_LANG_MAP = {
  en: "english",
  hi: "hindi",
  te: "telugu",
  kn: "kannada",
  mr: "marathi",
  ta: "tamil",
  bn: "bengali",
  ml: "malayalam",
  gu: "gujarati",
  pa: "punjabi",
};

async function getTranscriber() {
  if (!transcriberPromise) {
    transcriberPromise = pipeline(
      "automatic-speech-recognition",
      "onnx-community/whisper-base",
      {
        dtype: "q8",
        device: "wasm",
        progress_callback: (info) => {
          if (info && typeof info.progress === "number") {
            self.postMessage({
              type: "progress",
              progress: Math.round(info.progress),
              file: info.file || "",
            });
          }
        },
      }
    );
  }
  return transcriberPromise;
}

self.addEventListener("message", async (event) => {
  const { id, type, audio, language } = event.data || {};
  if (type === "preload") {
    try {
      self.postMessage({ id, type: "status", status: "loading" });
      await getTranscriber();
      self.postMessage({ id, type: "ready" });
    } catch (err) {
      self.postMessage({
        id,
        type: "error",
        error: err instanceof Error ? err.message : "Could not load offline speech model.",
      });
    }
    return;
  }
  if (!audio) return;

  try {
    self.postMessage({ id, type: "status", status: "loading" });
    const transcriber = await getTranscriber();
    self.postMessage({ id, type: "status", status: "transcribing" });

    const langName = WHISPER_LANG_MAP[language];
    const options = {
      task: "transcribe",
      chunk_length_s: 30,
      stride_length_s: 5,
    };
    if (langName) {
      options.language = langName;
    }

    const result = await transcriber(audio, options);
    const transcript = (result && result.text ? result.text : "").trim();
    self.postMessage({ id, type: "result", transcript });
  } catch (err) {
    self.postMessage({
      id,
      type: "error",
      error: err instanceof Error ? err.message : "Offline speech recognition failed.",
    });
  }
});
