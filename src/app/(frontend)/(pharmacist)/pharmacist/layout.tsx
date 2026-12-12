import { redirect } from "next/navigation"
import AppShell from "@/components/AppShell"
import { appAuth } from "@/lib/app-auth"

export default async function PharmacistLayout({ children }: { children: React.ReactNode }) {
  const user = await appAuth.currentUser()
  if (!user || user.role !== "pharmacist") redirect("/login/pharmacist")
  return <AppShell role="pharmacist" userName={user.fullName}>{children}</AppShell>
}
