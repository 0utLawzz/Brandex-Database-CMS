import { listTrademarkPage, searchTm, STAGES, CITIES, VALID_TYPES, listAgents, formatWorkflowLabel } from "@/lib/api";
import type { TrademarkRecord, TmSearchResult, TrademarkPage } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { formatDateShort, formatDateLong, getRelativeAge, getFormDate } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  SearchIcon, X, Filter, CheckCircle2, MinusCircle,
  ArrowRight, AlertCircle, ChevronLeft, ChevronRight,
} from "lucide-react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

export function GeneralSearchError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="px-6 py-12 text-center space-y-3" role="alert">
      <div className="font-mono font-bold text-[#C63D33] uppercase tracking-widest">
        Search failed
      </div>
      <div className="font-mono text-sm text-[#53657A]">
        {error.message || "Unable to complete the search. Please try again."}
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="border-2 border-[#C63D33] bg-[#C63D33] px-4 py-2 font-mono text-sm font-bold uppercase text-white hover:bg-[#293A50]"
      >
        Retry
      </button>
    </div>
  );
}

const STAGE_BADGE: Record<string, string> = {
  "STAGE 1": "bg-[#0F766E] text-white",
  "STAGE 2": "bg-[#805D33] text-white",
  "STAGE 3": "bg-[#C63D33] text-white",
  "STAGE 4": "bg-[#0F766E] text-white",
  "STOPPED": "bg-[#C63D33] text-white",
};

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function SearchRecordIdentity({ record }: { record: TrademarkRecord }) {
  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 p-3 sm:grid-cols-[5rem_minmax(0,1fr)_minmax(12rem,0.8fr)] sm:gap-4 sm:p-4">
      <div className="row-span-2 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border border-[#C7D2DF] bg-[#F5F7FA] sm:row-span-1 sm:h-20 sm:w-20">
        {record.image ? (
          <img src={record.image} alt={record.appName || "Trademark record"} className="h-full w-full object-contain" />
        ) : (
          <span className="font-mono text-[10px] uppercase text-[#6F8095]">No Img</span>
        )}
      </div>

      <div className="min-w-0">
        <div className="truncate font-sans font-bold text-xl uppercase leading-snug text-[#293A50] sm:text-2xl">
          {record.appName || "—"}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-[#53657A] sm:text-sm">
          <span>CLASS: <strong className="text-[#293A50]">{record.appClass || "—"}</strong></span>
          <span>TM: <strong className="text-[#293A50]">{record.tmCprNo || "—"}</strong></span>
        </div>
      </div>

      <div className="col-start-2 flex min-w-0 flex-col gap-2 sm:col-start-3 sm:row-start-1 sm:items-end">
        <div className="flex w-full items-center justify-between gap-2 sm:flex-col sm:items-end">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span className="font-mono text-[10px] font-bold uppercase text-[#53657A]">Type (Series)</span>
            <strong className="font-sans font-bold text-2xl leading-none text-[#C63D33] sm:text-3xl">{record.type || "—"}</strong>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-bold uppercase text-[#0F766E]">
            <CheckCircle2 className="h-3.5 w-3.5" /> FOUND
          </span>
        </div>
        <div className="grid w-full grid-cols-2 gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase text-[#53657A]">Client Code</div>
            <strong className="block truncate font-mono text-xs text-[#293A50] sm:text-sm">{record.clientCode || "—"}</strong>
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase text-[#53657A]">Case Number</div>
            <strong className="block truncate font-mono text-xs text-[#293A50] sm:text-sm">{record.caseNumber || "—"}</strong>
          </div>
        </div>
      </div>

      <div className="col-span-2 flex flex-wrap items-center gap-2 border-t border-[#C7D2DF]/70 pt-2 sm:col-span-3">
        {record.stage && (
          <span className={`inline-block border border-[#C7D2DF] px-3 py-1.5 font-mono text-sm font-bold uppercase tracking-wider shadow-none ${STAGE_BADGE[record.stage] ?? "bg-[#EAF0F5]"}`}>
            {record.stage}
          </span>
        )}
        {record.subStage && (
          <span className="inline-block border border-[#293A50]/40 bg-[#F5F7FA] px-2 py-0.5 font-mono text-sm font-bold uppercase tracking-wider text-[#293A50]">
            {formatWorkflowLabel(record.subStage)}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Result card body shared between TM lookup and general search ─────────────

function ResultCardBody({
  record,
  ttMatches,
  journal,
  showViewButton,
  onViewRecord,
}: {
  record: TrademarkRecord;
  ttMatches?: Record<string, any> | undefined;
  journal?: Record<string, any> | null;
  showViewButton?: boolean;
  onViewRecord?: (id: string) => void;
}) {
  const matches = (ttMatches ?? {}) as Record<string, any>;

  return (
    <div className="px-4 pb-4 space-y-2 border-t border-[#C7D2DF]/70 pt-3">
      <div className="font-mono text-sm text-[#53657A] flex flex-wrap gap-x-3">
        <span>CITY: <strong className="text-[#293A50]">{record.city || "—"}</strong></span>
        <span>AGENT: <strong className="text-[#293A50]">{record.agent || <span className="italic">unassigned</span>}</strong></span>
      </div>

      <div>
        <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A] mb-1">
          TM FORM IPO (REGISTRY MATCHES)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["TM5", "TM6", "TM11", "TM16", "TM56"] as const).map((s) => {
            const hasForm = Boolean(matches[s]);
            const formDate = getFormDate(matches, s);
            const formattedDate = formDate ? formatDateLong(formDate) : null;
            const relativeAge = formDate ? getRelativeAge(formDate) : null;

            return hasForm ? (
              <div key={s} className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1 px-2 py-0.5 font-mono text-sm font-bold border-2 border-[#0F766E] text-[#0F766E] bg-[#0F766E]/10">
                  <CheckCircle2 className="w-2.5 h-2.5" /> {s}
                </span>
                {formattedDate && (
                  <div className="font-mono text-sm text-[#53657A]">
                    {formattedDate} · {relativeAge}
                  </div>
                )}
                {!formattedDate && (
                  <div className="font-mono text-sm text-[#53657A]">
                    Date not available
                  </div>
                )}
              </div>
            ) : null;
          })}
          {(!matches.TM5 && !matches.TM6 && !matches.TM11 && !matches.TM16 && !matches.TM56) && (
            <span className="font-mono text-sm text-[#6F8095] italic">No forms found</span>
          )}
        </div>
      </div>

      {journal ? (
        <div className="border-2 border-[#0F766E] bg-[#0F766E]/5 px-3 py-2">
          <div className="flex items-center gap-2 font-mono text-sm font-bold text-[#0F766E] mb-1">
            <CheckCircle2 className="w-3 h-3" /> JOURNAL
          </div>
          <div className="font-mono text-sm text-[#293A50] space-x-3">
            <span>NO: <strong>{String(journal["Journal No"] || "")}</strong></span>
            <span>DATE: <strong>{journal["Journal Date"] ? formatDateShort(journal["Journal Date"] as string) : "—"}</strong></span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 font-mono text-sm text-[#6F8095]">
          <MinusCircle className="w-3 h-3" /> No published journal record found.
        </div>
      )}

      <div className="font-mono text-sm text-[#53657A]">
        FILED: <strong className="text-[#293A50]">{record.date || "—"}</strong>
      </div>

      {showViewButton && onViewRecord && (
        <div className="pt-1">
          <button
            onClick={() => onViewRecord(record.id)}
            className="flex items-center gap-2 px-4 py-2 bg-[#C63D33] text-white font-mono font-bold text-sm uppercase tracking-wider hover:brightness-110 transition-all border-2 border-[#C63D33]"
          >
            VIEW RECORD <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function TmCard({ result, onViewRecord }: {
  result: TmSearchResult;
  onViewRecord: (id: string) => void;
}) {
  const { records, tmMatches, journal } = result;
  const safeMatches = (tmMatches ?? {}) as Record<string, any>;

  if (records.length === 0) {
    return (
      <div className="border-2 border-dashed border-[#9FB0C4] p-6 bg-[#F5F7FA] flex flex-col items-center gap-3 text-center animate-in fade-in duration-200">
        <AlertCircle className="w-8 h-8 text-[#6F8095]" />
        <div className="font-mono font-bold text-sm text-[#53657A] uppercase tracking-widest">
          No trademark record found.
        </div>
        <div className="font-mono text-sm text-[#6F8095]">
          The TM number was not found in the DATABASE.
        </div>
        <div className="mt-2 flex flex-wrap gap-2 justify-center">
          {(["TM5", "TM6", "TM11", "TM16", "TM56"] as const).map((s) => {
            const hasForm = safeMatches[s];
            const formDate = getFormDate(safeMatches, s);
            const formattedDate = formDate ? formatDateLong(formDate) : null;
            const relativeAge = formDate ? getRelativeAge(formDate) : null;
            return (
              <div key={s} className="flex flex-col gap-0.5">
                <span
                  className={`flex items-center gap-1 px-2 py-1 font-mono text-sm font-bold border-2 ${
                    hasForm
                      ? "border-[#0F766E] text-[#0F766E] bg-[#0F766E]/10"
                      : "border-[#C7D2DF] text-[#6F8095] bg-white"
                  }`}
                >
                  {hasForm ? <CheckCircle2 className="w-3 h-3" /> : <MinusCircle className="w-3 h-3" />}
                  {s}
                </span>
                {hasForm && formattedDate && (
                  <div className="font-mono text-sm text-[#53657A]">
                    {formattedDate} · {relativeAge}
                  </div>
                )}
                {hasForm && !formattedDate && (
                  <div className="font-mono text-sm text-[#53657A]">
                    Date not available
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
      {records.map((rec) => (
        <div
          key={rec.id}
          onClick={() => onViewRecord(rec.id)}
          className="border border-[#C7D2DF] bg-white shadow-none hover:shadow-[0_2px_10px_rgba(41,58,80,0.07)] transition-shadow cursor-pointer"
        >
          <SearchRecordIdentity record={rec} />
          <ResultCardBody
            record={rec}
            ttMatches={tmMatches}
            journal={journal}
            showViewButton
            onViewRecord={onViewRecord}
          />
        </div>
      ))}
    </div>
  );
}

// ── SearchPage ────────────────────────────────────────────────────────────────

export function SearchPage() {
  const [, navigate] = useLocation();

  // TM number search
  const [tmQuery, setTmQuery] = useState("");
  const debouncedTmQuery = useDebounce(tmQuery.trim(), 500);
  const isTmSearch = debouncedTmQuery.length > 0;

  // General text search
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  // General filters
  const [typeFilter, setTypeFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [caseTypeFilter, setCaseTypeFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const hasFilters = Boolean(typeFilter || stageFilter || cityFilter || caseTypeFilter || agentFilter);
  const hasGenSearch = debouncedQuery.trim().length > 0 || hasFilters;

  // TM Number search query
  const { data: tmResult, isLoading: tmLoading, error: tmError } = useQuery<TmSearchResult>({
    queryKey: ["search-tm", debouncedTmQuery],
    queryFn: () => searchTm(debouncedTmQuery),
    enabled: isTmSearch,
    staleTime: 30_000,
  });

  // Agents list query
  const { data: agents = [] } = useQuery<string[]>({
    queryKey: ["agents"],
    queryFn: listAgents,
    staleTime: 5 * 60_000,
  });

  // General search query with pagination
  const {
    data: generalPage,
    isLoading: genLoading,
    isFetching: genFetching,
    error: genError,
    refetch: retryGeneralSearch,
  } = useQuery<TrademarkPage>({
    queryKey: ["trademarks-search", page, debouncedQuery, typeFilter, stageFilter, cityFilter, caseTypeFilter, agentFilter],
    queryFn: () =>
      listTrademarkPage({
        page,
        pageSize: 50,
        search: debouncedQuery.trim() || undefined,
        type: typeFilter || undefined,
        stage: stageFilter || undefined,
        city: cityFilter || undefined,
        caseType: caseTypeFilter || undefined,
        agent: agentFilter || undefined,
      }),
    enabled: hasGenSearch,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const generalResults = generalPage?.records ?? [];
  const totalResults = generalPage?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalResults / 50));

  const goToRecord = (id: string) => navigate(`/record/${id}`);
  const clearAll = () => {
    setQuery(""); setTypeFilter(""); setStageFilter(""); setCityFilter(""); setCaseTypeFilter(""); setAgentFilter(""); setPage(1);
  };
  const clearTm = () => setTmQuery("");
  
  // Reset page when search query changes
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

  const CASE_TYPES = ["Trademark", "Copyright", "Design", "Patent", "Renewal", "Opposition", "Other"];

  return (
    <AppShell>
      <div className="flex flex-col h-full bg-white">
        {/* Header */}
        <div className="shrink-0 px-6 py-4 bg-[#EAF0F5] border-b border-[#C7D2DF]">
          <h1 className="font-sans font-bold text-2xl uppercase tracking-widest text-[#293A50] mb-4">SEARCH TM</h1>

          {/* TM Number Search */}
          <div className="mb-3">
            <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A] mb-1.5">
              TM / CPR NUMBER LOOKUP
            </div>
            <div className="relative max-w-sm">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-[#53657A]">TM</span>
              <input
                type="text"
                placeholder="e.g. 633710"
                value={tmQuery}
                onChange={(e) => setTmQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 bg-white border border-[#C7D2DF] font-mono text-sm font-bold focus:outline-2 focus:outline-[#C63D33] focus:outline-offset-0 placeholder:text-[#6F8095] placeholder:font-normal"
              />
              {tmQuery && (
                <button
                  onClick={clearTm}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#53657A] hover:text-[#293A50]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-[#C7D2DF] pt-3 mt-3">
            <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A] mb-1.5">
              GENERAL SEARCH
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1 max-w-3xl">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#53657A]" />
                <input
                  type="text"
                  placeholder="Name, Client Code, Case No, Application Name, Class..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-10 bg-white border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33] focus:outline-offset-0 placeholder:text-[#53657A]"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#53657A] hover:text-[#293A50]">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowFilters((v) => !v)}
                  className={`flex items-center justify-center gap-2 px-4 h-11 border border-[#C7D2DF] font-mono font-bold text-sm uppercase tracking-wider transition-colors ${
                    showFilters || hasFilters ? "bg-[#293A50] text-[#F5F7FA]" : "bg-white"
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  FILTER{hasFilters ? " ●" : ""}
                </button>
                {(query || hasFilters) && (
                  <button
                    onClick={clearAll}
                    className="px-4 h-11 border-2 border-[#C63D33] text-[#C63D33] font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#C63D33] hover:text-white transition-colors"
                  >
                    CLEAR
                  </button>
                )}
              </div>
            </div>

            {showFilters && (
              <div className="flex flex-wrap gap-4 mt-3 pt-3 border-t border-[#C7D2DF]/70">
                {[
                  { label: "TYPE", value: typeFilter, set: setTypeFilter, options: VALID_TYPES },
                  { label: "STATUS", value: stageFilter, set: setStageFilter, options: STAGES },
                  { label: "AGENT", value: agentFilter, set: setAgentFilter, options: agents },
                  { label: "CITY", value: cityFilter, set: setCityFilter, options: CITIES },
                  { label: "CASE TYPE", value: caseTypeFilter, set: setCaseTypeFilter, options: CASE_TYPES },
                ].map(({ label, value, set, options }) => (
                  <div key={label} className="flex flex-col gap-1.5">
                    <label className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A]">{label}</label>
                    <select
                      value={value}
                      onChange={(e) => { set(e.target.value); setPage(1); }}
                      className="h-9 px-3 bg-white border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33] min-w-[140px]"
                    >
                      <option value="">ALL</option>
                      {options.map((o) => <option key={o} value={o}>{o.toUpperCase()}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-auto">
          {/* TM Number results */}
          {isTmSearch && (
            <div className="p-6 border-b border-[#C7D2DF] bg-[#F5F7FA]">
              <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#53657A] mb-3">
                TM LOOKUP — {debouncedTmQuery}
              </div>
              {tmLoading ? (
                <div className="font-mono text-sm text-[#53657A] animate-pulse">
                  Searching TM {debouncedTmQuery}…
                </div>
              ) : tmError ? (
                <div className="flex items-center gap-2 font-mono text-sm text-[#C63D33]">
                  <AlertCircle className="w-4 h-4" />
                  Unable to search. Check your connection.
                </div>
              ) : tmResult ? (
                <TmCard result={tmResult} onViewRecord={goToRecord} />
              ) : null}
            </div>
          )}

          {/* General search results */}
          {hasGenSearch ? (
            <div className="bg-white p-4">
              {genLoading || genFetching ? (
                <div className="px-6 py-12 text-center font-bold font-mono text-[#53657A] animate-pulse">
                  SEARCHING…
                </div>
              ) : genError ? (
                <GeneralSearchError error={genError} onRetry={() => void retryGeneralSearch()} />
              ) : generalResults.length === 0 ? (
                <div className="px-6 py-12 text-center space-y-2">
                  <div className="font-mono font-bold text-[#53657A] uppercase tracking-widest">No results found.</div>
                  <div className="font-mono text-sm text-[#6F8095]">
                    Try adjusting your search terms or filters.
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {generalResults.map((tm) => (
                    <div
                      key={tm.id}
                      onClick={() => goToRecord(tm.id)}
                      className="border border-[#C7D2DF] bg-white shadow-none hover:shadow-[0_2px_10px_rgba(41,58,80,0.07)] transition-shadow cursor-pointer"
                    >
                      <SearchRecordIdentity record={tm} />
                      <ResultCardBody
                        record={tm}
                        ttMatches={tm.tmMatches}
                        journal={tm.journal ? { "Journal No": tm.journalNumber, "Journal Date": tm.journalDate } : null}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : !isTmSearch ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-[#F5F7FA]">
              <SearchIcon className="w-16 h-16 text-[#C7D2DF] mb-4" />
              <div className="font-sans font-bold text-2xl text-[#293A50] uppercase tracking-widest">SEARCH TRADEMARK RECORDS</div>
              <div className="font-mono text-sm text-[#53657A] mt-2 max-w-md">
                Enter a TM number above for a quick lookup card, or use the general search for full-text results.
              </div>
            </div>
          ) : null}
        </div>

        {hasGenSearch && (
          <div className="shrink-0 px-6 py-3 bg-[#EAF0F5] border-t border-[#C7D2DF]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm text-[#53657A] font-bold uppercase tracking-widest">
                PAGE {page} OF {totalPages} · {totalResults} RESULT{totalResults !== 1 ? "S" : ""}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(1)}
                  disabled={page === 1 || genFetching}
                  className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase disabled:opacity-40"
                >
                  FIRST
                </button>
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || genFetching}
                  className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> PREV
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages || genFetching}
                  className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase disabled:opacity-40"
                >
                  NEXT <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPage(totalPages)}
                  disabled={page >= totalPages || genFetching}
                  className="flex items-center gap-1 px-3 py-1.5 border border-[#C7D2DF] bg-white font-mono text-sm font-bold uppercase disabled:opacity-40"
                >
                  LAST
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
