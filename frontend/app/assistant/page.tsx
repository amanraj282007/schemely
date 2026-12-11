import { VoiceAssistant } from "@/components/voice-assistant";

export const metadata = {
  title: "Schemely AI Voice Assistant",
  description:
    "Speak naturally in 11 Indian languages to extract your profile and receive explainable government scheme recommendations.",
};

export default function AssistantPage() {
  return (
    <div className="py-section-sm">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
        <VoiceAssistant />
      </div>
    </div>
  );
}
