import type { TrademarkRecord, TrademarkWorkflowEvent } from "@/lib/api";

const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Karachi", year: "numeric", month: "numeric", day: "numeric",
});
const dayOrdinal = (date: Date) => {
  const parts = calendar.formatToParts(date);
  const value = (name: Intl.DateTimeFormatPartTypes) => Number(parts.find(p => p.type === name)?.value);
  return Date.UTC(value("year"), value("month") - 1, value("day")) / 86_400_000;
};

/** Use the recorded arrival into this exact stage/sub-stage, not filing or modified time. */
export function getCaseProgressClock(
  record: Pick<TrademarkRecord, "stage" | "subStage">,
  history: TrademarkWorkflowEvent[],
  now = new Date(),
): { since: string | null; elapsedDays: number | null } {
  const standard = (value: string | null) => (value ?? "").trim().toUpperCase();
  const stage = standard(record.stage);
  const subStage = standard(record.subStage);
  const candidates = history.filter(event => standard(event.toStatus) === stage &&
    standard(event.toSubStatus) === subStage &&
    (standard(event.fromStatus) !== stage || standard(event.fromSubStatus) !== subStage) &&
    Number.isFinite(Date.parse(event.eventAt)) && Date.parse(event.eventAt) <= +now);
  const latest = candidates.sort((a, b) => Date.parse(b.eventAt) - Date.parse(a.eventAt))[0];
  return latest ? { since: latest.eventAt, elapsedDays: dayOrdinal(now) - dayOrdinal(new Date(latest.eventAt)) }
    : { since: null, elapsedDays: null };
}
