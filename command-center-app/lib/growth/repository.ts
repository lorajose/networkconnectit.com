import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { scopedOrganizationId, canViewSensitiveOperationsFinancials, type OperationsActor } from "@/lib/company-operations/policy";
import { normalizeOpportunity, type Stage } from "./policy";

export type Opportunity = { id: string; title: string; customer: string; contact: string | null; source: string | null; stage: Stage; value: Prisma.Decimal | null; nextAction: string | null; followUpOn: Date | null; notes: string | null; projectId: string | null; estimateId: string | null; version: number };
export async function saveOpportunity(actor: OperationsActor, requested: string, input: Record<string, string>) {
  const organizationId = scopedOrganizationId(actor, requested);
  const data = normalizeOpportunity(input);
  const version = Number(input.version);
  if (input.id && (!Number.isSafeInteger(version) || version < 1)) throw new Error("Versión inválida. Recarga el tablero.");
  await prisma.$transaction(async tx => {
    for (const [table, id] of [["ProjectInstallation", data.projectId], ["Estimate", data.estimateId]] as const) {
      if (!id) continue;
      const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`SELECT id FROM ${Prisma.raw(table)} WHERE id=${id} AND organizationId=${organizationId} LIMIT 1`);
      if (!rows.length) throw new Error("El proyecto o la cotización no pertenece a esta empresa.");
    }
    if (input.id) {
      const changed = await tx.$executeRaw(Prisma.sql`UPDATE GrowthOpportunity SET title=${data.title}, customer=${data.customer}, contact=${data.contact}, source=${data.source}, stage=${data.stage}, value=${data.value}, nextAction=${data.nextAction}, followUpOn=${data.followUpOn}, notes=${data.notes}, projectId=${data.projectId}, estimateId=${data.estimateId}, version=version+1, updatedAt=NOW(3) WHERE id=${input.id} AND organizationId=${organizationId} AND version=${version}`);
      if (!changed) throw new Error("La oportunidad cambió o no está disponible. Recarga antes de editar.");
    } else {
      await tx.$executeRaw(Prisma.sql`INSERT INTO GrowthOpportunity (id,organizationId,title,customer,contact,source,stage,value,nextAction,followUpOn,notes,projectId,estimateId) VALUES (${randomUUID()},${organizationId},${data.title},${data.customer},${data.contact},${data.source},${data.stage},${data.value},${data.nextAction},${data.followUpOn},${data.notes},${data.projectId},${data.estimateId})`);
    }
  });
}

export async function getGrowthSnapshot(actor: OperationsActor, requested: string) {
  // The same administrator-only, server-side scope guard protects reads and writes.
  const organizationId = scopedOrganizationId(actor, requested);
  const [opportunities, pipeline, projects, estimates, documents, financials, projectCount] = await Promise.all([
    prisma.$queryRaw<Opportunity[]>(Prisma.sql`SELECT id,title,customer,contact,source,stage,value,nextAction,followUpOn,notes,projectId,estimateId,version FROM GrowthOpportunity WHERE organizationId=${organizationId} ORDER BY CASE WHEN stage IN ('WON','LOST','ARCHIVED') THEN 1 ELSE 0 END, followUpOn IS NULL, followUpOn, updatedAt DESC LIMIT 100`),
    prisma.$queryRaw<Array<{ stage: Stage; count: bigint; value: Prisma.Decimal; unknown: bigint }>>(Prisma.sql`SELECT stage,COUNT(*) AS count,COALESCE(SUM(value),0) AS value,SUM(value IS NULL) AS unknown FROM GrowthOpportunity WHERE organizationId=${organizationId} GROUP BY stage`),
    prisma.projectInstallation.findMany({ where: { organizationId }, select: { id:true, name:true, status:true, projectCode:true }, orderBy:{updatedAt:"desc"}, take:100 }),
    prisma.$queryRaw<Array<{ id:string; title:string; estimateNumber:string; status:string; total:Prisma.Decimal }>>(Prisma.sql`SELECT id,title,estimateNumber,status,total FROM Estimate WHERE organizationId=${organizationId} ORDER BY updatedAt DESC LIMIT 100`),
    prisma.$queryRaw<Array<{ id:string; fileName:string; documentType:string; bidId:string; title:string }>>(Prisma.sql`SELECT d.id,d.fileName,d.documentType,b.id AS bidId,b.title FROM BidDocument d JOIN BidWorkspace b ON b.id=d.bidWorkspaceId AND b.organizationId=d.organizationId WHERE d.organizationId=${organizationId} ORDER BY d.createdAt DESC LIMIT 30`),
    canViewSensitiveOperationsFinancials(actor) ? prisma.$queryRaw<Array<{ invoiced:Prisma.Decimal; collected:Prisma.Decimal; outstanding:Prisma.Decimal; expenses:Prisma.Decimal; labor:Prisma.Decimal; overdue:bigint }>>(Prisma.sql`SELECT
      (SELECT COALESCE(SUM(totalAmount),0) FROM OperationsInvoice WHERE organizationId=${organizationId} AND status IN ('SENT','PAID','OVERDUE')) AS invoiced,
      (SELECT COALESCE(SUM(paidAmount),0) FROM OperationsInvoice WHERE organizationId=${organizationId} AND status IN ('SENT','PAID','OVERDUE')) AS collected,
      (SELECT COALESCE(SUM(GREATEST(totalAmount-paidAmount,0)),0) FROM OperationsInvoice WHERE organizationId=${organizationId} AND status IN ('SENT','PAID','OVERDUE')) AS outstanding,
      (SELECT COALESCE(SUM(amount),0) FROM OperationsExpense WHERE organizationId=${organizationId}) AS expenses,
      (SELECT COALESCE(SUM((regularHours+overtimeHours*1.5)*COALESCE(hourlyPayRateSnapshot,0)),0) FROM OperationsTimeEntry WHERE organizationId=${organizationId} AND status IN ('DRAFT','SUBMITTED','APPROVED')) AS labor,
      (SELECT COUNT(*) FROM OperationsInvoice WHERE organizationId=${organizationId} AND status IN ('SENT','OVERDUE') AND dueDate < NOW() AND paidAmount < totalAmount) AS overdue`) : Promise.resolve(null),
    prisma.projectInstallation.count({where:{organizationId,status:{notIn:["COMPLETE","ARCHIVED"]}}})
  ]);
  return { opportunities,pipeline,projects,estimates,documents,financials:financials?.[0] ?? null,projectCount };
}
