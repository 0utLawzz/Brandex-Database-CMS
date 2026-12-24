import { getStaffRole, listAgents, listAgentProfiles, assignStage2Agent, listTrademarkPage, listFeesForTrademark, recordAgentPayment, CITIES, formatWorkflowLabel } from "@/lib/api";
import type { AgentFee, TrademarkPage } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { formatDateShort } from "@/lib/utils";
import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Users2, ChevronLeft, ChevronRight, ExternalLink, ClipboardCheck, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const PAGE_SIZE = 50;

const STAGE_BADGE: Record<string, string> = {
  "STAGE 1": "bg-[#0F766E] text-white",
  "STAGE 2": "bg-[#805D33] text-white",
  "STAGE 3": "bg-[#C63D33] text-white",
  "STAGE 4": "bg-[#0F766E] text-white",
  "STOPPED": "bg-[#C63D33] text-white",
};

interface Filters {
  agent: string;
  city: string;
  appClass: string;
}

const EMPTY: Filters = { agent: "", city: "", appClass: "" };

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[] | readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A]">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 px-2 bg-white border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33] min-w-[130px]"
      >
        <option value="">ALL</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export function AssignedPage() {
  const [, navigate] = useLocation();
  const {data: role} = useQuery({queryKey:["staff-role"],queryFn:getStaffRole});
  const canEdit = role === "admin";
  const [agentRate,setAgentRate] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const [queueView, setQueueView] = useState<"assigned" | "accepted">("assigned");
  const [assignmentRecord, setAssignmentRecord] = useState<TrademarkPage["records"][number] | null>(null);
  const [paymentRecord, setPaymentRecord] = useState<TrademarkPage["records"][number] | null>(null);
  const [paymentAmounts, setPaymentAmounts] = useState<Record<string, string>>({});
  const [selectedAgentName, setSelectedAgentName] = useState("");
  const [selectedAgentCity, setSelectedAgentCity] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  // Assigned page only shows STAGE 2 + Sub-status Assigned
  const { data, isLoading, isFetching } = useQuery<TrademarkPage>({
    queryKey: ["assigned-page", queueView, page, filters],
    queryFn: () => listTrademarkPage({
      page,
      pageSize: PAGE_SIZE,
      stage: "STAGE 2",
      subStage: queueView === "assigned" ? "Assigned" : "Accepted",
      agent: filters.agent || undefined,
      city: filters.city || undefined,
      appClass: filters.appClass || undefined,
    }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
  const paymentFeesQuery = useQuery<AgentFee[]>({
    queryKey: ["case-fees", paymentRecord?.id],
    queryFn: () => listFeesForTrademark(paymentRecord!.id),
    enabled: !!paymentRecord,
    staleTime: 0,
  });
  const { data: agents = [] } = useQuery({ queryKey: ["agents"], queryFn: listAgents, staleTime: 5 * 60_000 });
  const { data: agentProfiles = [] } = useQuery({
    queryKey: ["agent-profiles"],
    queryFn: listAgentProfiles,
    staleTime: 5 * 60_000,
  });
  const activeAgentProfiles = useMemo(
    () => agentProfiles.filter((a) => a.isActive !== false),
    [agentProfiles]
  );
  const completedQuery = useQuery({
    queryKey: ["assigned-completed", filters],
    queryFn: async () => {
      const [stage3, stage4] = await Promise.all([
        listTrademarkPage({ page: 1, pageSize: 1, stage: "STAGE 3", agent: filters.agent || undefined, city: filters.city || undefined, appClass: filters.appClass || undefined }),
        listTrademarkPage({ page: 1, pageSize: 1, stage: "STAGE 4", agent: filters.agent || undefined, city: filters.city || undefined, appClass: filters.appClass || undefined }),
      ]);
      return stage3.total + stage4.total;
    },
    staleTime: 60_000,
  });
  const paged = data?.records ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Object.values(filters).some(Boolean);

  const setFilter = (key: keyof Filters, val: string) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  const goToRecord = (id: string) => navigate(`/record/${id}`);

  const openAssignmentModal = (record: TrademarkPage["records"][number]) => {
    if (!canEdit) return;
    setAgentRate(String(record.agentRate ?? ""));
    setAssignmentRecord(record);
    setSelectedAgentName(record.agent || "");
    setSelectedAgentCity(record.city || "");
  };

  const handleAssignAgent = async () => {
    if (!assignmentRecord || !canEdit || agentRate === "" || Number(agentRate) < 0) return;
    if (!selectedAgentName.trim()) {
      toast({
        title: "Agent Required",
        description: "Please select an agent from the Agents master list.",
        variant: "destructive",
      });
      return;
    }

    setIsAssigning(true);
    try {
      await assignStage2Agent(
        assignmentRecord.id,
        selectedAgentName.trim(),
        selectedAgentCity.trim() || undefined,
        activeAgentProfiles.find(a => a.name === selectedAgentName)?.id,
        Number(agentRate),
      );
      toast({
        title: "Agent Assigned",
        description: `Successfully assigned to ${selectedAgentName}.`,
      });
      setAssignmentRecord((prev) =>
        prev
          ? {
              ...prev,
              agent: selectedAgentName.trim(),
              city: selectedAgentCity.trim() || prev.city,
            }
          : null,
      );
      queryClient.invalidateQueries({ queryKey: ["assigned-page"] });
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    } catch (err: any) {
      toast({
        title: "Assignment Error",
        description: err?.message || "Failed to assign agent.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const paymentMutation = useMutation({
    mutationFn: async ({ feeId, amount }: { feeId: string; amount: number; trademarkId: string }) =>
      recordAgentPayment(feeId, amount),
    onSuccess: async (_data, variables) => {
      setPaymentAmounts((current) => ({ ...current, [variables.feeId]: "" }));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["case-fees", variables.trademarkId] }),
        queryClient.invalidateQueries({ queryKey: ["agent-profiles"] }),
        queryClient.invalidateQueries({ queryKey: ["agents"] }),
        queryClient.invalidateQueries({ queryKey: ["agent-summary"] }),
      ]);
      toast({ title: "Agent payment recorded" });
    },
    onError: (error: Error) => {
      toast({
        title: "Agent payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const openPaymentModal = (record: TrademarkPage["records"][number]) => {
    if (!canEdit) return;
    setPaymentRecord(record);
  };

  const handleRecordPayment = (fee: AgentFee, rawAmount: string) => {
    const amount = Number(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > fee.balanceDue) return;
    paymentMutation.mutate({ feeId: fee.id, amount, trademarkId: fee.trademarkId });
  };


  return (
    <AppShell>
      <div className="flex flex-col h-full bg-white">
        <div className="shrink-0 px-6 py-4 bg-[#EAF0F5] border-b border-[#C7D2DF]">
          <div className="flex items-center gap-3 mb-4">
            <Users2 className="w-5 h-5 text-[#0F766E]" />
            <h1 className="font-sans font-bold text-2xl uppercase tracking-widest text-[#293A50] leading-none">ASSIGNED</h1>
            <span className="ml-2 font-mono text-sm text-[#53657A] uppercase tracking-widest">
              STAGE 2 · {queueView === "assigned" ? "ASSIGNED" : "ACCEPTED"}
            </span>
            <span className="ml-auto font-mono text-sm text-[#53657A] font-bold uppercase tracking-widest">
              {isLoading ? "LOADING…" : `${total} RECORDS`}
            </span>
          </div>

          <div className="mt-4 flex gap-2 border-b border-[#C7D2DF]" role="tablist" aria-label="Stage 2 case queues">
            <button
              type="button"
              role="tab"
              aria-selected={queueView === "assigned"}
              onClick={() => { setQueueView("assigned"); setPage(1); }}
              className={`border border-b-0 px-4 py-2 font-mono text-sm font-bold uppercase ${queueView === "assigned" ? "bg-[#293A50] text-[#F5F7FA]" : "bg-white text-[#53657A]"}`}
            >
              ASSIGNED QUEUE
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={queueView === "accepted"}
              onClick={() => { setQueueView("accepted"); setPage(1); }}
              className={`border border-b-0 px-4 py-2 font-mono text-sm font-bold uppercase ${queueView === "accepted" ? "bg-[#293A50] text-[#F5F7FA]" : "bg-white text-[#53657A]"}`}
            >
              ACCEPTED / AGENT PAYMENTS
            </button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <FilterSelect label="AGENT" value={filters.agent} options={agents} onChange={(v) => setFilter("agent", v)} />
            <FilterSelect label="CITY" value={filters.city} options={CITIES} onChange={(v) => setFilter("city", v)} />
            <FilterSelect
              label="CLASS"
              value={filters.appClass}
              options={Array.from({ length: 45 }, (_, index) => String(index + 1))}
              onChange={(v) => setFilter("appClass", v)}
            />
            {hasFilters && (
              <button
                onClick={() => { setFilters(EMPTY); setPage(1); }}
                className="self-end flex items-center gap-1.5 h-9 px-4 border-2 border-[#C63D33] text-[#C63D33] font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#C63D33] hover:text-white transition-colors"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          <table className="w-full text-left font-mono text-sm whitespace-nowrap border-collapse">
            <thead className="bg-[#293A50] text-[#F5F7FA] sticky top-0 z-10">
              <tr>
                {["", "TYPE", "CLIENT CODE", "CASE NO", "APPLICATION NAME", "TM/CPR NO", "CLASS", "STAGE", "SUB-STAGE", "AGENT", "CITY", "S2 PMT", "DATE", "ACTIONS"].map((h) => (
                  <th key={h || "img"} className="px-3 py-3 border-r border-[#293A50] font-bold tracking-wider uppercase text-sm last:border-r-0">
                    {h || "IMG"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr>
                  <td colSpan={14} className="px-6 py-12 text-center font-bold text-[#53657A] animate-pulse">
                    LOADING {queueView === "assigned" ? "ASSIGNED" : "ACCEPTED"} RECORDS…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-6 py-16 text-center">
                    <div className="font-mono font-bold text-[#53657A] uppercase tracking-widest mb-1">
                      No {queueView === "assigned" ? "assigned" : "accepted"} records found.
                    </div>
                    <div className="font-mono text-sm text-[#6F8095]">
                      Only Stage 2 / {queueView === "assigned" ? "Assigned" : "Accepted"} cases are listed here.
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((r, i) => (
                    <tr
                      key={r.id}
                      className={`cursor-pointer border-b border-[#C7D2DF]/70 transition-colors ${
                      i % 2 === 0 ? "bg-[#F5F7FA]" : "bg-white"
                    } hover:bg-[#C7D2DF]`}
                  >
                    <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70">
                      <div className="w-9 h-9 border border-[#9FB0C4] bg-[#F5F7FA] overflow-hidden flex items-center justify-center">
                        {r.image ? <img src={r.image} alt="" className="w-full h-full object-contain" /> : <span className="text-sm text-[#6F8095]">—</span>}
                      </div>
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold text-[#C63D33]">
                      {r.type || "—"}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold">
                      {r.clientCode || "—"}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold text-[#0F766E]">
                      {r.caseNumber || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 max-w-[180px] truncate">
                      {r.appName || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold">
                      {r.tmCprNo || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {r.appClass || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {r.stage && (
                        <span className={`inline-block px-1.5 py-0.5 text-sm font-bold uppercase border border-[#C7D2DF] ${STAGE_BADGE[r.stage] ?? "bg-[#EAF0F5]"}`}>
                          {r.stage}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 text-[#53657A] max-w-[110px] truncate">
                      {formatWorkflowLabel(r.subStage) || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold max-w-[120px] truncate">
                      {r.agent || <span className="text-[#6F8095] font-normal italic">unassigned</span>}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {r.city || ""}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {r.stage2Paid ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#E7F2EF] border border-[#0F766E] text-[#0F766E] text-sm font-bold uppercase">
                          <CheckCircle2 className="w-2.5 h-2.5" /> PAID
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#F5EFE6] border border-[#C63D33] text-[#C63D33] text-sm font-bold uppercase">
                          <AlertCircle className="w-2.5 h-2.5" /> UNPAID
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 text-[#53657A]">
                      {formatDateShort(r.date)}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => goToRecord(r.id)} className="inline-flex items-center gap-1 border border-[#C7D2DF] bg-white px-2 py-1 font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white" title="Open complete record detail">
                          <ExternalLink className="h-3 w-3" /> RECORD
                        </button>
                        {queueView === "assigned" ? (
                          <button type="button" onClick={() => openAssignmentModal(r)} className="inline-flex items-center gap-1 border-2 border-[#0F766E] bg-[#E7F2EF] px-2 py-1 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white" disabled={!canEdit}
                            title="Open assignment acceptance summary">
                            <ClipboardCheck className="h-3 w-3" /> ASSIGNMENT
                          </button>
                        ) : (
                          <button type="button" onClick={() => openPaymentModal(r)} className="inline-flex items-center gap-1 border-2 border-[#0F766E] bg-[#E7F2EF] px-2 py-1 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white" disabled={!canEdit}
                            title="Record a payment against this accepted case payable">
                            <CheckCircle2 className="h-3 w-3" /> AGENT PAYMENT
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="shrink-0 flex items-center justify-between px-6 py-3 bg-[#EAF0F5] border-t border-[#C7D2DF]">
            <span className="font-mono text-sm text-[#53657A] font-bold uppercase tracking-widest">
              PAGE {page} OF {totalPages} · {total} RECORDS
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(1)}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-40 hover:bg-[#293A50] hover:text-[#F5F7FA] transition-colors"
              >
                FIRST
              </button>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-40 hover:bg-[#293A50] hover:text-[#F5F7FA] transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> PREV
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-40 hover:bg-[#293A50] hover:text-[#F5F7FA] transition-colors"
              >
                NEXT <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-40 hover:bg-[#293A50] hover:text-[#F5F7FA] transition-colors"
              >
                LAST
              </button>
            </div>
          </div>
        )}
        {assignmentRecord && canEdit && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#293A50]/55 p-4" onClick={() => setAssignmentRecord(null)}>
            <section className="w-full max-w-2xl rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)]" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3">
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">AGENT ASSIGNMENT / ACCEPTANCE SUMMARY</div>
                  <h2 className="mt-1 font-sans font-bold text-3xl uppercase leading-none text-[#293A50]">{assignmentRecord.appName || "UNTITLED CASE"}</h2>
                  <div className="mt-2 font-mono text-sm font-bold uppercase">CLIENT CODE: {assignmentRecord.clientCode || "—"} · CASE NO: {assignmentRecord.caseNumber || "—"} · TM NO: {assignmentRecord.tmCprNo || "—"}</div>
                </div>
                <button type="button" onClick={() => setAssignmentRecord(null)} className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white" aria-label="Close assignment summary"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="border border-[#C7D2DF] bg-white p-3 shadow-none"><div className="font-mono text-sm font-bold uppercase text-[#53657A]">ASSIGNED QUEUE</div><div className="mt-1 font-sans font-bold text-3xl">{total}</div></div>
                <div className="border border-[#C7D2DF] bg-[#E7F2EF] p-3 shadow-none"><div className="font-mono text-sm font-bold uppercase text-[#0F766E]">COMPLETED STAGE 3/4</div><div className="mt-1 font-sans font-bold text-3xl text-[#0F766E]">{completedQuery.data ?? "—"}</div></div>
                <div className="border border-[#C7D2DF] bg-[#F5EFE6] p-3 shadow-none"><div className="font-mono text-sm font-bold uppercase text-[#C63D33]">PENDING IN ASSIGNED QUEUE</div><div className="mt-1 font-sans font-bold text-3xl text-[#C63D33]">{total}</div></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border border-[#C7D2DF] bg-white p-3 font-mono text-sm uppercase sm:grid-cols-4">
                <div><span className="block text-sm font-bold text-[#53657A]">AGENT</span><strong>{assignmentRecord.agent || "—"}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">CITY</span><strong>{assignmentRecord.city || "—"}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">STATUS</span><strong>{assignmentRecord.stage || "—"}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">SUB-STATUS</span><strong>{formatWorkflowLabel(assignmentRecord.subStage) || "—"}</strong></div>
              </div>
              <div className="mt-3 p-3 bg-[#E7F2EF] border-2 border-[#0F766E] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span className="font-mono text-sm font-bold text-[#0F766E]">
                    Agent assignment is part of Stage 2 workflow.
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-[#805D33] border border-[#805D33] px-1.5 py-0.5 bg-white shrink-0">
                  PAYMENT GATE REMOVED
                </span>
              </div>
              <div className="mt-3 p-3 bg-[#E7F2EF] border-2 border-[#0F766E] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span className="font-mono text-sm font-bold text-[#0F766E]">
                    Stage 2 Payment Confirmed ({assignmentRecord.stage2PaidDate || "Recorded"})
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-[#805D33] border border-[#805D33] px-1.5 py-0.5 bg-white shrink-0">
                  MANUAL CMS FLAGS — NOT LEDGER VERIFIED
                </span>
              </div>
              <div className="mt-3 p-3 bg-white border border-[#C7D2DF] shadow-none">
                <div className="font-mono text-sm font-bold uppercase text-[#C63D33] mb-2 font-bold">
                  SELECT AGENT FROM AGENTS MASTER SYSTEM
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-sm font-bold text-[#53657A] mb-1">AGENT</label>
                    <select
                      value={selectedAgentName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedAgentName(val);
                        const matched = activeAgentProfiles.find((a) => a.name === val);
                        if (matched?.city && CITIES.includes(matched.city as any)) {
                          setSelectedAgentCity(matched.city);
                        }
                      }}
                      className="w-full h-9 px-2 bg-white border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                    >
                      <option value="">-- SELECT AGENT --</option>
                      {selectedAgentName && !activeAgentProfiles.some((a) => a.name === selectedAgentName) && (
                        <option value={selectedAgentName}>{selectedAgentName} (Current)</option>
                      )}
                      {activeAgentProfiles.map((a) => (
                        <option key={a.id} value={a.name}>
                          {a.name} {a.city ? `(${a.city})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-sm font-bold text-[#53657A] mb-1">AGENT CITY</label>
                    <select
                      value={selectedAgentCity}
                      onChange={(e) => setSelectedAgentCity(e.target.value)}
                      className="w-full h-9 px-2 bg-white border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                    >
                      <option value="">-- SELECT CITY --</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <label className="block text-sm mt-3">Agreed case rate (Rs.)<input required type="number" min="0" step="0.01" value={agentRate} onChange={e=>setAgentRate(e.target.value)} className="block border px-3 py-2" /></label>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAssignAgent}
                    disabled={!canEdit || isAssigning || !selectedAgentName.trim() || agentRate === "" || Number(agentRate) < 0}
                    className="inline-flex items-center gap-1.5 border-2 border-[#0F766E] bg-[#0F766E] px-4 py-1.5 font-mono text-sm font-bold uppercase text-white hover:bg-[#115E59] disabled:opacity-50 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isAssigning ? "ASSIGNING…" : "CONFIRM ASSIGNMENT"}
                  </button>
                </div>
              </div>
              <p className="mt-4 border-l-4 border-[#C63D33] bg-[#F5EFE6] p-3 font-mono text-sm uppercase leading-relaxed">This view reports the current assignment queue from the trusted trademark status fields. Complete acceptance workflow history is available in the case detail record.</p>
              <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => goToRecord(assignmentRecord.id)} className="inline-flex items-center gap-2 border-2 border-[#C63D33] bg-[#C63D33] px-3 py-2 font-mono text-sm font-bold uppercase text-white"><ExternalLink className="h-4 w-4" /> OPEN RECORD</button></div>
            </section>
          </div>
        )}
        {paymentRecord && canEdit && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#293A50]/55 p-4" onClick={() => setPaymentRecord(null)}>
            <section className="w-full max-w-2xl rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)]" onClick={(event) => event.stopPropagation()} aria-labelledby="agent-payment-title">
              <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3">
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">ACCEPTED CASE · AGENT PAYABLE</div>
                  <h2 id="agent-payment-title" className="mt-1 font-sans font-bold text-3xl uppercase leading-none text-[#293A50]">{paymentRecord.appName || "UNTITLED CASE"}</h2>
                  <div className="mt-2 font-mono text-sm font-bold uppercase">CLIENT CODE: {paymentRecord.clientCode || "—"} · CASE NO: {paymentRecord.caseNumber || "—"}</div>
                </div>
                <button type="button" onClick={() => setPaymentRecord(null)} className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white" aria-label="Close agent payment form"><X className="h-4 w-4" /></button>
              </div>

              {paymentFeesQuery.isLoading ? (
                <p className="mt-4 p-4 text-center font-mono text-sm font-bold">LOADING PAYABLES…</p>
              ) : paymentFeesQuery.error ? (
                <div className="mt-4 border border-[#C63D33] bg-white p-4" role="alert">
                  <p className="font-mono text-sm text-[#C63D33]">{paymentFeesQuery.error.message}</p>
                  <button type="button" onClick={() => void paymentFeesQuery.refetch()} className="mt-3 border border-[#C7D2DF] bg-white px-3 py-2 font-mono text-sm font-bold uppercase">RETRY</button>
                </div>
              ) : paymentFeesQuery.data?.length ? (
                <div className="mt-4 space-y-3">
                  {paymentFeesQuery.data.map((fee) => (
                    <article key={fee.id} className="border border-[#C7D2DF] bg-white p-3">
                      <div className="font-mono text-sm font-bold uppercase">{fee.description}</div>
                      <p className="mt-1 font-mono text-sm">Billed {formatCurrency(fee.amountBilled)} · Paid {formatCurrency(fee.amountPaid)} · Balance <strong>{formatCurrency(fee.balanceDue)}</strong></p>
                      {fee.balanceDue > 0 ? (
                        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); handleRecordPayment(fee, paymentAmounts[fee.id] ?? ""); }}>
                          <label className="block font-mono text-sm font-bold">
                            PAYMENT AMOUNT (PKR)
                            <input
                              type="number"
                              min="0.01"
                              max={fee.balanceDue}
                              step="0.01"
                              required
                              value={paymentAmounts[fee.id] ?? ""}
                              onChange={(event) => setPaymentAmounts((current) => ({ ...current, [fee.id]: event.target.value }))}
                              className="mt-1 block border border-[#C7D2DF] bg-white px-3 py-2 font-mono"
                              disabled={paymentMutation.isPending}
                            />
                          </label>
                          <button type="submit" disabled={paymentMutation.isPending || !paymentAmounts[fee.id] || Number(paymentAmounts[fee.id]) <= 0 || Number(paymentAmounts[fee.id]) > fee.balanceDue} className="border-2 border-[#0F766E] bg-[#0F766E] px-4 py-2 font-mono text-sm font-bold uppercase text-white disabled:opacity-50">
                            {paymentMutation.isPending ? "RECORDING…" : "RECORD PAYMENT"}
                          </button>
                        </form>
                      ) : (
                        <p className="mt-2 font-mono text-sm font-bold uppercase text-[#0F766E]">PAID IN FULL</p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-4 border border-[#C7D2DF] bg-white p-4 font-mono text-sm" role="status">
                  No payable is recorded for this case yet. Payables are created when an eligible case reaches Accepted with an assigned agent and agreed rate.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
