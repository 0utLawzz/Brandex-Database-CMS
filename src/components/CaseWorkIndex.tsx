import { Link } from "wouter";
import { getCaseProgressClock } from "@/lib/caseProgressClock";
import type { TrademarkRecord, TrademarkWorkflowEvent } from "@/lib/api";
import { formatDateShort } from "@/lib/utils";

export function CaseWorkIndex({ record, history }: { record: TrademarkRecord; history: TrademarkWorkflowEvent[] }) {
  const clock = getCaseProgressClock(record, history);
  return <section className="border border-stone-300 bg-white px-4 py-3 print:px-2 print:py-1">
    <h2 className="font-bold">Case processing</h2>
    <dl className="grid gap-2 pt-2 text-sm sm:grid-cols-2 print:grid-cols-2">
      <div><dt className="font-semibold">Current sub-stage since</dt><dd>{clock.since ? formatDateShort(clock.since) : "Not recorded"}</dd></div>
      <div><dt className="font-semibold">Time in current sub-stage</dt><dd>{clock.elapsedDays === null ? "Not recorded" : clock.elapsedDays + " calendar days"}</dd></div>
      <div><dt className="font-semibold">Publication / opposition follow-up</dt><dd>{record.oppositionDeadline ? formatDateShort(record.oppositionDeadline) : "Not recorded"}</dd></div>
      <div><dt className="font-semibold">Certificate follow-up</dt><dd>{record.certificateDueDate ? formatDateShort(record.certificateDueDate) : "Not recorded"}</dd></div>
    </dl>
    <p className="mt-2 text-xs text-stone-600">Internal processing dates. Not a statutory deadline or turnaround promise.</p>
    <nav aria-label="Case sections" className="flex flex-wrap gap-x-4 gap-y-2 pt-3 text-sm underline print:hidden">
      <a href="#case-ledger">Ledger and receipts</a>
      <a href="#case-documents">Case documents</a>
      <a href="#case-history">Workflow history</a>
      <Link href="/assigned">Agent work queue</Link>
      <Link href="/publication">Publication and journal</Link>
    </nav>
  </section>;
}
