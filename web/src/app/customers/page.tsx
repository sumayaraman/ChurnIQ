import { AppShell } from "@/components/AppShell";
import { CustomersClient } from "@/components/customers/CustomersClient";

export const metadata = {
  title: "Customer Explorer",
};

export default function CustomersPage() {
  return (
    <AppShell>
      <CustomersClient />
    </AppShell>
  );
}
