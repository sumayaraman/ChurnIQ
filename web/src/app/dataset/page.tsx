import { AppShell } from "@/components/AppShell";
import { DatasetClient } from "@/components/dataset/DatasetClient";

export const metadata = {
  title: "Dataset Explorer",
};

export default function DatasetPage() {
  return (
    <AppShell>
      <DatasetClient />
    </AppShell>
  );
}
