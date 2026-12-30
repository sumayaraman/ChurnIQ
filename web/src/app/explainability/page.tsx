import { AppShell } from "@/components/AppShell";
import { ExplainabilityClient } from "@/components/explainability/ExplainabilityClient";
import { shapData } from "@/lib/data";

export const metadata = {
  title: "Explainable AI",
};

export default function ExplainabilityPage() {
  return (
    <AppShell>
      <ExplainabilityClient shapData={shapData} />
    </AppShell>
  );
}
