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

export function getVoiceCapabilities() {
  return api<VoiceCapabilities>("/voice/capabilities");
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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function speakAssistant(text: string, language: string) {
  return api<SpeakResponse>("/voice/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });
}

export async function transcribeAudio(
  blob: Blob,
  languageCode: string,
  mode = "codemix"
): Promise<TranscribeResponse> {
  const form = new FormData();
  form.append("file", blob, "recording.webm");
  form.append("language_code", languageCode);
  form.append("mode", mode);

  const response = await fetch("/service/voice/transcribe", {
    method: "POST",
    body: form,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Could not transcribe audio.");
  }
  return response.json();
}
