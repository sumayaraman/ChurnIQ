import { AppShell } from "@/components/AppShell";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { sqlInsights } from "@/lib/data";

export const metadata = {
  title: "Analytics Dashboard",
};

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardClient sqlInsights={sqlInsights} />
    </AppShell>
  );
}
