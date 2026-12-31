"use server";
import { revalidatePath } from "next/cache";
import { requireRoles } from "@/lib/auth";
import { routeAccess } from "@/lib/rbac";
import { saveOpportunity } from "@/lib/growth/repository";
import { normalizeOpportunity } from "@/lib/growth/policy";
export async function saveOpportunityAction(_previous: { error: string; success: boolean }, form: FormData) {
  const user = await requireRoles(routeAccess.growth);
  const input = Object.fromEntries(["id","version","title","customer","contact","source","stage","value","nextAction","followUpOn","notes","projectId","estimateId"].map(key => [key,String(form.get(key) ?? "")]));
  try { normalizeOpportunity(input); } catch (error) { return { error: error instanceof Error ? error.message : "Revisa los campos.", success: false }; }
  try { await saveOpportunity(user, String(form.get("organizationId") ?? ""), input); }
  catch { return { error: "No se pudo guardar. Comprueba los permisos y los vínculos, o recarga si otro usuario editó esta oportunidad.", success: false }; }
  revalidatePath("/growth");
  return { error: "", success: true };
}
