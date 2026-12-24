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
      <div className="main-layout flex-1 w-full overflow-hidden flex flex-col xl:grid xl:grid-cols-[256px_1fr_340px] bg-[#F0E8D0]">
        {/* Left Sidebar */}
        <aside className="sidebar-block border-b-[3px] xl:border-b-0 xl:border-r-[3px] border-[#0C0C0C] bg-[#FAF6EE] p-5 sm:p-6 flex flex-col gap-6 overflow-y-auto shrink-0 z-10">
          <div>
            <div className="section-tag">Direct Actions</div>
            <div className="nav-stack">
              <Link
                href="/database?new=1"
                className="nav-item !bg-[#C94A00] hover:!bg-[#A83D00] !text-white !border-[#0C0C0C] shadow-[3px_3px_0_#0C0C0C] hover:shadow-[4px_4px_0_#0C0C0C] hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all no-underline"
              >
                <span>Add Record</span>
                <Plus className="w-4 h-4 text-white" />
              </Link>

              <Link
                href="/assigned"
                className="nav-item no-underline bg-[#FFFFFF] text-[#0C0C0C] border-[#0C0C0C] hover:bg-[#F5EEDC] shadow-[2px_2px_0_#0C0C0C]"
              >
                <span>Assigned Queue</span>
                <Users2 className="w-4 h-4 text-[#0C0C0C]" />
              </Link>

              <Link
                href="/publication"
                className="nav-item no-underline bg-[#FFFFFF] text-[#0C0C0C] border-[#0C0C0C] hover:bg-[#F5EEDC] shadow-[2px_2px_0_#0C0C0C]"
              >
                <span>Publication</span>
                <BookOpen className="w-4 h-4 text-[#0C0C0C]" />
              </Link>

              <Link
                href="/payments"
                className="nav-item no-underline bg-[#FFFFFF] text-[#0C0C0C] border-[#0C0C0C] hover:bg-[#F5EEDC] shadow-[2px_2px_0_#0C0C0C]"
              >
                <span>Payments</span>
                <CreditCard className="w-4 h-4 text-[#0C0C0C]" />
              </Link>

              <Link
                href="/search"
                className="nav-item no-underline bg-[#FFFFFF] text-[#0C0C0C] border-[#0C0C0C] hover:bg-[#F5EEDC] shadow-[2px_2px_0_#0C0C0C]"
              >
                <span>Search Registry</span>
                <Search className="w-4 h-4 text-[#0C0C0C]" />
              </Link>

              <Link
                href="/database"
                className="nav-item no-underline bg-[#FFFFFF] text-[#0C0C0C] border-[#0C0C0C] hover:bg-[#F5EEDC] shadow-[2px_2px_0_#0C0C0C]"
              >
                <span>View Datasheet</span>
                <Database className="w-4 h-4 text-[#0C0C0C]" />
              </Link>
            </div>
          </div>

          <div>
            <div className="section-tag">Jurisdiction</div>
            {sortedCities.length === 0 ? (
              <div className="font-mono text-xs text-[#59554C] py-2">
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
                      className="flex flex-col gap-1.5 text-xs pb-2.5 border-b-2 border-[#E8DFC7] last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#0C0C0C] uppercase truncate tracking-wide">
                          {item.city}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#59554C] font-bold">
                          {pct}% ({item.count})
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-[#E8DFC7] border-2 border-[#0C0C0C] overflow-hidden">
                        <div
                          className="h-full bg-[#C94A00]"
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
        <div className="center-stage bg-dot-grid flex-1 overflow-y-auto p-5 sm:p-7 lg:p-8 flex flex-col gap-6 bg-[#F0E8D0]">
          {/* Hero KPI Banner */}
          <section className="bx-card bg-[#FAF6EE] border-[3px] border-[#0C0C0C] rounded-[6px] p-6 shadow-[5px_5px_0_#0C0C0C] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-baseline gap-4">
              <span className="bx-display text-6xl sm:text-7xl leading-none text-[#0C0C0C] tabular-nums tracking-wider">
                {String(totalCount).padStart(2, "0")}
              </span>
              <div className="flex flex-col">
                <h1 className="bx-display text-3xl sm:text-4xl text-[#C94A00] tracking-wider leading-none m-0">
                  Active Records
                </h1>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#59554C] mt-1">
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
                className="bx-input h-10 px-3 rounded-none bg-[#FFFFFF] border-2 border-[#0C0C0C] font-mono text-xs font-medium text-[#0C0C0C] focus:border-[#C94A00] focus:outline-none cursor-pointer shadow-[2px_2px_0_#0C0C0C]"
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
                className="bx-input h-10 px-3 rounded-none bg-[#FFFFFF] border-2 border-[#0C0C0C] font-mono text-xs font-medium text-[#0C0C0C] focus:border-[#C94A00] focus:outline-none cursor-pointer shadow-[2px_2px_0_#0C0C0C]"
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
                  className="bx-btn bx-btn-primary h-10 px-3 text-xs flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
          </section>

          {/* Loading or Error State */}
          {isLoadingStats ? (
            <div className="bx-card p-8 bg-[#FAF6EE] border-[3px] border-[#0C0C0C] rounded-[6px] text-center font-mono text-xs text-[#59554C] space-y-1.5 shadow-[5px_5px_0_#0C0C0C]">
              <div className="font-bold uppercase tracking-wider text-[#0C0C0C]">Loading database metrics…</div>
              <div>Querying trademark registry records</div>
            </div>
          ) : isStatsError || !stats ? (
            <div className="bx-alert-error p-5 rounded-[6px] border-[3px] border-[#0C0C0C] bg-[#FEE2E2] text-[#B91C1C] shadow-[4px_4px_0_#0C0C0C] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div className="font-mono text-xs font-bold uppercase tracking-wide">
                  Failed to load database metrics. Please retry.
                </div>
              </div>
              <button
                onClick={() => refetchStats()}
                className="bx-btn bx-btn-danger px-4 py-2 text-xs cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* 3 Primary Stage KPI Cards */}
              <section aria-label="Key Stage Metrics" className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-[6px] border-[3px] border-[#0C0C0C] bg-[#FAF6EE] p-5 shadow-[4px_4px_0_#0C0C0C] flex flex-col justify-between transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_#0C0C0C] border-t-[8px] border-t-[#0D9970]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="bx-badge bg-[#E5F3EE] text-[#0A6B52] border-[#0C0C0C]">Stage 1</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#59554C]">Initial Docket</span>
                  </div>
                  <div className="bx-display text-6xl leading-none my-3 text-[#0C0C0C] tabular-nums">
                    {s1Count}
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wide font-medium text-[#59554C] pt-2.5 border-t-2 border-[#E8DFC7]">
                    Filing &middot; Examination
                  </div>
                </div>

                <div className="rounded-[6px] border-[3px] border-[#0C0C0C] bg-[#FAF6EE] p-5 shadow-[4px_4px_0_#0C0C0C] flex flex-col justify-between transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_#0C0C0C] border-t-[8px] border-t-[#D4A800]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="bx-badge bg-[#FBF1C7] text-[#0C0C0C] border-[#0C0C0C]">Stage 2</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#59554C]">Proceedings</span>
                  </div>
                  <div className="bx-display text-6xl leading-none my-3 text-[#0C0C0C] tabular-nums">
                    {s2Count}
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wide font-medium text-[#59554C] pt-2.5 border-t-2 border-[#E8DFC7]">
                    Assignment &middot; Hearing
                  </div>
                </div>

                <div className="rounded-[6px] border-[3px] border-[#0C0C0C] bg-[#FAF6EE] p-5 shadow-[4px_4px_0_#0C0C0C] flex flex-col justify-between transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_#0C0C0C] border-t-[8px] border-t-[#C94A00]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="bx-badge bg-[#C94A00] text-white border-[#0C0C0C]">Stage 3</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#59554C]">Journal</span>
                  </div>
                  <div className="bx-display text-6xl leading-none my-3 text-[#0C0C0C] tabular-nums">
                    {s3Count}
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wide font-medium text-[#59554C] pt-2.5 border-t-2 border-[#E8DFC7]">
                    Publication &middot; Opposition
                  </div>
                </div>
              </section>

              {/* Secondary Status Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-[6px] border-2 border-[#0C0C0C] bg-[#FFFFFF] px-4 py-3.5 shadow-[3px_3px_0_#0C0C0C] flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] font-bold text-[#59554C]">Stage 4 (Certified)</span>
                  <span className="bx-display text-3xl leading-none text-[#0A6B52] tabular-nums">{s4Count}</span>
                </div>
                <div className="rounded-[6px] border-2 border-[#0C0C0C] bg-[#FFFFFF] px-4 py-3.5 shadow-[3px_3px_0_#0C0C0C] flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] font-bold text-[#59554C]">Inactive / Stopped</span>
                  <span className="bx-display text-3xl leading-none text-[#B91C1C] tabular-nums">{stoppedCount}</span>
                </div>
                <div className="rounded-[6px] border-2 border-[#0C0C0C] bg-[#FFFFFF] px-4 py-3.5 shadow-[3px_3px_0_#0C0C0C] flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] font-bold text-[#59554C]">Modified (7 Days)</span>
                  <span className="bx-display text-3xl leading-none text-[#C94A00] tabular-nums">{stats.recentlyModified ?? 0}</span>
                </div>
              </div>

              {/* Near-Black Workflow Progression Panel */}
              <section className="rounded-[6px] bg-[#0C0C0C] text-[#FAF6EE] border-[3px] border-[#0C0C0C] p-6 shadow-[5px_5px_0_#C94A00]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5 border-b-2 border-[#FAF6EE]/20 pb-3">
                  <h2 className="bx-display text-2xl tracking-wider text-[#FAF6EE] m-0 leading-none">
                    Case Workflow Progression
                  </h2>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C9A227] tabular-nums">
                    {totalCount} total active cases
                  </span>
                </div>

                <div className="mb-6">
                  <div className="h-5 w-full bg-[#1C1C1C] border-2 border-[#FAF6EE]/30 flex overflow-hidden">
                    <div
                      style={{ width: `${s1Pct}%` }}
                      className="bg-[#0D9970] h-full transition-all duration-500 border-r border-[#0C0C0C]"
                      title={`Stage 1: ${s1Pct}% (${s1Count})`}
                    />
                    <div
                      style={{ width: `${s2Pct}%` }}
                      className="bg-[#D4A800] h-full transition-all duration-500 border-r border-[#0C0C0C]"
                      title={`Stage 2: ${s2Pct}% (${s2Count})`}
                    />
                    <div
                      style={{ width: `${s3Pct}%` }}
                      className="bg-[#C94A00] h-full transition-all duration-500 border-r border-[#0C0C0C]"
                      title={`Stage 3: ${s3Pct}% (${s3Count})`}
                    />
                    <div
                      style={{ width: `${s4Pct}%` }}
                      className="bg-[#0A6B52] h-full transition-all duration-500"
                      title={`Stage 4: ${s4Pct}% (${s4Count})`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="flex flex-col border-l-4 border-[#0D9970] pl-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#0D9970] font-bold">Stage 1 &middot; Filing</span>
                    <span className="bx-display text-4xl leading-none text-white mt-1 tabular-nums">{s1Count}</span>
                    <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums">{s1Pct}% of total</span>
                  </div>
                  <div className="flex flex-col border-l-4 border-[#D4A800] pl-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#D4A800] font-bold">Stage 2 &middot; Hearing</span>
                    <span className="bx-display text-4xl leading-none text-white mt-1 tabular-nums">{s2Count}</span>
                    <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums">{s2Pct}% of total</span>
                  </div>
                  <div className="flex flex-col border-l-4 border-[#C94A00] pl-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C94A00] font-bold">Stage 3 &middot; Opposition</span>
                    <span className="bx-display text-4xl leading-none text-white mt-1 tabular-nums">{s3Count}</span>
                    <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums">{s3Pct}% of total</span>
                  </div>
                  <div className="flex flex-col border-l-4 border-[#0A6B52] pl-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6EE7B7] font-bold">Stage 4 &middot; Certified</span>
                    <span className="bx-display text-4xl leading-none text-white mt-1 tabular-nums">{s4Count}</span>
                    <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums">{s4Pct}% of total</span>
                  </div>
                </div>
              </section>

              {/* Statutory Matches Grid */}
              <section className="rounded-[6px] border-[3px] border-[#0C0C0C] bg-[#FAF6EE] p-6 shadow-[5px_5px_0_#0C0C0C]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-2.5 border-b-2 border-[#0C0C0C]">
                  <h2 className="bx-display text-2xl tracking-wider text-[#0C0C0C] m-0 leading-none">
                    IPO Statutory Form Matches
                  </h2>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#59554C]">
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
                        className="rounded-[4px] border-2 border-[#0C0C0C] bg-[#FFFFFF] hover:bg-[#FBF1C7] shadow-[3px_3px_0_#0C0C0C] hover:shadow-[4px_4px_0_#0C0C0C] hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-none p-4 text-center transition-all block no-underline"
                      >
                        <span className="block bx-display text-3xl text-[#C94A00] leading-none tracking-wider">
                          {form}
                        </span>
                        <span className="block font-mono text-[11px] font-bold uppercase text-[#59554C] mt-1.5 tabular-nums">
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
        <aside className="right-drawer border-t-[3px] xl:border-t-0 xl:border-l-[3px] border-[#0C0C0C] bg-[#FAF6EE] flex flex-col overflow-hidden shrink-0 z-10 w-full xl:w-[340px]">
          <div className="bg-[#0C0C0C] text-[#FAF6EE] px-5 py-3.5 border-b-[3px] border-[#C94A00] flex items-center justify-between shrink-0">
            <h2 className="bx-display text-2xl tracking-wider text-[#FAF6EE] m-0 leading-none">
              Event Logs
            </h2>
            <Link
              href="/logs"
              className="font-mono text-[11px] uppercase tracking-wider font-bold text-[#C9A227] hover:text-white transition-colors no-underline whitespace-nowrap"
            >
              All Events &rarr;
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto p-4 divide-y-2 divide-[#E8DFC7] max-h-[440px] xl:max-h-none">
            {isLoadingActivity ? (
              <div className="p-6 font-mono text-xs text-[#59554C] text-center uppercase tracking-wide">
                Loading event logs…
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="p-6 font-mono text-xs text-[#59554C] text-center uppercase tracking-wide">
                No recent activity recorded.
              </div>
            ) : (
              recentActivity.map((log) => {
                const actionStyle =
                  log.action === "CREATE" || log.action === "INSERT"
                    ? "bg-[#E5F3EE] text-[#0A6B52] border-[#0A6B52]"
                    : log.action === "DELETE"
                    ? "bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]"
                    : "bg-[#FBF1C7] text-[#0C0C0C] border-[#0C0C0C]";

                return (
                  <div key={log.id} className="py-3 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono gap-2">
                      <span className={`px-1.5 py-0.5 border font-bold uppercase tracking-wider text-[9px] rounded-[3px] ${actionStyle}`}>
                        {log.action}
                      </span>
                      <span className="text-[#59554C] tabular-nums text-[10px]">
                        {formatDate(log.changedAt)}
                      </span>
                    </div>

                    <Link
                      href={log.recordId ? `/record/${log.recordId}` : "/database"}
                      className="font-sans font-bold text-sm text-[#0C0C0C] hover:text-[#C94A00] hover:underline truncate block no-underline"
                    >
                      {log.caseNo || log.record || "N/A"}{log.applicationName ? ` \u00B7 ${log.applicationName}` : ""}
                    </Link>

                    <div className="font-mono text-[11px] text-[#59554C] flex items-center justify-between gap-2">
                      <span className="truncate">
                        {log.clientCode ? `${log.clientCode} \u00B7 ` : ""}By {shortUser(log.changedBy)}
                      </span>
                      {log.caseType && (
                        <span className="font-mono text-[10px] font-bold uppercase text-[#0C0C0C] shrink-0">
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
