import { listAgentProfiles, createAgentProfile, updateAgentProfile, listFeesForAgent, deleteAgentFee, getAgentCaseCounts, getStaffRole, type AgentWithStats, type AgentFee, type AgentInput, type AgentCaseCounts } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Edit, Trash2, ChevronLeft, ChevronRight, X, AlertCircle, CheckCircle, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const PAGE_SIZE = 20;

interface Filters {
  showInactive: boolean;
}

const EMPTY: Filters = { showInactive: false };

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AgentsPage() {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const [selectedAgent, setSelectedAgent] = useState<AgentWithStats | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<AgentInput>({ name: "" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: staffRole } = useQuery({
    queryKey: ["staff-role"],
    queryFn: getStaffRole,
    staleTime: 5 * 60_000,
  });
  const isViewer = staffRole !== "admin";

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ["agent-profiles", filters],
    queryFn: listAgentProfiles,
    staleTime: 60_000,
  });

  const { data: agentFees = [], isLoading: feesLoading } = useQuery({
    queryKey: ["agent-fees", selectedAgent?.id],
    queryFn: () => selectedAgent ? listFeesForAgent(selectedAgent.id) : [],
    enabled: !!selectedAgent,
    staleTime: 30_000,
  });

  const { data: caseCounts, isLoading: caseCountsLoading } = useQuery<AgentCaseCounts>({
    queryKey: ["agent-case-counts", selectedAgent?.name],
    queryFn: () => getAgentCaseCounts(selectedAgent!.name),
    enabled: !!selectedAgent && !isEditing,
    staleTime: 60_000,
  });

  const createMutation = useMutation({
    mutationFn: createAgentProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-profiles"] });
      toast({ title: "Agent created successfully" });
      setIsEditing(false);
      setEditForm({ name: "" });
    },
    onError: (error) => {
      toast({ title: "Failed to create agent", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<AgentInput> }) => updateAgentProfile(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-profiles"] });
      toast({ title: "Agent updated successfully" });
      setIsEditing(false);
      setSelectedAgent(null);
    },
    onError: (error) => {
      toast({ title: "Failed to update agent", description: error.message, variant: "destructive" });
    },
  });

  const deleteFeeMutation = useMutation({
    mutationFn: deleteAgentFee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-fees", selectedAgent?.id] });
      queryClient.invalidateQueries({ queryKey: ["agent-profiles"] });
      toast({ title: "Fee entry deleted" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete fee", description: error.message, variant: "destructive" });
    },
  });

  const filteredAgents = agents.filter((agent) => filters.showInactive || agent.isActive);
  const totalPages = Math.max(1, Math.ceil(filteredAgents.length / PAGE_SIZE));
  const pagedAgents = filteredAgents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCreateAgent = () => {
    if (!editForm.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    createMutation.mutate(editForm);
  };

  const handleUpdateAgent = () => {
    if (!selectedAgent || !editForm.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    updateMutation.mutate({ id: selectedAgent.id, input: editForm });
  };

  const openEditModal = (agent?: AgentWithStats) => {
    if (agent) {
      setSelectedAgent(agent);
      setEditForm({
        name: agent.name,
        city: agent.city || undefined,
        phone: agent.phone || undefined,
        email: agent.email || undefined,
        notes: agent.notes || undefined,
        isActive: agent.isActive,
      });
    } else {
      setSelectedAgent(null);
      setEditForm({ name: "" });
    }
    setIsEditing(true);
  };

  return (
    <AppShell>
      <div className="flex flex-col h-full bg-white">
        <div className="shrink-0 px-6 py-4 bg-[#EAF0F5] border-b border-[#C7D2DF]">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-5 h-5 text-[#0F766E]" />
            <h1 className="font-sans font-bold text-2xl uppercase tracking-widest text-[#293A50] leading-none">AGENTS</h1>
            <span className="ml-auto font-mono text-sm text-[#53657A] font-bold uppercase tracking-widest">
              {isLoading ? "LOADING…" : `${filteredAgents.length} AGENTS`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!isViewer ? (
              <button
                onClick={() => openEditModal()}
                className="inline-flex items-center gap-2 border-2 border-[#0F766E] bg-[#E7F2EF] px-4 py-2 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors"
              >
                <Plus className="h-4 w-4" /> NEW AGENT
              </button>
            ) : (
              <button
                disabled
                className="inline-flex items-center gap-2 border-2 border-[#0F766E]/40 bg-[#E7F2EF]/40 px-4 py-2 font-mono text-sm font-bold uppercase text-[#0F766E]/40 cursor-not-allowed"
                title="Admin role required"
              >
                <Plus className="h-4 w-4" /> NEW AGENT
              </button>
            )}

            <label className="flex items-center gap-2 font-mono text-sm text-[#53657A]">
              <input
                type="checkbox"
                checked={filters.showInactive}
                onChange={(e) => setFilters({ showInactive: e.target.checked })}
                className="w-4 h-4 border border-[#C7D2DF]"
              />
              SHOW INACTIVE
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          <table className="w-full text-left font-mono text-sm whitespace-nowrap border-collapse">
            <thead className="bg-[#293A50] text-[#F5F7FA] sticky top-0 z-10">
              <tr>
                {["NAME", "CITY", "PHONE", "EMAIL", "CASES WITH FEES", "TOTAL BILLED", "TOTAL RECEIVED", "BALANCE", "UNPAID", "STATUS", "ACTIONS"].map((h) => (
                  <th key={h} className="px-3 py-3 border-r border-[#293A50] font-bold tracking-wider uppercase text-sm last:border-r-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={11} className="px-6 py-12 text-center font-bold text-[#53657A] animate-pulse">
                    LOADING AGENTS…
                  </td>
                </tr>
              ) : pagedAgents.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-16 text-center">
                    <div className="font-mono font-bold text-[#53657A] uppercase tracking-widest mb-1">
                      No agents found.
                    </div>
                    <div className="font-mono text-sm text-[#6F8095]">
                      Create your first agent to get started.
                    </div>
                  </td>
                </tr>
              ) : (
                pagedAgents.map((agent, i) => (
                  <tr
                    key={agent.id}
                    className={`cursor-pointer border-b border-[#C7D2DF]/70 transition-colors ${
                      i % 2 === 0 ? "bg-[#F5F7FA]" : "bg-white"
                    } hover:bg-[#C7D2DF]`}
                    onClick={() => setSelectedAgent(agent)}
                  >
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold">
                      {agent.name}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {agent.city || "—"}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {agent.phone || "—"}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {agent.email || "—"}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold">
                      {agent.casesWithFees}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {formatCurrency(agent.totalBilled)}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 text-[#0F766E]">
                      {formatCurrency(agent.totalPaid)}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70 font-bold">
                      {formatCurrency(agent.balanceDue)}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {agent.unpaidEntries > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#C63D33] font-bold">
                          <AlertCircle className="h-3 w-3" /> {agent.unpaidEntries}
                        </span>
                      ) : (
                        <span className="text-[#0F766E]">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2 border-r border-[#C7D2DF]/70">
                      {agent.isActive ? (
                        <span className="inline-block px-1.5 py-0.5 text-sm font-bold uppercase border border-[#C7D2DF] bg-[#E7F2EF] text-[#0F766E]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="inline-block px-1.5 py-0.5 text-sm font-bold uppercase border border-[#C7D2DF] bg-[#F5F7FA] text-[#53657A]">
                          INACTIVE
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {!isViewer ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(agent);
                          }}
                          className="inline-flex items-center gap-1 border border-[#C7D2DF] bg-white px-2 py-1 font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white"
                        >
                          <Edit className="h-3 w-3" /> EDIT
                        </button>
                      ) : (
                        <span className="font-mono text-sm text-[#6F8095] uppercase">—</span>
                      )}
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
              PAGE {page} OF {totalPages} · {filteredAgents.length} AGENTS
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
      </div>

      {/* Agent Detail Modal */}
      {selectedAgent && !isEditing && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#293A50]/55 p-4" onClick={() => setSelectedAgent(null)}>
          <section className="w-full max-w-7xl rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)] max-h-[90vh] overflow-auto" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">AGENT DETAIL</div>
                <h2 className="mt-1 font-sans font-bold text-3xl uppercase leading-none text-[#293A50]">{selectedAgent.name}</h2>
                <div className="mt-2 font-mono text-sm font-bold uppercase">
                  {selectedAgent.city || "NO CITY"} · {selectedAgent.phone || "NO PHONE"} · {selectedAgent.email || "NO EMAIL"}
                </div>
              </div>
              <button type="button" onClick={() => setSelectedAgent(null)} className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Case assignment stats — sourced from trademarks.agent text field */}
            <div className="mt-4">
              <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33] mb-2">CASE ASSIGNMENT (from trademark records)</div>
              <div className="grid grid-cols-3 gap-2">
                <div className="border border-[#C7D2DF] bg-white p-3 shadow-none">
                  <span className="block text-sm font-bold text-[#53657A] uppercase">ASSIGNED (STAGE 2)</span>
                  <strong className="font-sans font-bold text-2xl text-[#805D33]">
                    {caseCountsLoading ? "…" : (caseCounts?.assignedCases ?? "—")}
                  </strong>
                </div>
                <div className="border border-[#C7D2DF] bg-white p-3 shadow-none">
                  <span className="block text-sm font-bold text-[#53657A] uppercase">ACCEPTED (STAGE 2)</span>
                  <strong className="font-sans font-bold text-2xl text-[#0F766E]">
                    {caseCountsLoading ? "…" : (caseCounts?.acceptedCases ?? "—")}
                  </strong>
                </div>
                <div className="border border-[#C7D2DF] bg-white p-3 shadow-none">
                  <span className="block text-sm font-bold text-[#53657A] uppercase">TOTAL CASES</span>
                  <strong className="font-sans font-bold text-2xl">
                    {caseCountsLoading ? "…" : (caseCounts?.totalAssignedCases ?? "—")}
                  </strong>
                </div>
              </div>
              <p className="mt-1 font-mono text-sm text-[#6F8095] uppercase tracking-wider">
                Matched by exact agent name — trademarks.agent text field
              </p>
            </div>

            {/* Fee financial stats — from agent_fees via agent_summary view */}
            <div className="mt-3">
              <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33] mb-2">FEE FINANCIAL SUMMARY (from agent_fees)</div>
              <div className="grid grid-cols-2 gap-3 border border-[#C7D2DF] bg-white p-3 font-mono text-sm uppercase sm:grid-cols-4">
                <div><span className="block text-sm font-bold text-[#53657A]">CASES W/ FEES</span><strong>{selectedAgent.casesWithFees}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">TOTAL BILLED</span><strong>{formatCurrency(selectedAgent.totalBilled)}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">TOTAL RECEIVED</span><strong className="text-[#0F766E]">{formatCurrency(selectedAgent.totalPaid)}</strong></div>
                <div><span className="block text-sm font-bold text-[#53657A]">BALANCE</span><strong className={selectedAgent.balanceDue > 0 ? "text-[#C63D33]" : "text-[#0F766E]"}>{formatCurrency(selectedAgent.balanceDue)}</strong></div>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-mono text-sm font-bold uppercase text-[#293A50]">Fee Entries</h3>
              <p className="font-mono text-sm text-[#53657A] mt-1">
                Fees are managed per-case. Open a specific trademark record to add or edit fees.
              </p>
            </div>

            <div className="mt-3 border border-[#C7D2DF] bg-white overflow-auto max-h-60">
              <table className="w-full text-left font-mono text-sm whitespace-nowrap">
                <thead className="bg-[#293A50] text-[#F5F7FA]">
                  <tr>
                    {["CASE", "APP NAME", "DESCRIPTION", "BILLED", "PAID", "BALANCE", "DATE", "STATUS", "ACTIONS"].map((h, i) => (
                      <th key={`${h}-${i}`} className="px-2 py-2 border-r border-[#293A50] font-bold tracking-wider uppercase text-sm last:border-r-0">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {feesLoading ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center font-bold text-[#53657A] animate-pulse">
                        LOADING FEES…
                      </td>
                    </tr>
                  ) : agentFees.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center font-mono text-sm text-[#6F8095]">
                        No fee entries yet.
                      </td>
                    </tr>
                  ) : (
                    agentFees.map((fee) => (
                      <tr key={fee.id} className="border-b border-[#C7D2DF]/70">
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70 font-bold">
                          {fee.trademarkId ? (
                            <Link
                              href={`/record/${fee.trademarkId}`}
                              className="inline-flex items-center gap-1 text-[#C63D33] hover:underline"
                              title={`View record ${fee.caseNumber || ""}`}
                            >
                              <span>{fee.caseNumber || "—"}</span>
                              <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                            </Link>
                          ) : (
                            fee.caseNumber || "—"
                          )}
                        </td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70 max-w-[150px] truncate">{fee.appName || "—"}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70">{fee.description}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70">{formatCurrency(fee.amountBilled)}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70 text-[#0F766E]">{formatCurrency(fee.amountPaid)}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70 font-bold">{formatCurrency(fee.balanceDue)}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70">{fee.feeDate}</td>
                        <td className="px-2 py-1.5 border-r border-[#C7D2DF]/70">
                          {fee.paid ? (
                            <CheckCircle className="h-4 w-4 text-[#0F766E]" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-[#C63D33]" />
                          )}
                        </td>
                        <td className="px-2 py-1.5">
                          {!isViewer ? (
                            <button
                              onClick={() => {
                                if (confirm("Delete this fee record permanently?")) {
                                  deleteFeeMutation.mutate(fee.id);
                                }
                              }}
                              disabled={deleteFeeMutation.isPending}
                              className="border-2 border-[#C63D33] bg-white px-2 py-1 font-mono text-sm font-bold uppercase text-[#C63D33] hover:bg-[#C63D33] hover:text-white transition-colors disabled:opacity-50"
                              title="Delete fee"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Edit/Create Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#293A50]/55 p-4" onClick={() => setIsEditing(false)}>
          <section className="w-full max-w-md rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">
                  {selectedAgent ? "EDIT AGENT" : "NEW AGENT"}
                </div>
                <h2 className="mt-1 font-sans font-bold text-2xl uppercase leading-none text-[#293A50]">
                  {selectedAgent ? selectedAgent.name : "CREATE AGENT"}
                </h2>
              </div>
              <button type="button" onClick={() => setIsEditing(false)} className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <div>
                <label className="font-mono text-sm font-bold uppercase text-[#53657A]">NAME *</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="mt-1 h-10 w-full px-3 border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                  placeholder="Agent name"
                />
              </div>
              <div>
                <label className="font-mono text-sm font-bold uppercase text-[#53657A]">CITY</label>
                <input
                  type="text"
                  value={editForm.city || ""}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  className="mt-1 h-10 w-full px-3 border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="font-mono text-sm font-bold uppercase text-[#53657A]">PHONE</label>
                <input
                  type="text"
                  value={editForm.phone || ""}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="mt-1 h-10 w-full px-3 border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                  placeholder="Phone number"
                />
              </div>
              <div>
                <label className="font-mono text-sm font-bold uppercase text-[#53657A]">EMAIL</label>
                <input
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="mt-1 h-10 w-full px-3 border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                  placeholder="Email address"
                />
              </div>
              {selectedAgent && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editForm.isActive ?? true}
                    onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                    className="w-4 h-4 border border-[#C7D2DF]"
                  />
                  <label htmlFor="isActive" className="font-mono text-sm text-[#53657A]">ACTIVE</label>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={selectedAgent ? handleUpdateAgent : handleCreateAgent}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="flex-1 border-2 border-[#0F766E] bg-[#E7F2EF] px-3 py-2 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? "SAVING…" : selectedAgent ? "UPDATE" : "CREATE"}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 border-2 border-[#C63D33] bg-white px-3 py-2 font-mono text-sm font-bold uppercase text-[#C63D33] hover:bg-[#C63D33] hover:text-white transition-colors"
              >
                CANCEL
              </button>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}