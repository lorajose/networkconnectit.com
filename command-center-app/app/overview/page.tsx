import { AuthShell } from "@/components/marketing/auth-shell";
import { CommandCenterLanding } from "@/components/marketing/command-center-landing";

// Public explanatory content only. This route intentionally has no session or CRM data lookup,
// so authorized members can also review the fictional walkthrough without signing out.
export default function OverviewPage() {
  return <AuthShell><CommandCenterLanding /></AuthShell>;
}
