import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/marketing/auth-shell";
import { CommandCenterLanding } from "@/components/marketing/command-center-landing";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");
  return <AuthShell><CommandCenterLanding /></AuthShell>;
}
