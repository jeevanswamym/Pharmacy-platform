import AppShell from "@/components/AppShell"
import { appAuth } from "@/lib/app-auth"

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const user = await appAuth.currentUser()
  return <AppShell role="customer" userName={user?.role === "customer" ? user.fullName : undefined}>{children}</AppShell>
}
