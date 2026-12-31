"use client";
import { useFormState, useFormStatus } from "react-dom";
import { saveOpportunityAction } from "./actions";
import { stages, stageLabels, type Stage } from "@/lib/growth/policy";
type Values = { id?:string; version?:number; title?:string; customer?:string; contact?:string|null; source?:string|null; stage?:Stage; value?:string; nextAction?:string|null; followUpOn?:string; notes?:string|null; projectId?:string|null; estimateId?:string|null };
const field = "mt-1 w-full rounded-xl border border-border bg-background p-3 text-base";
function Submit() { const { pending } = useFormStatus(); return <button disabled={pending} className="rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50">{pending ? "Guardando…" : "Guardar oportunidad"}</button>; }
export function OpportunityForm({ organizationId, values = {}, projects, estimates }: { organizationId:string; values?:Values; projects:{id:string;name:string}[]; estimates:{id:string;title:string}[] }) {
  const [state, action] = useFormState(saveOpportunityAction, { error:"",success:false });
  return <form action={action} className="space-y-4">
    <input type="hidden" name="organizationId" value={organizationId}/><input type="hidden" name="id" value={values.id ?? ""}/><input type="hidden" name="version" value={values.version ?? ""}/>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Oportunidad<input className={field} name="title" defaultValue={values.title} maxLength={191} required/></label>
      <label>Cliente<input className={field} name="customer" defaultValue={values.customer} maxLength={191} required/></label>
      <label>Contacto<input className={field} name="contact" defaultValue={values.contact ?? ""} maxLength={255}/></label>
      <label>Origen<input className={field} name="source" defaultValue={values.source ?? ""} placeholder="Referido, licitación, web…" maxLength={191}/></label>
      <label>Etapa<select className={field} name="stage" defaultValue={values.stage ?? "NEW"}>{stages.map(stage=><option key={stage} value={stage}>{stageLabels[stage]}</option>)}</select></label>
      <label>Valor previsto (USD)<input className={field} name="value" defaultValue={values.value} type="number" min="0" max="9999999999.99" step="0.01" placeholder="Sin estimar"/></label>
      <label>Próxima acción<input className={field} name="nextAction" defaultValue={values.nextAction ?? ""} maxLength={500}/></label>
      <label>Fecha de seguimiento<input className={field} name="followUpOn" type="date" defaultValue={values.followUpOn}/></label>
      <label>Proyecto relacionado<select className={field} name="projectId" defaultValue={values.projectId ?? ""}><option value="">Sin proyecto</option>{values.projectId && !projects.some(p=>p.id===values.projectId) && <option value={values.projectId}>Proyecto vinculado (fuera del listado reciente)</option>}{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label>Cotización relacionada<select className={field} name="estimateId" defaultValue={values.estimateId ?? ""}><option value="">Sin cotización</option>{values.estimateId && !estimates.some(p=>p.id===values.estimateId) && <option value={values.estimateId}>Cotización vinculada (fuera del listado reciente)</option>}{estimates.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
    </div><label className="block">Notas<textarea className={field} rows={3} name="notes" defaultValue={values.notes ?? ""} maxLength={4000}/></label>
    <p className="text-sm text-muted-foreground">El valor previsto no es un ingreso. Ganar una oportunidad no emite facturas ni crea proyectos automáticamente.</p>
    {state.error && <p role="alert" className="text-red-600">{state.error}</p>}{state.success && <p role="status" className="text-emerald-600">Oportunidad guardada.</p>}<Submit/>
  </form>;
}
