import { calendarDate, nonNegativeDecimal, requiredText } from "../company-operations/policy";
export const stages = ["NEW", "QUALIFIED", "QUOTED", "NEGOTIATION", "WON", "LOST", "ARCHIVED"] as const;
export type Stage = typeof stages[number];
export const stageLabels: Record<Stage, string> = { NEW: "Nueva", QUALIFIED: "Calificada", QUOTED: "Cotizada", NEGOTIATION: "Negociación", WON: "Ganada", LOST: "Perdida", ARCHIVED: "Archivada" };
export function normalizeOpportunity(input: Record<string, string>) {
  if (!stages.includes(input.stage as Stage)) throw new Error("Selecciona una etapa válida.");
  const value = input.value.trim() ? Number(input.value) : null;
  if (value !== null) nonNegativeDecimal(value, "Valor", 9999999999.99);
  const optional = (key: string, max: number) => input[key]?.trim() ? requiredText(input[key], key, max) : null;
  return { title: requiredText(input.title, "Oportunidad", 191), customer: requiredText(input.customer, "Cliente", 191), stage: input.stage as Stage, value,
    nextAction: optional("nextAction", 500), followUpOn: input.followUpOn ? calendarDate(input.followUpOn, "Seguimiento") : null,
    contact: optional("contact", 255), source: optional("source", 191), notes: optional("notes", 4000),
    projectId: optional("projectId", 191), estimateId: optional("estimateId", 191) };
}
export function isOpenStage(stage: string) { return !["WON", "LOST", "ARCHIVED"].includes(stage); }
export function followUpDue(day: string | null, stage: string, today: string) { return Boolean(day && day <= today && isOpenStage(stage)); }
