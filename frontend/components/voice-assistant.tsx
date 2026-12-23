"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Lock,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { type Results, type Scheme } from "@/lib/api";
import {
  converseAssistant,
  decodeAudioBlobTo16kMono,
  speakAssistant,
} from "@/lib/voice-api";
import { useI18n } from "@/components/i18n-provider";
import { getLanguageOption, isValidLocale } from "@/lib/i18n/languages";
import { localizeState } from "@/lib/i18n/schemes-hi";
import { LanguageSelector } from "@/components/language-selector";
import { VoiceWaveform } from "@/components/motion";
import { SchemeCard } from "@/components/catalog";
import { Button } from "@/components/ui/button";
import { localizeCheckExplanation } from "@/lib/format-rule";
import {
  clearSessionProfileState,
  mergeAssistantProfileIntoSession,
  saveSessionResults,
} from "@/lib/session-profile";
import { cn } from "@/lib/utils";

type ChatTurn = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type BrowserSpeechRecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<
    ArrayLike<{ transcript: string }> & { isFinal?: boolean; length: number }
  >;
};

type BrowserSpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: BrowserSpeechRecognitionResultEvent) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SttMode = "browser" | "whisper";

const TEST_VOICE_SAMPLES: Record<string, string> = {
  en: "Hello! I am Schemely AI. Tell me your state, age, occupation, and income, and I will find matching government schemes.",
  hi: "नमस्ते! मैं स्कीमली एआई हूँ। आप अपना राज्य, उम्र, व्यवसाय और आय बताएं, मैं आपके लिए उपयुक्त सरकारी योजनाएं खोजूँगी।",
  te: "నమస్కారం! నేను స్కీమ్లీ AI. మీ రాష్ట్రం, వయసు, వృత్తి మరియు ఆదాయం చెప్పండి, మీకు తగిన ప్రభుత్వ పథకాలను చూపిస్తాను.",
  kn: "ನಮಸ್ಕಾರ! ನಾನು ಸ್ಕೀಮ್ಲಿ AI. ನಿಮ್ಮ ರಾಜ್ಯ, ವಯಸ್ಸು, ವೃತ್ತಿ ಮತ್ತು ಆದಾಯವನ್ನು ತಿಳಿಸಿ, ನಿಮಗೆ ಸೂಕ್ತವಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುತ್ತೇನೆ.",
  mr: "नमस्कार! मी स्कीमली AI आहे. तुमचे राज्य, वय, व्यवसाय आणि उत्पन्न सांगा, मी तुमच्यासाठी योग्य सरकारी योजना शोधते.",
  ta: "வணக்கம்! நான் ஸ்கீம்லி AI. உங்கள் மாநிலம், வயது, தொழில் மற்றும் வருமானத்தைச் சொல்லுங்கள், உங்களுக்கான அரசுத் திட்டங்களைக் கண்டறிகிறேன்.",
  bn: "নমস্কার! আমি স্কিমলি এআই। আপনার রাজ্য, বয়স, পেশা ও আয় বলুন, আমি আপনার জন্য উপযুক্ত সরকারি প্রকল্প খুঁজে দেব।",
  ml: "നമസ്കാരം! ഞാൻ സ്കീംലി AI ആണ്. നിങ്ങളുടെ സംസ്ഥാനം, പ്രായം, തൊഴിൽ, വരുമാനം എന്നിവ പറയൂ, അനുയോജ്യമായ സർക്കാർ പദ്ധതികൾ കണ്ടെത്തിത്തരാം.",
  gu: "નમસ્તે! હું સ્કીમલી AI છું. તમારું રાજ્ય, ઉંમર, વ્યવસાય અને આવક જણાવો, હું તમારા માટે યોગ્ય સરકારી યોજનાઓ શોધીશ.",
  pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਸਕੀਮਲੀ AI ਹਾਂ। ਆਪਣਾ ਰਾਜ, ਉਮਰ, ਕਿੱਤਾ ਅਤੇ ਆਮਦਨ ਦੱਸੋ, ਮੈਂ ਤੁਹਾਡੇ ਲਈ ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਲੱਭਾਂਗੀ।",
  or: "ନମସ୍କାର! ମୁଁ ସ୍କିମଲି AI। ଆପଣଙ୍କ ରାଜ୍ୟ, ବୟସ, ବୃତ୍ତି ଓ ଆୟ କୁହନ୍ତୁ, ମୁଁ ଉପଯୁକ୍ତ ସରକାରୀ ଯୋଜਨਾ ଖୋଜିଦେବି।",
};

export function VoiceAssistant({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, bcp47, t } = useI18n();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [transcript, setTranscript] = useState("");
  const [profile, setProfile] = useState<Record<string, unknown>>({});
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [readyToConfirm, setReadyToConfirm] = useState(false);
  const [recommendations, setRecommendations] = useState<Results | null>(null);
  const [searchResults, setSearchResults] = useState<Scheme[] | null>(null);
  const [searchQueryUrl, setSearchQueryUrl] = useState<string>("/schemes");

  const [listeningState, setListeningState] = useState<
    "idle" | "listening" | "paused" | "processing" | "speaking"
  >("idle");
  const [audioLevel, setAudioLevel] = useState(0.35);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [sttMode, setSttMode] = useState<SttMode>("browser");
  const [whisperProgress, setWhisperProgress] = useState<number | null>(null);
  const [whisperReady, setWhisperReady] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const baseTranscriptRef = useRef("");
  const whisperWorkerRef = useRef<Worker | null>(null);
  const speechSeqRef = useRef(0);
  const isSendingRef = useRef(false);

  useEffect(() => {
    return () => {
      cleanupAudioResources();
      stopPlayback();
      if (whisperWorkerRef.current) {
        whisperWorkerRef.current.terminate();
        whisperWorkerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cleanupAudioResources() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => null);
      audioCtxRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
  }

  function stopPlayback() {
    speechSeqRef.current += 1;
    if (playbackAudioRef.current) {
      playbackAudioRef.current.onended = null;
      playbackAudioRef.current.onerror = null;
      playbackAudioRef.current.pause();
      playbackAudioRef.current.src = "";
      playbackAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setListeningState((prev) => (prev === "speaking" ? "idle" : prev));
  }

  const speakReply = useCallback(
    async (text: string, force = false, langOverride?: string) => {
      if ((!autoSpeak && !force) || !text.trim()) return;
      stopPlayback();
      const mySeq = speechSeqRef.current;
      setListeningState("speaking");
      const targetLocale = isValidLocale(langOverride) ? langOverride : locale;
      const targetBcp47 = getLanguageOption(targetLocale).bcp47;

      let ttsAudioData: { base64: string; contentType: string } | null = null;
      let shouldFallbackBrowser = false;

      try {
        const tts = await speakAssistant(text, targetLocale);
        if (mySeq !== speechSeqRef.current) return;
        if (tts.audio_base64 && !tts.fallback_to_browser) {
          ttsAudioData = {
            base64: tts.audio_base64,
            contentType: tts.content_type || "audio/mpeg",
          };
        } else {
          shouldFallbackBrowser = true;
        }
      } catch {
        if (mySeq !== speechSeqRef.current) return;
        shouldFallbackBrowser = true;
      }

      if (ttsAudioData) {
        try {
          const audio = new Audio(
            `data:${ttsAudioData.contentType};base64,${ttsAudioData.base64}`
          );
          playbackAudioRef.current = audio;
          audio.onended = () => {
            if (mySeq === speechSeqRef.current) setListeningState("idle");
          };
          audio.onerror = () => {
            if (mySeq === speechSeqRef.current) setListeningState("idle");
          };
          await audio.play();
        } catch {
          if (mySeq === speechSeqRef.current) setListeningState("idle");
        }
        return;
      }

      if (
        shouldFallbackBrowser &&
        mySeq === speechSeqRef.current &&
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetBcp47;
        utterance.onend = () => {
          if (mySeq === speechSeqRef.current) setListeningState("idle");
        };
        utterance.onerror = () => {
          if (mySeq === speechSeqRef.current) setListeningState("idle");
        };
        window.speechSynthesis.speak(utterance);
      } else if (mySeq === speechSeqRef.current) {
        setListeningState("idle");
      }
    },
    [autoSpeak, locale]
  );

  async function transcribeWithWhisperWorker(blob: Blob): Promise<string> {
    setStatusNotice(t.assistant.preparingWhisper);
    const pcm = await decodeAudioBlobTo16kMono(blob);
    return new Promise((resolve, reject) => {
      if (!whisperWorkerRef.current) {
        whisperWorkerRef.current = new Worker("/whisper-worker.js", {
          type: "module",
        });
      }
      const worker = whisperWorkerRef.current;
      const jobId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const handleMessage = (event: MessageEvent) => {
        const msg = event.data || {};
        if (msg.type === "progress" && typeof msg.progress === "number") {
          setWhisperProgress(msg.progress);
          setStatusNotice(
            `${t.assistant.whisperLoading} (${msg.progress}%)...`
          );
          return;
        }
        if (msg.id !== jobId) return;
        if (msg.type === "status" && msg.status === "transcribing") {
          setWhisperProgress(null);
          setWhisperReady(true);
          setStatusNotice(t.assistant.preparingWhisper);
          return;
        }
        if (msg.type === "result") {
          setWhisperProgress(null);
          setWhisperReady(true);
          worker.removeEventListener("message", handleMessage);
          resolve(String(msg.transcript || "").trim());
        } else if (msg.type === "error") {
          setWhisperProgress(null);
          worker.removeEventListener("message", handleMessage);
          reject(new Error(msg.error || "Offline speech recognition failed."));
        }
      };

      worker.addEventListener("message", handleMessage);
      worker.postMessage({ id: jobId, audio: pcm, language: locale });
    });
  }

  function preloadWhisperModel() {
    setErrorMsg("");
    setWhisperProgress(0);
    setStatusNotice(`${t.assistant.whisperLoading}...`);
    if (!whisperWorkerRef.current) {
      whisperWorkerRef.current = new Worker("/whisper-worker.js", {
        type: "module",
      });
    }
    const worker = whisperWorkerRef.current;
    const jobId = `preload-${Date.now()}`;
    const onMsg = (event: MessageEvent) => {
      const msg = event.data || {};
      if (msg.type === "progress" && typeof msg.progress === "number") {
        setWhisperProgress(msg.progress);
        setStatusNotice(`${t.assistant.whisperLoading} (${msg.progress}%)...`);
      } else if (msg.id === jobId && msg.type === "ready") {
        worker.removeEventListener("message", onMsg);
        setWhisperProgress(null);
        setWhisperReady(true);
        setStatusNotice(t.assistant.whisperReady);
      } else if (msg.id === jobId && msg.type === "error") {
        worker.removeEventListener("message", onMsg);
        setWhisperProgress(null);
        setErrorMsg(String(msg.error || "Could not load offline speech model."));
      }
    };
    worker.addEventListener("message", onMsg);
    worker.postMessage({ id: jobId, type: "preload" });
  }

  async function startMediaRecorder() {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setStatusNotice(t.assistant.micUnsupported);
      setListeningState("idle");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor();
        audioCtxRef.current = ctx;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        const source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          const avg =
            data.reduce((sum, val) => sum + val, 0) /
            Math.max(1, data.length * 255);
          setAudioLevel(Math.min(1, Math.max(0.18, avg * 2.5)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setListeningState("listening");
    } catch {
      cleanupAudioResources();
      setErrorMsg(t.assistant.micDenied);
      setListeningState("idle");
    }
  }

  function startBrowserRecognition(langToUse: string) {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setStatusNotice(
        t.assistant.switchingToWhisper
      );
      startMediaRecorder();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = langToUse;
      recognition.continuous = true;
      recognition.interimResults = true;
      baseTranscriptRef.current = transcript.trim();
      let finalizedSegment = "";

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex || 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalizedSegment = [finalizedSegment, piece.trim()]
              .filter(Boolean)
              .join(" ");
          } else {
            interim += piece;
          }
        }
        const combined = [baseTranscriptRef.current, finalizedSegment, interim.trim()]
          .filter(Boolean)
          .join(" ");
        if (combined) setTranscript(combined);
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setErrorMsg(t.assistant.micDenied);
          setListeningState("idle");
        } else if (
          event.error === "language-not-supported" ||
          event.error === "network" ||
          event.error === "not-available"
        ) {
          try {
            recognition.abort();
          } catch {
            // Ignore
          }
          recognitionRef.current = null;
          setStatusNotice(t.assistant.switchingToWhisper);
          startMediaRecorder();
        } else if (event.error === "no-speech") {
          setStatusNotice(t.assistant.noClearSpeech);
          setListeningState("idle");
        } else {
          setStatusNotice(t.assistant.micUnsupported);
          setListeningState("idle");
        }
      };

      recognition.onend = () => {
        setListeningState((prev) => (prev === "listening" ? "idle" : prev));
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListeningState("listening");
    } catch {
      startMediaRecorder();
    }
  }

  async function startListening() {
    setErrorMsg("");
    setStatusNotice("");
    stopPlayback();

    if (sttMode === "whisper") {
      await startMediaRecorder();
      return;
    }
    startBrowserRecognition(bcp47);
  }

  function togglePauseResume() {
    if (mediaRecorderRef.current) {
      if (
        listeningState === "listening" &&
        mediaRecorderRef.current.state === "recording"
      ) {
        mediaRecorderRef.current.pause();
        setListeningState("paused");
      } else if (
        listeningState === "paused" &&
        mediaRecorderRef.current.state === "paused"
      ) {
        mediaRecorderRef.current.resume();
        setListeningState("listening");
      }
    }
  }

  async function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListeningState("idle");
      return;
    }

    const recorder = mediaRecorderRef.current;
    if (!recorder) {
      setListeningState("idle");
      return;
    }

    setListeningState("processing");
    const audioBlob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(
          new Blob(audioChunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          })
        );
      };
      recorder.stop();
    });
    mediaRecorderRef.current = null;
    cleanupAudioResources();

    try {
      const text = await transcribeWithWhisperWorker(audioBlob);
      if (text) {
        setTranscript((prev) => [prev.trim(), text].filter(Boolean).join(" "));
        setStatusNotice("");
      } else {
        setStatusNotice(t.assistant.noClearSpeech);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.states.errorDesc);
    } finally {
      setListeningState("idle");
    }
  }

  function cancelListening() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    cleanupAudioResources();
    setListeningState("idle");
  }

  async function sendTurn(textToSend: string, confirmed = false) {
    if (isSendingRef.current) return;
    const trimmed = textToSend.trim();
    if (!trimmed && !confirmed) return;

    isSendingRef.current = true;
    stopPlayback();
    const outgoingText = trimmed || t.assistant.confirmAndCheck;
    setErrorMsg("");
    setStatusNotice("");
    setListeningState("processing");

    const nextMessages: ChatTurn[] = [
      ...messages,
      { id: `${Date.now()}-u`, role: "user", content: outgoingText },
    ];
    setMessages(nextMessages);
    if (!confirmed) setTranscript("");

    try {
      const res = await converseAssistant({
        message: outgoingText,
        language: locale,
        profile,
        confirmed,
        history: nextMessages.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      setProfile(res.extracted_profile);
      mergeAssistantProfileIntoSession(res.extracted_profile);
      setMissingFields(res.missing_fields);
      setReadyToConfirm(res.ready_for_confirmation);
      if (
        isValidLocale(res.detected_language) &&
        res.detected_language !== "en" &&
        res.detected_language !== locale
      ) {
        setLocale(res.detected_language);
      }
      if (res.recommendations) {
        saveSessionResults(res.recommendations);
        setRecommendations(res.recommendations);
        setSearchResults(null);
      } else if (res.search_results) {
        setSearchResults(res.search_results);
        if (res.search_filters) {
          const sp = new URLSearchParams();
          if (res.search_filters.category)
            sp.set("category", res.search_filters.category);
          if (res.search_filters.state) sp.set("state", res.search_filters.state);
          if (res.search_filters.level) sp.set("level", res.search_filters.level);
          setSearchQueryUrl(`/schemes?${sp.toString()}`);
        }
      }

      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-a`, role: "assistant", content: res.reply },
      ]);

      setListeningState("idle");
      await speakReply(res.reply, false, res.detected_language);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.states.errorDesc);
      setListeningState("idle");
    } finally {
      isSendingRef.current = false;
    }
  }

  function resetAll() {
    cancelListening();
    stopPlayback();
    clearSessionProfileState();
    setMessages([]);
    setTranscript("");
    setProfile({});
    setMissingFields([]);
    setReadyToConfirm(false);
    setRecommendations(null);
    setSearchResults(null);
    setErrorMsg("");
    setStatusNotice("");
  }

  function removeProfileField(key: string) {
    setProfile((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const profileEntries = Object.entries(profile).filter(
    ([, val]) => val !== null && val !== undefined && val !== ""
  );

  const statusText =
    listeningState === "listening"
      ? t.assistant.listeningStatus
      : listeningState === "processing"
        ? t.assistant.processingStatus
        : listeningState === "speaking"
          ? t.assistant.speakingStatus
          : t.assistant.readyStatus;

  const activeVoiceBadge =
    sttMode === "whisper"
      ? t.assistant.whisperBadge
      : t.assistant.neuralBadge;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {!compact && (
        <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-brand-green uppercase tracking-wider">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{t.assistant.eyebrow}</span>
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                {t.assistant.title}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl text-pretty">
                {t.assistant.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <LanguageSelector />
              <span className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-green-container text-on-green-container font-mono text-mono-sm">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{activeVoiceBadge}</span>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
          {/* Animated Multi-Ring Voice Orb + Mode Switcher + Waveform */}
          <div className="bg-light-surface-container-low rounded-xl border border-light-outline-variant p-gutter-lg flex flex-col items-center text-center gap-gutter-md">
            {/* Engine Mode Selector */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 bg-pure-white p-1 rounded-lg border border-light-outline-variant">
              {(
                [
                  { id: "browser", label: t.assistant.modeBrowser },
                  { id: "whisper", label: t.assistant.modeWhisper },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSttMode(m.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md font-mono text-mono-sm cursor-pointer transition-colors",
                    sttMode === m.id
                      ? "bg-forest-green text-pure-white"
                      : "text-light-on-surface-variant hover:text-forest-green"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {sttMode === "whisper" && (
              <div className="w-full max-w-sm flex flex-col items-center gap-1.5">
                {whisperProgress !== null ? (
                  <div className="w-full flex flex-col gap-1">
                    <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className="h-full bg-brand-green rounded-full transition-all duration-200"
                        style={{ width: `${Math.max(5, Math.min(100, whisperProgress))}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-forest-green">
                      {t.assistant.whisperLoading} · {whisperProgress}%
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={whisperReady}
                    onClick={preloadWhisperModel}
                    className={cn(
                      "px-3 py-1 rounded-md border font-mono text-mono-sm transition-colors",
                      whisperReady
                        ? "bg-green-container border-brand-green/40 text-on-green-container"
                        : "bg-pure-white border-light-outline-variant hover:border-brand-green text-forest-green cursor-pointer"
                    )}
                  >
                    {whisperReady ? `✓ ${t.assistant.whisperReady}` : t.assistant.preloadWhisper}
                  </button>
                )}
              </div>
            )}

            <div className="relative flex items-center justify-center my-2">
              {(listeningState === "listening" || listeningState === "speaking") && (
                <>
                  <motion.span
                    aria-hidden="true"
                    className={cn(
                      "absolute w-28 h-28 rounded-full",
                      listeningState === "speaking" ? "bg-saffron/25" : "bg-brand-green/20"
                    )}
                    animate={{
                      scale: [1, 1.28 + audioLevel * 0.35, 1],
                      opacity: [0.65, 0.15, 0.65],
                    }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.span
                    aria-hidden="true"
                    className="absolute w-36 h-36 rounded-full border-2 border-brand-green/25"
                    animate={{ scale: [0.95, 1.2 + audioLevel * 0.25, 0.95], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2.0, repeat: Infinity, ease: "easeOut" }}
                  />
                </>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={
                  listeningState === "listening" || listeningState === "paused"
                    ? stopListening
                    : startListening
                }
                aria-label={
                  listeningState === "listening"
                    ? t.assistant.micStop
                    : t.assistant.micStart
                }
                className={cn(
                  "relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-green/40",
                  listeningState === "listening"
                    ? "bg-light-error text-pure-white ring-4 ring-light-error/25"
                    : listeningState === "speaking"
                      ? "bg-saffron text-light-on-tertiary ring-4 ring-saffron/30"
                      : "bg-forest-green text-pure-white hover:bg-brand-green"
                )}
              >
                {listeningState === "listening" ? (
                  <Square className="w-7 h-7" aria-hidden="true" />
                ) : (
                  <Mic className="w-8 h-8" aria-hidden="true" />
                )}
              </motion.button>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="font-label text-label-md text-forest-green">
                {statusText}
              </span>
              <VoiceWaveform
                active={listeningState === "listening"}
                speaking={listeningState === "speaking"}
                level={audioLevel}
              />
            </div>

            {/* Mic & Audio Controls */}
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {(listeningState === "listening" || listeningState === "paused") && (
                <>
                  {sttMode === "whisper" && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={togglePauseResume}
                    >
                      {listeningState === "paused" ? (
                        <>
                          <Play className="w-4 h-4" aria-hidden="true" />
                          <span>{t.assistant.micResume}</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-4 h-4" aria-hidden="true" />
                          <span>{t.assistant.micPause}</span>
                        </>
                      )}
                    </Button>
                  )}
                  <Button type="button" onClick={stopListening}>
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                    <span>{t.assistant.micStop}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={cancelListening}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>{t.assistant.micCancel}</span>
                  </Button>
                </>
              )}

              <button
                type="button"
                aria-pressed={autoSpeak}
                onClick={() => {
                  if (autoSpeak) stopPlayback();
                  setAutoSpeak((v) => !v);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-2 rounded-md border font-label text-label-md cursor-pointer transition-colors duration-state-change",
                  autoSpeak
                    ? "bg-green-container border-brand-green/40 text-on-green-container"
                    : "bg-pure-white border-light-outline-variant text-light-on-surface-variant"
                )}
              >
                {autoSpeak ? (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t.assistant.autoSpeakLabel}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  speakReply(
                    TEST_VOICE_SAMPLES[locale] || TEST_VOICE_SAMPLES.en,
                    true
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-pure-white hover:border-brand-green font-label text-label-md text-forest-green cursor-pointer transition-colors duration-state-change"
              >
                <Play className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                <span>{t.assistant.testVoice}</span>
              </button>

              {listeningState === "speaking" && (
                <Button type="button" variant="secondary" onClick={stopPlayback}>
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.assistant.stopSpeaking}</span>
                </Button>
              )}
            </div>
            <p className="text-center font-body text-xs text-light-on-surface-variant max-w-md mx-auto">
              {t.assistant.consentNote}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-light-error/30 bg-light-error-container/40 px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-error-container"
            >
              {errorMsg}
            </div>
          )}

          {statusNotice && (
            <div
              role="status"
              className="rounded-lg border border-saffron/50 bg-saffron-container/60 px-gutter-md py-gutter-sm font-body text-body-sm text-on-saffron-container"
            >
              {statusNotice}
            </div>
          )}

          {/* Conversation History */}
          {messages.length > 0 && (
            <div
              aria-live="polite"
              className="flex flex-col gap-gutter-sm max-h-72 overflow-y-auto pr-1"
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "rounded-lg px-gutter-md py-gutter-sm max-w-[90%] font-body text-body-md",
                      msg.role === "user"
                        ? "self-end bg-forest-green text-pure-white"
                        : "self-start bg-light-surface-container-low border border-light-outline-variant text-light-on-surface"
                    )}
                  >
                    {msg.content}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Quick-Reply Chips for Missing Student Education or Key Attributes */}
          {missingFields.includes("education") && listeningState !== "processing" && (
            <div className="rounded-lg border border-saffron/40 bg-saffron-container/30 p-gutter-sm flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-forest-green">
                {t.assistant.quickReplyLabel} {t.questionnaire.questions.education}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "higher_secondary", msg: "My education level is higher secondary" },
                    { key: "undergraduate", msg: "My education level is undergraduate" },
                    { key: "diploma", msg: "My education level is diploma" },
                    { key: "postgraduate", msg: "My education level is postgraduate" },
                  ] as const
                ).map((opt) => {
                  const chipLabel = t.questionnaire.options[opt.key] || opt.key;
                  const outgoing = locale === "en" ? opt.msg : chipLabel;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => sendTurn(outgoing, false)}
                      className="px-3 py-1.5 rounded-full bg-pure-white border border-brand-green/40 hover:bg-forest-green hover:text-pure-white font-label text-label-sm text-forest-green cursor-pointer transition-colors"
                    >
                      {chipLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Transcript Review / Text Input Fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendTurn(transcript, false);
            }}
            className="flex flex-col gap-gutter-sm"
          >
            <label
              htmlFor="assistant-transcript"
              className="font-label text-label-md text-forest-green"
            >
              {t.assistant.transcriptLabel}
            </label>
            <textarea
              id="assistant-transcript"
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={t.assistant.transcriptPlaceholder}
              className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
            />
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {t.assistant.textFallbackHint}
              </span>
              <Button
                type="submit"
                disabled={listeningState === "processing" || !transcript.trim()}
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{t.assistant.sendTranscript}</span>
              </Button>
            </div>
          </form>

          {/* Suggested Prompts */}
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-surface-container">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
              {t.assistant.suggestedLabel}
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {t.assistant.suggestions.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  disabled={listeningState === "processing"}
                  onClick={() => sendTurn(sample, false)}
                  className="text-left px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-brand-green font-body text-body-sm text-forest-green transition-colors duration-state-change cursor-pointer disabled:opacity-50"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Extracted Profile & Confirmation Panel */}
        <aside className="lg:col-span-5 bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-forest-green">
              {t.assistant.extractedTitle}
            </h2>
            {profileEntries.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 font-label text-label-md text-brand-green hover:text-forest-green cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.assistant.clearProfile}</span>
              </button>
            )}
          </div>

          {profileEntries.length > 0 ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md">
              {profileEntries.map(([key, value]) => {
                const label =
                  t.questionnaire.questions[key] ||
                  key.replaceAll("_", " ");
                const displayVal =
                  typeof value === "boolean"
                    ? value
                      ? t.questionnaire.options.yes
                      : t.questionnaire.options.no
                    : key === "income" && typeof value === "number"
                      ? `₹${value.toLocaleString("en-IN")}`
                      : key === "landholding"
                        ? `${value} ha`
                        : key === "state"
                          ? localizeState(String(value), locale) || String(value)
                          : t.questionnaire.options[String(value)] ||
                            String(value).replaceAll("_", " ");

                return (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-2 bg-pure-white rounded-md border border-light-outline-variant px-3 py-2"
                  >
                    <div className="flex flex-col">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">
                        {label}
                      </dt>
                      <dd className="font-title text-title-md text-forest-green">
                        {displayVal}
                      </dd>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      onClick={() => removeProfileField(key)}
                      className="text-light-on-surface-variant hover:text-light-error cursor-pointer p-0.5"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </dl>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md">
              {t.assistant.extractedEmpty}
            </p>
          )}

          {missingFields.length > 0 && profileEntries.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-saffron-container">
                {t.assistant.missingFieldsLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {missingFields.map((field) => (
                  <span
                    key={field}
                    className="px-2.5 py-0.5 rounded-full bg-saffron-container text-on-saffron-container font-label text-label-sm"
                  >
                    {t.questionnaire.questions[field] || field}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-surface-container">
            <Button
              type="button"
              disabled={
                profileEntries.length === 0 || listeningState === "processing"
              }
              onClick={() => sendTurn(t.assistant.confirmAndCheck, true)}
              className={cn(
                readyToConfirm && "ring-2 ring-saffron ring-offset-2"
              )}
            >
              <span>{t.assistant.confirmAndCheck}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>

            <Button asChild variant="secondary">
              <Link href="/profile">{t.assistant.continueForm}</Link>
            </Button>

            <div className="flex items-start gap-2 text-light-on-surface-variant pt-1">
              <Lock className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm">
                {t.assistant.consentNote}{" "}
                <span className="font-mono text-mono-sm text-forest-green">
                  ({t.assistant.privacyBadge})
                </span>
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Direct Search Results */}
      {searchResults && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md flex-wrap">
            <h2 className="font-headline text-headline-md text-forest-green">
              {t.assistant.searchResultsTitle} ({searchResults.length})
            </h2>
            <Link
              href={searchQueryUrl}
              className="inline-flex items-center gap-1 font-label text-label-md text-brand-green hover:text-forest-green"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {searchResults.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        </section>
      )}

      {/* Real Eligibility Recommendations */}
      {recommendations && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="p-gutter-md rounded-lg bg-pure-white border border-light-outline-variant flex items-center justify-between">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.results.likelyTitle}
                </p>
                <p className="font-headline text-headline-md text-forest-green tabular-nums">
                  {recommendations.counts.likely}
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-green-container text-on-green-container font-label text-label-md">
                {t.results.likelyBadge}
              </span>
            </div>

            <div className="p-gutter-md rounded-lg bg-pure-white border border-light-outline-variant flex items-center justify-between">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.results.possibleTitle}
                </p>
                <p className="font-headline text-headline-md text-forest-green tabular-nums">
                  {recommendations.counts.possible}
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container font-label text-label-md">
                {t.results.possibleBadge}
              </span>
            </div>

            <div className="p-gutter-md rounded-lg bg-pure-white border border-light-outline-variant flex items-center justify-between">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.results.ineligibleTitle}
                </p>
                <p className="font-headline text-headline-md text-forest-green tabular-nums">
                  {recommendations.counts.ineligible}
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {recommendations.items.length} {t.results.totalSuffix}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {recommendations.items.slice(0, 12).map((entry) => (
              <SchemeCard
                key={entry.scheme.id}
                scheme={entry.scheme}
                status={entry.status}
              >
                <details className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
                  <summary className="font-label text-label-md text-forest-green cursor-pointer list-none flex items-center justify-between">
                    <span>{t.results.whyStatus}</span>
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </summary>
                  <ul className="mt-gutter-sm flex flex-col gap-gutter-xs">
                    {entry.checks.map((check, i) => {
                      const Icon =
                        check.outcome === "pass"
                          ? CheckCircle2
                          : check.outcome === "fail"
                            ? XCircle
                            : CircleHelp;
                      const label =
                        check.outcome === "pass"
                          ? t.results.met
                          : check.outcome === "fail"
                            ? t.results.unmet
                            : t.results.missing;
                      const iconColor =
                        check.outcome === "pass"
                          ? "text-brand-green"
                          : check.outcome === "fail"
                            ? "text-light-error"
                            : "text-on-saffron-container";
                      return (
                        <li
                          key={i}
                          className="flex items-start gap-gutter-xs font-body text-body-sm text-light-on-surface"
                        >
                          <Icon
                            className={cn("w-4 h-4 shrink-0 mt-0.5", iconColor)}
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="font-label">{label}</strong>{" "}
                            {localizeCheckExplanation(check, t, locale)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </SchemeCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
