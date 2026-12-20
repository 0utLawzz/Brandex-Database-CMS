import type { TrademarkRecord } from "@/lib/api";
export type WorkflowStudioLink = {
  trademark_id: string; workflow_record_id: number; series: string; client_code: string;
  case_number: string; nice_class: string; tm_number_norm: string; approved_at: string;
};
const upper = (value: string) => value.trim().toUpperCase();
export function workflowStudioUrl(record: TrademarkRecord, link: WorkflowStudioLink | null) {
  if (!link || link.trademark_id !== record.id || record.stage === "STOPPED"
    || record.caseType.trim().toUpperCase() !== "TRADEMARK"
    || !Number.isSafeInteger(link.workflow_record_id) || link.workflow_record_id <= 0
    || link.series !== upper(record.type) || link.client_code !== upper(record.clientCode)
    || link.case_number !== upper(record.caseNumber) || link.nice_class !== record.appClass.trim()
    || (link.tm_number_norm !== "" && link.tm_number_norm !== (record.tmCprNo ?? "").replace(/\D/g, ""))) return null;
  const url = new URL("https://br-workflow.vercel.app/doc-studio");
  url.searchParams.set("caseId", String(link.workflow_record_id));
  url.searchParams.set("doc", "both");
  return url.toString();
}
