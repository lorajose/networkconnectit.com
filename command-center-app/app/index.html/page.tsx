import { redirect } from "next/navigation";
import { withAppBasePath } from "@/lib/app-paths";

// Compatibility for historical bookmarks on the Command Center subdomain.
export default function LegacyIndexPage() {
  redirect(withAppBasePath("/overview"));
}
