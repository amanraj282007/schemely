import { api, type Results, type Scheme } from "@/lib/api";

export interface VoiceLanguageCapability {
  code: string;
  name: string;
  native_name: string;
  bcp47: string;
  edge_voice?: string;
  stt_supported: boolean;
  tts_model: string;
  translate_supported: boolean;
  browser_fallback: boolean;
  notes: string;
}

export interface VoiceCapabilities {
  provider: string;
  provider_configured: boolean;
  tts_provider?: string;
  tts_configured?: boolean;
  no_audio_retention: boolean;
  languages: VoiceLanguageCapability[];
}

export interface ConverseResponse {
  reply: string;
  detected_language: string;
  intent: "eligibility" | "search" | "clarify";
  user_name: string | null;
  extracted_profile: Record<string, unknown>;
  newly_extracted: Record<string, unknown>;
  missing_fields: string[];
  ready_for_confirmation: boolean;
  search_filters: {
    q: string;
    category: string | null;
    state: string | null;
    level: "central" | "state" | null;
  } | null;
  search_results: Scheme[] | null;
  recommendations: Results | null;
  provider: string;
}

export interface SpeakResponse {
  audio_base64: string | null;
  content_type: string;
  model: string | null;
  speaker: string | null;
  provider: string;
  fallback_to_browser: boolean;
  detail: string | null;
}

export interface TranscribeResponse {
  transcript: string;
  detected_language: string;
  provider: string;
  mode: string;
  fallback_recommended: boolean;
  detail: string | null;
}

const SESSION_KEY_STORAGE = "schemely_session_gemini_key";

export function getSessionGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(SESSION_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

export function setSessionGeminiKey(value: string) {
  if (typeof window === "undefined") return;
  try {
    const trimmed = value.trim();
    if (trimmed) {
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, trimmed);
    } else {
      window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors
  }
}

function voiceHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const key = getSessionGeminiKey();
  return key ? { ...extra, "x-gemini-key": key } : extra;
}

export function getVoiceCapabilities() {
  return api<VoiceCapabilities>("/voice/capabilities", {
    headers: voiceHeaders(),
  });
}

export function converseAssistant(body: {
  message: string;
  language: string;
  profile: Record<string, unknown>;
  confirmed: boolean;
  history: { role: "user" | "assistant"; content: string }[];
}) {
  return api<ConverseResponse>("/voice/converse", {
    method: "POST",
    headers: voiceHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function speakAssistant(text: string, language: string) {
  return api<SpeakResponse>("/voice/speak", {
    method: "POST",
    headers: voiceHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ text, language }),
  });
}

export async function transcribeAudio(
  blob: Blob,
  languageCode: string,
  mode = "codemix"
): Promise<TranscribeResponse> {
  const form = new FormData();
  const ext = blob.type.includes("mp4") ? "recording.mp4" : "recording.webm";
  form.append("file", blob, ext);
  form.append("language_code", languageCode);
  form.append("mode", mode);

  const response = await fetch("/service/voice/transcribe", {
    method: "POST",
    headers: voiceHeaders(),
    body: form,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Could not transcribe audio.");
  }
  return response.json();
}

export async function decodeAudioBlobTo16kMono(blob: Blob): Promise<Float32Array> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const arrayBuffer = await blob.arrayBuffer();
  const ctx = new AudioCtx({ sampleRate: 16000 });
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    if (decoded.sampleRate === 16000 && decoded.numberOfChannels === 1) {
      return decoded.getChannelData(0);
    }
    const targetLen = Math.max(1, Math.round(decoded.duration * 16000));
    const offline = new OfflineAudioContext(1, targetLen, 16000);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  } finally {
    await ctx.close().catch(() => null);
  }
}
