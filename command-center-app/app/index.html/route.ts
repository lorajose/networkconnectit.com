import { withAppBasePath } from "@/lib/app-paths";

// Compatibility only: fixed same-origin destination, no account lookup or query passthrough.
export const dynamic = "force-dynamic";
function legacyRedirect(request: Request) {
  return new Response(null, { status: 307, headers: {
    Location: withAppBasePath("/overview"),
    "Cache-Control": "no-store"
  } });
}
export const GET = legacyRedirect;
export const HEAD = legacyRedirect;
