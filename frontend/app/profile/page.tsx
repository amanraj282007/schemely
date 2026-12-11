export const dynamic = "force-dynamic";

import { api } from "@/lib/api";
import { Questionnaire } from "@/components/questionnaire";

export const metadata = {
  title: "Personalized Eligibility Check",
  description:
    "Complete a five-step questionnaire to see central and state welfare schemes matched to your household profile.",
};

export default async function Profile() {
  const states = await api<string[]>("/states");
  return <Questionnaire states={states} />;
}
