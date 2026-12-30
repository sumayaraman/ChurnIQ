import { AppShell } from "@/components/AppShell";
import { PredictionClient } from "@/components/predict/PredictionClient";

export const metadata = {
  title: "Churn Prediction",
};

export default function PredictPage() {
  return (
    <AppShell>
      <PredictionClient />
    </AppShell>
  );
}
