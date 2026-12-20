import Link from "next/link";
import { ArrowLeft, Lock, Mic, ServerOff } from "lucide-react";

export const metadata = {
  title: "Privacy & Voice Data Policy",
  description:
    "How Schemely handles session profile answers, offline browser speech recognition, and external speech synthesis.",
};

export default function PrivacyPage() {
  return (
    <div className="py-section-sm md:py-gutter-xl">
      <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>

        <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            PRIVACY & DATA DISCLOSURE
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green">
            Privacy & Voice Processing Policy
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Schemely is designed so you can explore welfare schemes without accounts, logins, Aadhaar numbers, PAN cards, or persistent personal storage.
          </p>

          <div className="flex flex-col gap-gutter-md pt-2">
            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2 font-title text-title-md text-forest-green">
                <Lock className="w-4 h-4 text-brand-green" aria-hidden="true" />
                <span>1. Browser Session State Only</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Questionnaire answers and assistant profile summaries are stored only in your browser&apos;s temporary <code>sessionStorage</code> so you can inspect scheme details and press Back without re-typing. Closing the browser tab or clicking <strong>Clear saved answers</strong> erases them immediately. Our FastAPI/PostgreSQL backend stores only public scheme catalog data—never user profiles.
              </p>
            </div>

            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2 font-title text-title-md text-forest-green">
                <Mic className="w-4 h-4 text-brand-green" aria-hidden="true" />
                <span>2. Honest Voice & Third-Party Service Disclosure</span>
              </div>
              <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
                <li>
                  <strong>Cloud Speech-to-Text (<code>/service/voice/transcribe</code> &amp; <code>/service/voice/converse</code>):</strong> Audio clips uploaded via microphone capture are forwarded only for immediate request processing and are never written to Schemely&apos;s database. If the backend server has third-party AI credentials configured (Gemini, Groq, or Sarvam AI), audio clips or transcripts may be processed by that configured provider under its API terms.
                </li>
                <li>
                  <strong>Offline Whisper AI &amp; Browser Mic:</strong> Offline Whisper runs WebAssembly speech-to-text inside your browser (<code>onnx-community/whisper-base</code>) without uploading audio; Browser Mic uses your browser&apos;s native <code>SpeechRecognition</code> provider.
                </li>
                <li>
                  <strong>Assistant text parsing:</strong> Uses deterministic on-server pattern extraction first. If a free-form query contains unrecognized phrasing and an optional LLM provider key is configured on the API server, text-only extraction may invoke that configured API without storing logs.
                </li>
                <li>
                  <strong>Spoken replies (&ldquo;Speak replies aloud&rdquo;):</strong> When enabled, assistant reply text is synthesized via Microsoft Edge Neural TTS (<code>edge-tts</code>) or falls back to your browser&apos;s local <code>speechSynthesis</code>. You can turn spoken replies off anytime and use pure text input.
                </li>
                <li>
                  <strong>Nearby Office &amp; CSC Locator (<code>/service/offices/nearby</code>):</strong> Live GPS coordinates run only when you explicitly click &ldquo;Use My Live Location&rdquo;. Your coordinates or PIN code are forwarded ephemerally to India Post / OpenStreetMap Nominatim &amp; Overpass APIs to list nearby offices and are never persisted to Schemely&apos;s database.
                </li>
              </ul>
            </div>

            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2 font-title text-title-md text-forest-green">
                <ServerOff className="w-4 h-4 text-brand-green" aria-hidden="true" />
                <span>3. Zero Audio Recording Retention</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Evaluation responses return <code>Cache-Control: no-store</code>, and Schemely retains zero voice recordings or personally identifiable documents on any server.
              </p>
            </div>
          </div>

          <div className="pt-gutter-md border-t border-light-surface-container flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/about"
              className="font-label text-label-md text-brand-green hover:text-forest-green"
            >
              About Schemely & Methodology →
            </Link>
            <Link
              href="/profile"
              className="font-label text-label-md text-forest-green hover:text-brand-green"
            >
              Go to 5-Step Eligibility Check →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
