import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Plus,
  Search,
  Database,
  Users2,
  X,
  BookOpen,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import { getStats, listAuditLogs, listAgents, STAGES } from "@/lib/api";
import type { TrademarkStats, AuditLogEntry } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { formatDate } from "@/lib/utils";

const NICE_CLASSES = Array.from({ length: 45 }, (_, i) => String(i + 1));

function shortUser(id: string) {
  if (!id || id === "system") return "system";
  if (id.includes("@")) return id.split("@")[0];
  if (/^[0-9a-f-]{20,}$/i.test(id)) return "admin";
  return id.length > 20 ? id.slice(0, 16) + "…" : id;
}

export function Dashboard() {
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("");

  const hasActiveFilters = Boolean(selectedAgent || selectedClass);

  const clearFilters = () => {
    setSelectedAgent("");
    setSelectedClass("");
  };

  const {
    data: stats,
    isLoading: isLoadingStats,
    isError: isStatsError,
    refetch: refetchStats,
  } = useQuery<TrademarkStats>({
    queryKey: ["stats", selectedAgent, selectedClass],
    queryFn: () =>
      getStats({
        agent: selectedAgent || undefined,
        appClass: selectedClass || undefined,
      }),
    staleTime: 30_000,
  });

  const { data: agents = [] } = useQuery<string[]>({
    queryKey: ["agents"],
    queryFn: listAgents,
    staleTime: 5 * 60_000,
  });

  const { data: recentActivity = [], isLoading: isLoadingActivity } = useQuery<AuditLogEntry[]>({
    queryKey: ["recent-activity"],
    queryFn: () => listAuditLogs(12, 0),
    staleTime: 30_000,
  });

  const stageCountsMap = useMemo(() => {
    const map = new Map<string, number>();
    STAGES.forEach((stage) => map.set(stage, 0));
    stats?.byStage?.forEach(({ stage, count }) => {
      map.set(stage, count);
    });
    return map;
  }, [stats]);

  const getStageCount = (stage: string) => stageCountsMap.get(stage) ?? 0;
  const totalCount = stats?.total ?? 0;

  const s1Count = getStageCount("STAGE 1");
  const s2Count = getStageCount("STAGE 2");
  const s3Count = getStageCount("STAGE 3");
  const s4Count = getStageCount("STAGE 4");
  const stoppedCount = getStageCount("STOPPED");

  const s1Pct = totalCount > 0 ? ((s1Count / totalCount) * 100).toFixed(0) : "0";
  const s2Pct = totalCount > 0 ? ((s2Count / totalCount) * 100).toFixed(0) : "0";
  const s3Pct = totalCount > 0 ? ((s3Count / totalCount) * 100).toFixed(0) : "0";
  const s4Pct = totalCount > 0 ? ((s4Count / totalCount) * 100).toFixed(0) : "0";

  const sortedCities = useMemo(() => {
    if (!stats?.byCity) return [];
    return [...stats.byCity]
      .filter((c) => Boolean(c.city))
      .sort((a, b) => b.count - a.count);
  }, [stats?.byCity]);

  return (
    <AppShell>
      <div className="main-layout flex-1 w-full overflow-hidden flex flex-col xl:grid xl:grid-cols-[248px_1fr_336px] bg-[#F5F7FA]">
        {/* Left Sidebar */}
        <aside className="sidebar-block border-b xl:border-b-0 xl:border-r border-[#C7D2DF] bg-white p-5 sm:p-6 flex flex-col gap-6 overflow-y-auto shrink-0 z-10">
          <div>
            <div className="section-tag">Direct Actions</div>
            <div className="nav-stack">
              <Link
                href="/database?new=1"
                className="nav-item !bg-[#C63D33] hover:!bg-[#A82F28] !text-white !border-[#C63D33] shadow-[0_2px_8px_rgba(198,61,51,0.22)] no-underline"
              >
                <span>Add Record</span>
                <Plus className="w-4 h-4 text-white" />
              </Link>

              <Link
                href="/assigned"
                className="nav-item no-underline text-[#293A50] hover:text-[#C63D33]"
              >
                <span>Assigned Queue</span>
                <Users2 className="w-4 h-4 text-[#53657A]" />
              </Link>

              <Link
                href="/publication"
                className="nav-item no-underline text-[#293A50] hover:text-[#C63D33]"
              >
                <span>Publication</span>
                <BookOpen className="w-4 h-4 text-[#53657A]" />
              </Link>

              <Link
                href="/payments"
                className="nav-item no-underline text-[#293A50] hover:text-[#C63D33]"
              >
                <span>Payments</span>
                <CreditCard className="w-4 h-4 text-[#53657A]" />
              </Link>

              <Link
                href="/search"
                className="nav-item no-underline text-[#293A50] hover:text-[#C63D33]"
              >
                <span>Search Registry</span>
                <Search className="w-4 h-4 text-[#53657A]" />
              </Link>

              <Link
                href="/database"
                className="nav-item no-underline text-[#293A50] hover:text-[#C63D33]"
              >
                <span>View Datasheet</span>
                <Database className="w-4 h-4 text-[#53657A]" />
              </Link>
            </div>
          </div>

          <div>
            <div className="section-tag">Jurisdiction</div>
            {sortedCities.length === 0 ? (
              <div className="font-sans text-xs text-[#53657A] py-2">
                No jurisdiction data available.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {sortedCities.slice(0, 6).map((item) => {
                  const pct = totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : "0.0";
                  const numericPct = totalCount > 0 ? (item.count / totalCount) * 100 : 0;
                  return (
                    <div
                      key={item.city}
                      className="flex flex-col gap-1.5 text-xs pb-2.5 border-b border-[#EAF0F5] last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sans font-semibold text-[#293A50] uppercase truncate">
                          {item.city}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#53657A] font-bold">
                          {pct}% ({item.count})
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EAF0F5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#C63D33]"
                          style={{ width: `${Math.min(100, Math.max(0, numericPct))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center Stage */}
        <div className="center-stage flex-1 overflow-y-auto p-5 sm:p-7 lg:p-8 flex flex-col gap-6 bg-[#F5F7FA]">
          {/* Hero KPI Banner */}
          <section className="rounded-xl border border-[#C7D2DF] bg-white p-6 shadow-[0_2px_10px_rgba(41,58,80,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-baseline gap-4">
              <span className="font-sans font-extrabold text-5xl sm:text-6xl leading-none text-[#293A50] tabular-nums tracking-tight">
                {String(totalCount).padStart(2, "0")}
              </span>
              <div className="flex flex-col">
                <h1 className="font-sans text-xl sm:text-2xl font-bold text-[#C63D33] tracking-tight leading-tight m-0">
                  Active Records
                </h1>
                <span className="font-sans text-xs text-[#53657A] mt-0.5">
                  Staff Registry &middot; Live Dataset &middot; {new Date().getFullYear()}
                </span>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
              <select
                aria-label="Filter by Agent"
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="h-9 px-3 rounded-lg bg-white border border-[#C7D2DF] font-sans text-xs font-semibold text-[#293A50] focus:border-[#C63D33] focus:outline-none focus:ring-2 focus:ring-[#C63D33]/20 cursor-pointer"
              >
                <option value="">All Agents</option>
                {agents.map((agent) => (
                  <option key={agent} value={agent}>
                    {agent}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="h-9 px-3 rounded-lg bg-white border border-[#C7D2DF] font-sans text-xs font-semibold text-[#293A50] focus:border-[#C63D33] focus:outline-none focus:ring-2 focus:ring-[#C63D33]/20 cursor-pointer"
              >
                <option value="">All Classes</option>
                {NICE_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="h-9 px-3 rounded-lg bg-[#C63D33] hover:bg-[#A82F28] text-white font-sans text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
          </section>

          {/* Loading or Error State */}
          {isLoadingStats ? (
            <div className="p-8 rounded-xl border border-[#C7D2DF] bg-white text-center font-sans text-sm text-[#53657A] space-y-1.5 shadow-[0_2px_10px_rgba(41,58,80,0.05)]">
              <div className="font-semibold text-[#293A50]">Loading database metrics…</div>
              <div className="text-xs">Querying trademark registry records</div>
            </div>
          ) : isStatsError || !stats ? (
            <div className="p-5 rounded-xl border border-[#EFC6C3] bg-[#FCECEB] text-[#C63D33] font-sans flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div className="text-sm font-semibold">
                  Failed to load database metrics. Please retry.
                </div>
              </div>
              <button
                onClick={() => refetchStats()}
                className="px-4 py-2 rounded-lg bg-[#C63D33] hover:bg-[#A82F28] text-white font-sans font-semibold text-xs cursor-pointer transition-colors"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* 3 Primary Stage KPI Cards */}
              <section aria-label="Key Stage Metrics" className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_2px_10px_rgba(41,58,80,0.06)] flex flex-col justify-between transition-shadow hover:shadow-[0_6px_16px_rgba(41,58,80,0.10)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0F766E]">Stage 1</span>
                    <span className="text-[#53657A]">Initial Docket</span>
                  </div>
                  <div className="font-sans font-extrabold text-4xl leading-none my-3 text-[#293A50] tabular-nums">
                    {s1Count}
                  </div>
                  <div className="font-sans text-xs font-medium text-[#53657A] pt-2.5 border-t border-[#EAF0F5]">
                    Filing &middot; Examination
                  </div>
                </div>

                <div className="rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_2px_10px_rgba(41,58,80,0.06)] flex flex-col justify-between transition-shadow hover:shadow-[0_6px_16px_rgba(41,58,80,0.10)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#805D33]">Stage 2</span>
                    <span className="text-[#53657A]">Proceedings</span>
                  </div>
                  <div className="font-sans font-extrabold text-4xl leading-none my-3 text-[#293A50] tabular-nums">
                    {s2Count}
                  </div>
                  <div className="font-sans text-xs font-medium text-[#53657A] pt-2.5 border-t border-[#EAF0F5]">
                    Assignment &middot; Hearing
                  </div>
                </div>

                <div className="rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_2px_10px_rgba(41,58,80,0.06)] flex flex-col justify-between transition-shadow hover:shadow-[0_6px_16px_rgba(41,58,80,0.10)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#C63D33]">Stage 3</span>
                    <span className="text-[#53657A]">Journal</span>
                  </div>
                  <div className="font-sans font-extrabold text-4xl leading-none my-3 text-[#293A50] tabular-nums">
                    {s3Count}
                  </div>
                  <div className="font-sans text-xs font-medium text-[#53657A] pt-2.5 border-t border-[#EAF0F5]">
                    Publication &middot; Opposition
                  </div>
                </div>
              </section>

              {/* Secondary Status Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#C7D2DF] bg-white px-4 py-3.5 shadow-[0_1px_6px_rgba(41,58,80,0.05)] flex items-center justify-between">
                  <span className="font-sans text-xs font-semibold text-[#53657A]">Stage 4 (Certified)</span>
                  <span className="font-sans font-bold text-xl text-[#0F766E] tabular-nums">{s4Count}</span>
                </div>
                <div className="rounded-xl border border-[#C7D2DF] bg-white px-4 py-3.5 shadow-[0_1px_6px_rgba(41,58,80,0.05)] flex items-center justify-between">
                  <span className="font-sans text-xs font-semibold text-[#53657A]">Inactive / Stopped</span>
                  <span className="font-sans font-bold text-xl text-[#C63D33] tabular-nums">{stoppedCount}</span>
                </div>
                <div className="rounded-xl border border-[#C7D2DF] bg-white px-4 py-3.5 shadow-[0_1px_6px_rgba(41,58,80,0.05)] flex items-center justify-between">
                  <span className="font-sans text-xs font-semibold text-[#53657A]">Modified (7 Days)</span>
                  <span className="font-sans font-bold text-xl text-[#805D33] tabular-nums">{stats.recentlyModified ?? 0}</span>
                </div>
              </div>

              {/* Navy Workflow Progression Panel */}
              <section className="rounded-xl bg-[#293A50] text-white border border-[#344C68] p-6 shadow-[0_4px_14px_rgba(41,58,80,0.16)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5 border-b border-white/15 pb-3">
                  <h2 className="font-sans text-sm font-bold tracking-wide text-white m-0">
                    Case Workflow Progression
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[#D9C5A7] tabular-nums">
                    {totalCount} total active cases
                  </span>
                </div>

                <div className="mb-6">
                  <div className="h-3.5 w-full rounded-full bg-[#344C68] flex overflow-hidden">
                    <div
                      style={{ width: `${s1Pct}%` }}
                      className="bg-[#0F766E] h-full transition-all duration-500"
                      title={`Stage 1: ${s1Pct}% (${s1Count})`}
                    />
                    <div
                      style={{ width: `${s2Pct}%` }}
                      className="bg-[#D9C5A7] h-full transition-all duration-500"
                      title={`Stage 2: ${s2Pct}% (${s2Count})`}
                    />
                    <div
                      style={{ width: `${s3Pct}%` }}
                      className="bg-[#C63D33] h-full transition-all duration-500"
                      title={`Stage 3: ${s3Pct}% (${s3Count})`}
                    />
                    <div
                      style={{ width: `${s4Pct}%` }}
                      className="bg-[#115E59] h-full transition-all duration-500"
                      title={`Stage 4: ${s4Pct}% (${s4Count})`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <span className="font-mono text-[11px] text-[#7DD3C9] font-semibold">Stage 1 &middot; Filing</span>
                    <span className="font-sans font-bold text-2xl text-white mt-0.5 tabular-nums">{s1Count}</span>
                    <span className="font-sans text-xs text-white/60 tabular-nums">{s1Pct}% of total</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[11px] text-[#D9C5A7] font-semibold">Stage 2 &middot; Hearing</span>
                    <span className="font-sans font-bold text-2xl text-white mt-0.5 tabular-nums">{s2Count}</span>
                    <span className="font-sans text-xs text-white/60 tabular-nums">{s2Pct}% of total</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[11px] text-[#F5A8A2] font-semibold">Stage 3 &middot; Opposition</span>
                    <span className="font-sans font-bold text-2xl text-white mt-0.5 tabular-nums">{s3Count}</span>
                    <span className="font-sans text-xs text-white/60 tabular-nums">{s3Pct}% of total</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[11px] text-[#99E0D7] font-semibold">Stage 4 &middot; Certified</span>
                    <span className="font-sans font-bold text-2xl text-white mt-0.5 tabular-nums">{s4Count}</span>
                    <span className="font-sans text-xs text-white/60 tabular-nums">{s4Pct}% of total</span>
                  </div>
                </div>
              </section>

              {/* Statutory Matches Grid */}
              <section className="rounded-xl border border-[#C7D2DF] bg-white p-6 shadow-[0_2px_10px_rgba(41,58,80,0.06)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="font-sans text-sm font-bold text-[#293A50] m-0">
                    IPO Statutory Form Matches
                  </h2>
                  <span className="font-mono text-[11px] text-[#53657A]">
                    TM5 &middot; TM6 &middot; TM11 &middot; TM16 &middot; TM56
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {stats.byTmForm.map(({ form, count }) => {
                    const filterParams = new URLSearchParams();
                    filterParams.set("tmForm", form);
                    if (selectedAgent) filterParams.set("agent", selectedAgent);
                    if (selectedClass) filterParams.set("appClass", selectedClass);

                    return (
                      <Link
                        key={form}
                        href={`/database?${filterParams.toString()}`}
                        className="rounded-lg border border-[#C7D2DF] bg-[#F5F7FA] hover:bg-[#EAF0F5] hover:border-[#9FB0C4] p-4 text-center transition-colors block no-underline"
                      >
                        <span className="block font-sans font-extrabold text-xl text-[#C63D33] leading-none">
                          {form}
                        </span>
                        <span className="block font-mono text-[11px] font-semibold text-[#53657A] mt-1.5 tabular-nums">
                          {count} matches
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Event Logs Drawer */}
        <aside className="right-drawer border-t xl:border-t-0 xl:border-l border-[#C7D2DF] bg-white flex flex-col overflow-hidden shrink-0 z-10 w-full xl:w-[336px]">
          <div className="bg-[#293A50] text-white px-5 py-3.5 border-b border-[#344C68] flex items-center justify-between shrink-0">
            <h2 className="font-sans text-sm font-bold tracking-wide text-white m-0">
              Event Logs
            </h2>
            <Link
              href="/logs"
              className="font-sans text-xs font-semibold text-[#D9C5A7] hover:text-white transition-colors no-underline whitespace-nowrap"
            >
              All Events &rarr;
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto p-4 divide-y divide-[#EAF0F5] max-h-[440px] xl:max-h-none">
            {isLoadingActivity ? (
              <div className="p-6 font-sans text-xs text-[#53657A] text-center">
                Loading event logs…
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="p-6 font-sans text-xs text-[#53657A] text-center">
                No recent activity recorded.
              </div>
            ) : (
              recentActivity.map((log) => {
                const actionColor =
                  log.action === "CREATE" || log.action === "INSERT"
                    ? "text-[#0F766E]"
                    : log.action === "DELETE"
                    ? "text-[#C63D33]"
                    : "text-[#805D33]";

                return (
                  <div key={log.id} className="py-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={`font-bold uppercase tracking-wide ${actionColor}`}>
                        {log.action}
                      </span>
                      <span className="text-[#53657A] tabular-nums">
                        {formatDate(log.changedAt)}
                      </span>
                    </div>

                    <Link
                      href={log.recordId ? `/record/${log.recordId}` : "/database"}
                      className="font-sans font-semibold text-sm text-[#293A50] hover:text-[#C63D33] hover:underline truncate block no-underline"
                    >
                      {log.caseNo || log.record || "N/A"}{log.applicationName ? ` \u00B7 ${log.applicationName}` : ""}
                    </Link>

                    <div className="text-xs text-[#53657A] flex items-center justify-between gap-2">
                      <span className="truncate">
                        {log.clientCode ? `${log.clientCode} \u00B7 ` : ""}By {shortUser(log.changedBy)}
                      </span>
                      {log.caseType && (
                        <span className="font-mono text-[10px] font-semibold text-[#53657A] shrink-0">
                          {log.caseType}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
