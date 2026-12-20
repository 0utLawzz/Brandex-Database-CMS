import { describe, expect, it } from "vitest";
import { getCaseProgressClock } from "./caseProgressClock";
import type { TrademarkWorkflowEvent } from "./api";

const event = (props: Partial<TrademarkWorkflowEvent>): TrademarkWorkflowEvent => ({
  id: 1, trademarkId: "record", eventType: "status_change",
  fromStatus: "STAGE 1", fromSubStatus: "Filing", toStatus: "STAGE 1", toSubStatus: "Examination",
  eventAt: "2026-12-20T19:15:00Z", changedBy: null, changedByName: "", ...props,
});
const c = { stage: "STAGE 1", subStage: "Examination" };
describe("case progress clock", () => {
  it("uses the verified event and Pakistan calendar days, not updated date or elapsed hours", () => {
    expect(getCaseProgressClock(c, [event({}), event({ fromSubStatus: "Examination", eventAt: "2026-12-21T03:00:00Z" })], new Date("2026-12-21T19:00:00Z")))
      .toEqual({ since: "2026-12-20T19:15:00Z", elapsedDays: 1 });
  });
  it("does not invent a start when the matching history is absent or in the future", () => {
    expect(getCaseProgressClock(c, [event({ toSubStatus: "Acknowledgment" }), event({ eventAt: "2026-12-30T10:00:00Z" })], new Date("2026-12-21T00:00:00Z")))
      .toEqual({ since: null, elapsedDays: null });
  });
});
