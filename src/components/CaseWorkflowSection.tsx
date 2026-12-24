import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Workflow, ArrowRight, CheckCircle2, Clock, User, MapPin,
  AlertCircle, Loader2, X, Edit3, ShieldAlert, Check, CreditCard,
} from "lucide-react";
import {
  STATUS_WORKFLOW,
  STAGES,
  CITIES,
  formatWorkflowLabel,
  isStage2PaymentRequired,
  isValidStageTransition,
  availableWorkflowSubStages,
  updateTrademarkStatus,
  updateTrademarkAgent,
  listAgentProfiles,
  type TrademarkRecord,
  type TrademarkWorkflowEvent,
} from "@/lib/api";
import { normalizeTmDigits, refreshLedgerPaymentsForCase } from "@/lib/ledgerPayments";
import { formatDateShort } from "@/lib/utils";
import { RecordReceiptModal } from "@/components/RecordReceiptModal";
import { ReceiptPrintModal } from "@/components/ReceiptPrintModal";

const STAGE_ORDER = ["STAGE 1", "STAGE 2", "STAGE 3", "STAGE 4"] as const;

const STAGE_BADGE: Record<string, string> = {
  "STAGE 1": "bg-[#0F766E] text-white",
  "STAGE 2": "bg-[#805D33] text-white",
  "STAGE 3": "bg-[#C63D33] text-white",
  "STAGE 4": "bg-[#0F766E] text-white",
  "STOPPED": "bg-[#C63D33] text-white",
};

// ── 1. CASE WORKFLOW & STATUS CONTROL ────────────────────────────────────────

interface CaseWorkflowSectionProps {
  record: TrademarkRecord;
  canEdit: boolean;
}

export function CaseWorkflowSection({ record, canEdit }: CaseWorkflowSectionProps) {
  const queryClient = useQueryClient();

  // Modals state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [agentModalOpen, setAgentModalOpen] = useState(false);

  // Status form state
  const [targetStage, setTargetStage] = useState<string>(record.stage || "STAGE 1");
  const [targetSubStage, setTargetSubStage] = useState<string>(record.subStage || "");
  const [statusError, setStatusError] = useState<string | null>(null);
  const [stoppedReason, setStoppedReason] = useState<string>("");

  // Agent form state
  const [selectedAgent, setSelectedAgent] = useState<string>(record.agent || "");
  const [selectedCity, setSelectedCity] = useState<string>(record.city || "Islamabad");
  const [agentRate, setAgentRate] = useState(String(record.agentRate ?? ""));
  const [agentError, setAgentError] = useState<string | null>(null);

  // Always derive workflow payment gates from the authoritative Ledger, not cached trademark flags.
  const { data: liveStagePayments = {}, isLoading: isLedgerPaymentLoading, isError: isLedgerPaymentError } = useQuery({
    queryKey: ["workflow-ledger-payment-status", normalizeTmDigits(record.tmCprNo) || record.id],
    queryFn: async () => {
      const res = await refreshLedgerPaymentsForCase(record.id, record.tmCprNo);
      return res ?? {};
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
  });

  // Agents list for assignment
  const { data: agents = [] } = useQuery({
    queryKey: ["agents-master"],
    queryFn: listAgentProfiles,
    staleTime: 5 * 60 * 1000,
    enabled: agentModalOpen,
  });

  // Status Transition mutation
  const statusMutation = useMutation({
    mutationFn: async () => {
      await updateTrademarkStatus(record.id, targetStage, targetSubStage || null, targetStage === "STOPPED" ? stoppedReason : undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trademark", record.id] });
      queryClient.invalidateQueries({ queryKey: ["trademark-workflow-history", record.id] });
      setStatusModalOpen(false);
      setStatusError(null);
    },
    onError: (err: Error) => {
      setStatusError(err.message || "Failed to update workflow status.");
    },
  });

  // Agent Assignment mutation
  const agentMutation = useMutation({
    mutationFn: async () => {
      await updateTrademarkAgent(record.id, selectedAgent.trim(), selectedCity.trim() || undefined, agents.find(a => a.name === selectedAgent)?.id, Number(agentRate));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trademark", record.id] });
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      setAgentModalOpen(false);
      setAgentError(null);
    },
    onError: (err: Error) => {
      setAgentError(err.message || "Failed to assign agent.");
    },
  });

  const openStatusModal = () => {
    setTargetStage(record.stage || "STAGE 1");
    setTargetSubStage(record.subStage || "");
    setStoppedReason("");
    setStatusError(null);
    setStatusModalOpen(true);
  };

  const openAgentModal = () => {
    setSelectedAgent(record.agent || "");
    setSelectedCity(record.city || "Islamabad");
    setAgentError(null);
    setAgentRate(String(record.agentRate ?? ""));
    setAgentModalOpen(true);
  };

  const currentStageIndex = STAGE_ORDER.indexOf(record.stage as any);
  const isStopped = record.stage === "STOPPED";

  const getPaymentGateWarning = (target: string): string | null => {
    if (target === record.stage) return null;

    const requiredStage =
      target === "STAGE 2" ? "S1" :
      target === "STAGE 3" ? "S2" :
      target === "STAGE 4" ? "S3" : null;
    if (!requiredStage) return null;

    if (isLedgerPaymentError) {
      return "Unable to verify payment with the authoritative Ledger. Refresh the case and try again.";
    }
    if (isLedgerPaymentLoading || !liveStagePayments) {
      return "Checking the authoritative Ledger payment status. Please wait.";
    }
    if (liveStagePayments[requiredStage]?.paid !== true) {
      return `${target} cannot be started until ${requiredStage.replace("S", "Stage ")} payment is verified as cleared in the Ledger.`;
    }
    return null;
  };

  const getStoppedWarning = (): string | null => {
    if (targetStage === "STOPPED" && !stoppedReason.trim()) {
      return "STOPPED requires a reason. Please explain why this case is being stopped.";
    }
    return null;
  };

  const paymentGateWarning = getPaymentGateWarning(targetStage);
  const stoppedWarning = getStoppedWarning();
  const targetStageRequiresPayment = Boolean(paymentGateWarning);
  const validTargetStages = STAGES.filter((s) => isValidStageTransition(record.stage, s) && (s === "STOPPED" || s === record.stage || availableWorkflowSubStages(record.stage, record.subStage, s).length > 0));
  const availableSubStages = availableWorkflowSubStages(record.stage, record.subStage, targetStage);

  return (
    <div className="print-avoid-break border border-[#C7D2DF] bg-white shadow-none print:shadow-none">
      <div className="px-4 py-3 border-b border-[#C7D2DF] bg-[#EAF0F5] flex items-center justify-between print:px-2 print:py-1">
        <div className="flex items-center gap-2 font-mono font-bold text-sm uppercase tracking-wider text-[#293A50] print:text-[10px]">
          <Workflow className="w-4 h-4 text-[#C63D33] print:w-3.5 print:h-3.5" />
          <span>Case Workflow & Status Control</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-2.5 py-0.5 font-mono text-sm print:text-[8px] font-bold uppercase border border-[#C7D2DF] ${STAGE_BADGE[record.stage] ?? "bg-white text-[#293A50]"}`}
          >
            {record.stage || "STAGE 1"}
          </span>
          {record.subStage && (
            <span className="px-2 py-0.5 font-mono text-sm print:text-[8px] font-bold uppercase border border-[#293A50]/40 bg-white text-[#293A50]">
              {formatWorkflowLabel(record.subStage)}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 print:p-2 space-y-3 print:space-y-1.5">
        <div className="rounded-md border border-[#C7D2DF] bg-[#F5F7FA] p-4 text-base space-y-2 shadow-none print:shadow-none">
          <div className="flex flex-wrap items-center gap-2 text-sm font-mono font-bold uppercase tracking-widest text-[#53657A]">
            <span>Current:</span>
            <span className={`px-2 py-1 border border-[#C7D2DF] ${STAGE_BADGE[record.stage] ?? "bg-white text-[#293A50]"}`}>
              {record.stage}
            </span>
            <span className="border border-[#9FB0C4] bg-white px-2 py-1 text-[#293A50]">
              {formatWorkflowLabel(record.subStage) || "No sub-stage"}
            </span>
          </div>
          <p><strong>Next workflow action:</strong> {isStopped ? "None — this case is terminal" : availableWorkflowSubStages(record.stage, record.subStage, record.stage).filter(s=>s!==record.subStage).map(formatWorkflowLabel).join(" or ") || (validTargetStages.find(s=>s!==record.stage && s!=="STOPPED") ? `Enter ${validTargetStages.find(s=>s!==record.stage && s!=="STOPPED")} after payment clears` : "No further progression available")}</p>
          <div className="flex flex-wrap gap-2">
            {[1,2,3,4].map((n) => {
              const active = record.stage === STAGE_ORDER[n - 1];
              return (
                <span
                  key={n}
                  aria-current={active ? "step" : undefined}
                  className={`px-2.5 py-1.5 border border-[#C7D2DF] font-mono text-xs font-bold uppercase ${active ? "bg-[#0F766E] text-white" : "bg-white text-[#6F8095]"}`}
                >
                  STAGE {n} {active ? "ACTIVE" : "INACTIVE"}
                </span>
              );
            })}
          </div>
          {record.stage === "STAGE 2" && record.subStage === "Assigned" && <p>Set an agent and agreed rate before Accepted. Stage 2 payment is not needed for assignment.</p>}
        </div>
        <div className="border border-[#C7D2DF] bg-[#FFFFFF] p-3 print:p-1.5 shadow-none print:shadow-none">
          <div className="text-sm font-mono font-bold uppercase tracking-widest text-[#53657A] mb-2 print:mb-1">
            Workflow Progression
          </div>
          {isStopped ? (
            <div className="p-2.5 print:p-1.5 border-2 border-[#C63D33] bg-[#FCECEB] text-[#C63D33] font-mono text-sm print:text-[10px] font-bold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>CASE IS STOPPED — Workflow lifecycle halted</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 print:gap-1.5">
              {STAGE_ORDER.map((stageName, idx) => {
                const isPast = currentStageIndex > idx;
                const isCurrent = currentStageIndex === idx;

                return (
                  <div
                    key={stageName}
                    className={`p-2 print:p-1 border-2 transition-all ${
                      isCurrent
                        ? "border-[#293A50] bg-[#F5F7FA] shadow-none print:shadow-none"
                        : isPast
                          ? "border-[#0F766E] bg-[#E7F2EF]/40"
                          : "border-[#C7D2DF] bg-white opacity-65"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1 print:mb-0">
                      <span className="font-mono text-sm print:text-[10px] font-bold text-[#293A50]">
                        {stageName}
                      </span>
                      {isPast ? (
                        <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                      ) : isCurrent ? (
                        <span className="w-2 h-2 rounded-full bg-[#C63D33] animate-pulse" />
                      ) : null}
                    </div>
                    <div className="font-mono text-sm print:text-[8px] text-[#53657A]">
                      {isCurrent ? "ACTIVE" : isPast ? "COMPLETED" : "UPCOMING"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Control Grid: Status & Agent Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:gap-2">
          {/* Status Card */}
          <div className="border border-[#C7D2DF] bg-[#FFFFFF] p-3.5 print:p-2 shadow-none print:shadow-none flex flex-col justify-between gap-2.5 print:gap-1">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-mono font-bold uppercase tracking-widest text-[#53657A]">
                  Current Status & Sub-Status
                </span>
                {canEdit && !isStopped && (
                  <button
                    type="button"
                    onClick={openStatusModal}
                    className="print:hidden text-sm font-mono font-bold uppercase px-2 py-0.5 border border-[#293A50] bg-white hover:bg-[#293A50] hover:text-white transition-colors flex items-center gap-1 shadow-none"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Update Status</span>
                  </button>
                )}
              </div>
              <div className="space-y-1 print:space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm print:text-[10px] text-[#53657A]">Stage:</span>
                  <span className="font-mono text-sm print:text-xs font-bold text-[#293A50]">
                    {record.stage || "—"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm print:text-[10px] text-[#53657A]">Sub-status:</span>
                  <span className="font-mono text-sm print:text-xs font-bold text-[#293A50]">
                    {formatWorkflowLabel(record.subStage) || "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Agent Details Card */}
          <div className="border border-[#C7D2DF] bg-[#FFFFFF] p-3.5 print:p-2 shadow-none print:shadow-none flex flex-col justify-between gap-2.5 print:gap-1">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-mono font-bold uppercase tracking-widest text-[#53657A] flex items-center gap-1">
                  <User className="w-3 h-3" /> Agent Details
                </span>
                {canEdit && record.stage === "STAGE 2" && record.subStage === "Assigned" && (
                  <button
                    type="button"
                    onClick={openAgentModal}
                    className="print:hidden text-sm font-mono font-bold uppercase px-2 py-0.5 border border-[#293A50] bg-white hover:bg-[#293A50] hover:text-white transition-colors flex items-center gap-1 shadow-none"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{record.agent ? "Change Agent" : "Assign Agent"}</span>
                  </button>
                )}
              </div>
              <div className="space-y-1 print:space-y-0.5">
                <div className="flex items-center gap-2">
                <span className="font-mono text-sm print:text-[10px] text-[#53657A]">Agent:</span>
                <span className={`font-mono text-sm print:text-xs font-bold text-[#293A50] ${!record.agent ? "italic text-[#6F8095]" : ""}`}>
                  {record.agent || "Unassigned"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm print:text-[10px] text-[#53657A] flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" /> City:
                </span>
                <span className="font-mono text-sm print:text-xs font-bold text-[#293A50]">
                  {record.city || "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Status Transition Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="border border-[#293A50] bg-[#F5F7FA] shadow-none max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C7D2DF] pb-3">
              <div className="flex items-center gap-2">
                <Workflow className="w-4 h-4 text-[#C63D33]" />
                <div className="font-sans font-bold text-lg uppercase text-[#293A50]">
                  Update Workflow Status
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                disabled={statusMutation.isPending}
                className="p-1 border border-[#293A50] bg-white hover:bg-[#293A50] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusError && (
              <div className="p-2.5 border-2 border-[#C63D33] bg-[#FCECEB] text-[#C63D33] font-mono text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{statusError}</span>
              </div>
            )}

            {paymentGateWarning && (
              <div className="p-2.5 border-2 border-[#805D33] bg-[#F5EFE6] text-[#C63D33] font-mono text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{paymentGateWarning}</span>
              </div>
            )}

            {stoppedWarning && (
              <div className="p-2.5 border-2 border-[#C63D33] bg-[#FCECEB] text-[#C63D33] font-mono text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{stoppedWarning}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStatusError(null);
                if (paymentGateWarning) {
                  setStatusError(paymentGateWarning);
                  return;
                }
                if (stoppedWarning) {
                  setStatusError(stoppedWarning);
                  return;
                }
                statusMutation.mutate();
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block font-mono text-sm font-bold uppercase text-[#C63D33] mb-1">
                  Target Stage *
                </label>
                <select
                  value={targetStage}
                  onChange={(e) => {
                    setTargetStage(e.target.value);
                    const validSubs = availableWorkflowSubStages(record.stage, record.subStage, e.target.value);
                    if (!validSubs.includes(targetSubStage)) {
                      setTargetSubStage(validSubs[0] || "");
                    }
                  }}
                  disabled={statusMutation.isPending}
                  className="w-full h-9 px-2.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold text-[#293A50]"
                >
                  {validTargetStages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-sm font-bold uppercase text-[#C63D33] mb-1">
                  Target Sub-stage
                </label>
                <select
                  value={targetSubStage}
                  onChange={(e) => setTargetSubStage(e.target.value)}
                  disabled={statusMutation.isPending || targetStage === "STOPPED"}
                  className="w-full h-9 px-2.5 border border-[#C7D2DF] bg-white font-mono text-sm text-[#293A50]"
                >
                  {targetStage === "STOPPED" && <option value="">No sub-stage</option>}
                  {availableSubStages.map((s) => (
                    <option key={s} value={s}>
                      {formatWorkflowLabel(s)}
                    </option>
                  ))}
                </select>
              </div>

              {targetStage === "STOPPED" && (
                <div>
                  <label className="block font-mono text-sm font-bold uppercase text-[#C63D33] mb-1">
                    STOPPED Reason *
                  </label>
                  <input
                    type="text"
                    value={stoppedReason}
                    onChange={(e) => setStoppedReason(e.target.value)}
                    disabled={statusMutation.isPending}
                    placeholder="Enter reason for stopping this case..."
                    className="w-full h-9 px-2.5 border border-[#C7D2DF] bg-white font-mono text-sm text-[#293A50]"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#C7D2DF]">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  disabled={statusMutation.isPending}
                  className="px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={targetStageRequiresPayment || Boolean(stoppedWarning) || statusMutation.isPending}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0F766E] text-white font-mono text-sm font-bold uppercase border border-[#C7D2DF] shadow-none hover:brightness-110 disabled:opacity-50 transition-all"
                >
                  {statusMutation.isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving…</span>
                    </>
                  ) : (
                    <span>Save Status</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent Assignment Modal */}
      {agentModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="border border-[#293A50] bg-[#F5F7FA] shadow-none max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C7D2DF] pb-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#C63D33]" />
                <div className="font-sans font-bold text-lg uppercase text-[#293A50]">
                  {record.agent ? "Change Agent Assignment" : "Assign Case Agent"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAgentModalOpen(false)}
                disabled={agentMutation.isPending}
                className="p-1 border border-[#293A50] bg-white hover:bg-[#293A50] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {agentError && (
              <div className="p-2.5 border-2 border-[#C63D33] bg-[#FCECEB] text-[#C63D33] font-mono text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{agentError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAgentError(null);
                if (!selectedAgent.trim()) {
                  setAgentError("Please select or enter an agent name.");
                  return;
                }
                agentMutation.mutate();
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block font-mono text-sm font-bold uppercase text-[#C63D33] mb-1">
                  Assign Agent *
                </label>
                <select
                  value={selectedAgent}
                  onChange={(e) => {
                    const agentName = e.target.value;
                    setSelectedAgent(agentName);
                    const match = agents.find((a) => a.name === agentName);
                    if (match?.city) {
                      setSelectedCity(match.city);
                    }
                  }}
                  disabled={agentMutation.isPending}
                  className="w-full h-9 px-2.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold text-[#293A50]"
                >
                  <option value="">-- Select Agent from Master List --</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name} ({a.city || "No City"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-sm font-bold uppercase text-[#C63D33] mb-1">
                  Agent City
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  disabled={agentMutation.isPending}
                  className="w-full h-9 px-2.5 border border-[#C7D2DF] bg-white font-mono text-sm text-[#293A50]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#C7D2DF]">
                <button
                  type="button"
                  onClick={() => setAgentModalOpen(false)}
                  disabled={agentMutation.isPending}
                  className="px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedAgent.trim() || agentMutation.isPending}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0F766E] text-white font-mono text-sm font-bold uppercase border border-[#C7D2DF] shadow-none hover:brightness-110 disabled:opacity-50 transition-all"
                >
                  {agentMutation.isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving…</span>
                    </>
                  ) : (
                    <span>Assign Agent</span>
                  )}
                </button>
              </div>
            <label className="block text-sm">Agreed case rate (Rs.)<input required type="number" min="0" step="0.01" value={agentRate} onChange={e=>setAgentRate(e.target.value)} className="block w-full border px-3 py-2" /></label>
</form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── 2. STAGE PAYMENTS (UNIFIED CLIENT LEDGER) ────────────────────────────────

interface StagePaymentsSectionProps {
  record: TrademarkRecord;
}

export function StagePaymentsSection({ record }: StagePaymentsSectionProps) {
  const queryClient = useQueryClient();
  const tmDigits = normalizeTmDigits(record.tmCprNo);
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [targetStage, setTargetStage] = useState<"S1" | "S2" | "S3" | "S4">("S1");
  const [printedReceipt, setPrintedReceipt] = useState<any | null>(null);

  const { data: payments = {}, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["ledger-payment-status", tmDigits || record.id],
    queryFn: async () => {
      const status = await refreshLedgerPaymentsForCase(record.id, record.tmCprNo);
      return status ?? {};
    },
    staleTime: 10_000,
    refetchInterval: 30_000,
  });

  const handleOpenReceipt = (stageNum: 1 | 2 | 3 | 4) => {
    setTargetStage(`S${stageNum}` as any);
    setRecordModalOpen(true);
  };

  const handleReceiptRecorded = (receiptData: any) => {
    setPrintedReceipt(receiptData);
    queryClient.invalidateQueries({ queryKey: ["trademark", record.id] });
    queryClient.invalidateQueries({ queryKey: ["ledger-payment-status"] });
  };

  return (
    <>
      <div className="print-avoid-break border border-[#C7D2DF] bg-white shadow-none print:shadow-none">
        <div className="px-4 py-3 border-b border-[#C7D2DF] bg-[#EAF0F5] flex flex-wrap items-center justify-between gap-2 print:px-2 print:py-1">
          <div className="flex items-center gap-2 font-mono font-bold text-sm uppercase tracking-wider text-[#293A50] print:text-[10px]">
            <CreditCard className="w-4 h-4 text-[#C63D33] print:w-3.5 print:h-3.5" />
            <span>Client Stage Receipts (Ledger)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs print:text-[8px] font-bold uppercase text-[#0F766E] border border-[#0F766E] px-2 py-0.5 bg-white">
              UNIFIED DATABASE
            </span>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="font-mono text-xs font-bold uppercase underline disabled:opacity-50 cursor-pointer"
            >
              {isFetching ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        <div className="p-4 print:p-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:grid-cols-4 print:gap-1.5">
            {([1, 2, 3, 4] as const).map((stageNum) => {
              const status = payments?.[`S${stageNum}` as const];
              const paid = status?.paid === true;
              const paidDate = status?.paid_date ?? null;
              const amountRec = Number(status?.amount_received ?? 0);

              return (
                <div
                  key={stageNum}
                  className={`border-2 p-3 print:p-1.5 flex flex-col justify-between shadow-[0_2px_10px_rgba(41,58,80,0.07)] ${
                    paid ? "border-[#0F766E] bg-[#0F766E]/10" : "border-[#293A50] bg-[#FFFFFF]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-mono text-xs print:text-[8px] font-bold uppercase">
                        Stage {stageNum}
                      </div>
                      <div
                        className={`font-mono text-xs print:text-[9px] font-bold uppercase ${
                          paid ? "text-[#0F766E]" : "text-[#53657A]"
                        }`}
                      >
                        {isLoading ? "…" : paid ? "PAID" : "UNPAID"}
                      </div>
                    </div>

                    <div className="mt-1 space-y-0.5 font-mono text-[11px] print:text-[8px] text-[#344C68]">
                      <div>Received: PKR {amountRec > 0 ? amountRec.toLocaleString() : paid ? "CLEARED" : "0"}</div>
                      {paidDate && <div>Date: {paidDate}</div>}
                      {status?.receipt_no && (
                        <div className="text-[10px] text-[#0F766E] font-bold">
                          {status.receipt_no}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#C7D2DF] flex items-center justify-between gap-1 print:hidden">
                    {paid ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPrintedReceipt({
                            receiptNo: status?.receipt_no || `REC-${record.caseNumber || "BX"}-S${stageNum}`,
                            caseTitle: record.appName || `Case ${record.caseNumber}`,
                            tmNumber: record.tmCprNo,
                            clientCode: record.clientCode,
                            amount: amountRec || 15000,
                            stage: `S${stageNum}`,
                            entryDate: paidDate || new Date().toISOString().slice(0, 10),
                            paymentMethod: status?.payment_method || "Bank Transfer",
                            bankName: status?.bank_name || "United Bank Limited (UBL)",
                            chequeNo: status?.cheque_no,
                          })
                        }
                        className="w-full text-center py-1 bg-white border border-[#0F766E] text-[#0F766E] font-mono text-[10px] font-bold uppercase hover:bg-[#0F766E] hover:text-white transition-colors cursor-pointer"
                      >
                        VOUCHER
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(stageNum)}
                        className="w-full text-center py-1 bg-[#C63D33] text-white border border-[#293A50] font-mono text-[10px] font-bold uppercase shadow-[0_2px_10px_rgba(41,58,80,0.07)] hover:brightness-110 cursor-pointer"
                      >
                        + RECEIVE
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <RecordReceiptModal
        isOpen={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        trademarkId={record.id}
        caseTitle={record.appName || `Case ${record.caseNumber}`}
        tmNumber={record.tmCprNo}
        clientCode={record.clientCode}
        initialStage={targetStage}
        onReceiptRecorded={handleReceiptRecorded}
      />

      <ReceiptPrintModal
        isOpen={Boolean(printedReceipt)}
        onClose={() => setPrintedReceipt(null)}
        receipt={printedReceipt}
      />
    </>
  );
}

// ── 3. WORKFLOW HISTORY ──────────────────────────────────────────────────────

interface WorkflowHistorySectionProps {
  workflowHistory: TrademarkWorkflowEvent[];
}

export function WorkflowHistorySection({ workflowHistory }: WorkflowHistorySectionProps) {
  const grouped = STAGE_ORDER.reduce((acc, stage) => {
    acc[stage] = workflowHistory.filter((event) => {
      const targetStage = event.toStatus || event.fromStatus;
      return targetStage === stage || event.toStatus === stage || event.fromStatus === stage;
    });
    return acc;
  }, {} as Record<typeof STAGE_ORDER[number], TrademarkWorkflowEvent[]>);

  return (
    <div className="print-avoid-break border border-[#C7D2DF] bg-white shadow-none print:shadow-none">
      <div className="px-4 py-3 border-b border-[#C7D2DF] bg-[#EAF0F5] flex items-center justify-between print:px-2 print:py-1">
        <div className="flex items-center gap-2 font-mono font-bold text-sm uppercase tracking-wider text-[#293A50] print:text-[10px]">
          <Clock className="w-4 h-4 text-[#C63D33] print:w-3.5 print:h-3.5" />
          <span>Workflow History</span>
        </div>
        <span className="font-mono text-sm print:text-[8px] font-bold text-[#53657A] uppercase tracking-wider bg-white px-2 py-0.5 border border-[#C7D2DF]">
          {workflowHistory.length} {workflowHistory.length === 1 ? "EVENT" : "EVENTS"}
        </span>
      </div>

      <div className="p-4 print:p-2">
        {workflowHistory.length === 0 ? (
          <div className="p-3 print:p-1.5 border border-dashed border-[#9FB0C4] bg-[#FFFFFF] font-mono text-sm print:text-[9px] text-[#53657A] italic text-center">
            No workflow history recorded.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 print:gap-1.5">
            {STAGE_ORDER.map((stage) => (
              <div key={stage} className="border border-[#C7D2DF] bg-[#FFFFFF] p-2.5 print:p-1.5 min-h-[120px]">
                <div className={`inline-flex items-center justify-center px-2 py-1 font-mono text-[10px] font-bold uppercase border border-[#C7D2DF] ${STAGE_BADGE[stage] ?? "bg-white text-[#293A50]"}`}>
                  {stage}
                </div>
                <div className="mt-2 space-y-2 print:space-y-1">
                  {grouped[stage].length === 0 ? (
                    <div className="font-mono text-[10px] text-[#6F8095] uppercase tracking-widest">No events</div>
                  ) : (
                    grouped[stage].map((event) => {
                      const toLabel = formatWorkflowLabel(event.toSubStatus) || formatWorkflowLabel(event.toStatus);
                      const fromLabel = formatWorkflowLabel(event.fromSubStatus) || formatWorkflowLabel(event.fromStatus);
                      return (
                        <div key={event.id} className="border-l-2 border-[#0F766E] pl-2 py-1 bg-white/70 print:bg-white">
                          <div className="font-mono text-[10px] font-bold text-[#293A50] leading-tight">
                            {fromLabel ? `${fromLabel} → ${toLabel}` : toLabel}
                          </div>
                          <div className="font-mono text-[10px] text-[#53657A] mt-1">
                            {formatDateShort(event.eventAt)}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
