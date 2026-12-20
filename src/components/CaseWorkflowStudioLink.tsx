import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { workflowStudioUrl, type WorkflowStudioLink } from "@/lib/workflowStudioLink";
import type { TrademarkRecord } from "@/lib/api";

export function CaseWorkflowStudioLink({ record, canEdit }: { record: TrademarkRecord; canEdit: boolean }) {
  const enabled = import.meta.env.VITE_ENABLE_WORKFLOW_STUDIO_LINKS === "true" && record.caseType?.toUpperCase() === "TRADEMARK";
  const key = ["staff-workflow-studio-link", record.id];
  const queryClient = useQueryClient();
  const [edit, setEdit] = useState(false);
  const read = useQuery({ queryKey: key, enabled, queryFn: async () => {
    const { data, error } = await supabase.from("workflow_studio_case_links")
      .select("trademark_id,workflow_record_id,series,client_code,case_number,nice_class,tm_number_norm,approved_at")
      .eq("trademark_id", record.id).maybeSingle();
    if (error) throw new Error("Could not verify the Workflow link.");
    return data as WorkflowStudioLink | null;
  }});
  const save = useMutation({ mutationFn: async (values: FormData) => {
    const pick = (name: string) => String(values.get(name) ?? "").trim();
    const id = Number(pick("sourceId"));
    if (!/^\d+$/.test(pick("sourceId")) || !Number.isSafeInteger(id) || id < 1) throw new Error("Enter the numeric Workflow record ID.");
    const { error } = await supabase.rpc("approve_workflow_studio_link", {
      p_trademark_id: record.id, p_workflow_record_id: id, p_series: pick("series"),
      p_client_code: pick("clientCode"), p_case_number: pick("caseNumber"),
      p_nice_class: pick("appClass"), p_tm_number: pick("tmNumber"), p_verification_note: pick("note"),
    });
    if (error) throw new Error(error.message);
  }, onSuccess: () => { setEdit(false); void queryClient.invalidateQueries({ queryKey: key }); }});
  if (!enabled) return null;
  const url = workflowStudioUrl(record, read.data ?? null);
  return <section className="border-stone-300 border bg-white p-4 print:hidden" aria-labelledby="workflow-doc-studio">
    <h2 id="workflow-doc-studio" className="font-bold">Workflow Doc Studio</h2>
    {read.isLoading ? <p>Verifying case link…</p> : read.isError ? <p role="alert">The case link could not be verified.</p>
      : url ? <a href={url} target="_blank" rel="noreferrer" className="underline">Open linked TM-1 / TM-48 in Doc Studio</a>
      : read.data ? <p>Current case identifiers do not match the recorded link. Review before opening.</p>
      : <p>No approved Workflow record linked. Do not link by TM number alone.</p>}
    {canEdit && record.stage !== "STOPPED" && read.isSuccess && !read.data && (
      edit ? <form className="mt-2 grid gap-2 sm:grid-cols-2"
        onSubmit={e => { e.preventDefault(); save.mutate(new FormData(e.currentTarget)); }}>
        <p className="sm:col-span-2">Open the source case in Workflow first, verify both records, and copy the source identifiers. No applicant information is copied.</p>
        {([["sourceId","Workflow record ID"],["series","Series"],["clientCode","Client code"],["caseNumber","Case number"],["appClass","Class"],["tmNumber","TM / CPR number (leave empty if not allotted)"],["note","Verification note (no personal data)"]] as const).map(([name,label]) =>
          <label className="grid gap-1" key={name}>{label}<input name={name} required={name !== "tmNumber"} className="border border-stone-400 px-2 py-1" maxLength={name === "note" ? 500 : 80} /></label>)}
        {save.isError && <p role="alert" className="sm:col-span-2">{save.error.message}</p>}
        <button type="submit" disabled={save.isPending} className="border border-stone-500 p-2">Approve verified link</button>
        <button type="button" onClick={() => { setEdit(false); save.reset(); }} className="underline">Cancel</button>
      </form> : <button type="button" onClick={() => setEdit(true)} className="mt-2 underline">Link a verified Workflow record</button>
    )}
  </section>;
}
