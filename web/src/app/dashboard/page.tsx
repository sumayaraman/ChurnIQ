import { AppShell } from "@/components/AppShell";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { modelMetrics, sqlInsights } from "@/lib/data";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardClient sqlInsights={sqlInsights} modelMetrics={modelMetrics} />
    </AppShell>
  );
}
