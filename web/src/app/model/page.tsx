import { AppShell } from "@/components/AppShell";
import { ModelClient } from "@/components/model/ModelClient";
import { modelMetrics } from "@/lib/data";

export const metadata = {
  title: "Model Performance",
};

export default function ModelPage() {
  return (
    <AppShell>
      <ModelClient metrics={modelMetrics} />
    </AppShell>
  );
}
