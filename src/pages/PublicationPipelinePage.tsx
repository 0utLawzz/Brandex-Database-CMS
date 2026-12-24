import { formatTmNumber } from "@/lib/utils";
import {
  listPublicationPipeline,
  markDemandNoteReceived,
  clearDemandNoteReceived,
  runJournalMatch,
  runFormMatch,
  getStaffRole,
  type PublicationRecord,
} from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  BookOpen,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Calendar,
  X,
  FileText,
  ExternalLink,
  Upload,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RegistryImportModal } from "@/components/RegistryImportModal";

// Pipeline status badge styles (computed)
const STATUS_BADGE: Record<string, string> = {
  pending: "bg-[#E7F2EF] text-[#0F766E] border-[#0F766E]",
  overdue: "bg-[#F5EFE6] text-[#C63D33] border-[#C63D33]",
  done: "bg-[#EAF0F5] text-[#53657A] border-[#293A50]",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "PENDING",
  overdue: "OVERDUE",
  done: "DEMAND NOTE RECEIVED",
};

export function PublicationPipelinePage() {
  const [selectedRecord, setSelectedRecord] = useState<PublicationRecord | null>(null);
  const [showMatchDialog, setShowMatchDialog] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  // Controlled date state for marking demand note received
  const [demandNoteDate, setDemandNoteDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: staffRole } = useQuery({
    queryKey: ["staff-role"],
    queryFn: getStaffRole,
    staleTime: 5 * 60_000,
  });
  const isViewer = staffRole !== "admin";

  const { data: records = [], isLoading } = useQuery({
    queryKey: ["publication-pipeline"],
    queryFn: listPublicationPipeline,
    staleTime: 30_000,
  });

  const markReceivedMutation = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      markDemandNoteReceived(id, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publication-pipeline"] });
      toast({ title: "Demand Note marked as received" });
      setSelectedRecord(null);
    },
    onError: (error) => {
      toast({ title: "Failed to update", description: error.message, variant: "destructive" });
    },
  });

  const clearReceivedMutation = useMutation({
    mutationFn: clearDemandNoteReceived,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publication-pipeline"] });
      toast({ title: "Demand Note flag cleared" });
      setSelectedRecord(null);
    },
    onError: (error) => {
      toast({ title: "Failed to update", description: error.message, variant: "destructive" });
    },
  });

  const handleRunJournalMatch = async () => {
    setMatchLoading(true);
    try {
      const result = await runJournalMatch();
      toast({
        title: "Journal match completed",
        description: `Matched ${result.matched} trademarks`,
      });
      queryClient.invalidateQueries({ queryKey: ["publication-pipeline"] });
    } catch (error) {
      toast({
        title: "Match failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setMatchLoading(false);
      setShowMatchDialog(false);
    }
  };

  const handleRunFormMatch = async () => {
    setMatchLoading(true);
    try {
      const result = await runFormMatch();
      toast({
        title: "Form match completed",
        description: `Total: ${result.total} (TM5: ${result.tm5}, TM6: ${result.tm6}, TM11: ${result.tm11}, TM16: ${result.tm16}, TM56: ${result.tm56})`,
      });
      queryClient.invalidateQueries({ queryKey: ["publication-pipeline"] });
    } catch (error) {
      toast({
        title: "Match failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setMatchLoading(false);
      setShowMatchDialog(false);
    }
  };

  const getDaysColor = (days: number): string => {
    if (days < 0) return "text-[#C63D33]";
    if (days <= 7) return "text-[#C63D33]";
    if (days <= 30) return "text-[#805D33]";
    return "text-[#0F766E]";
  };

  const pendingCount = records.filter((r) => r.status === "pending").length;
  const overdueCount = records.filter((r) => r.status === "overdue").length;
  const doneCount = records.filter((r) => r.status === "done").length;

  return (
    <AppShell>
      <div className="flex flex-col h-full bg-white">
        {/* Header */}
        <div className="shrink-0 px-6 py-4 bg-[#EAF0F5] border-b border-[#C7D2DF]">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-5 h-5 text-[#0F766E]" />
            <h1 className="font-sans font-bold text-2xl uppercase tracking-widest text-[#293A50] leading-none">
              PUBLICATION PIPELINE
            </h1>
            <span className="ml-auto font-mono text-sm text-[#53657A] font-bold uppercase tracking-widest">
              {isLoading ? "LOADING\u2026" : `${records.length} MATCHED`}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {!isViewer ? (
              <>
                <button
                  onClick={() => setShowMatchDialog(true)}
                  className="inline-flex items-center gap-2 border-2 border-[#0F766E] bg-[#E7F2EF] px-4 py-2 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors"
                >
                  <RefreshCw className="h-4 w-4" /> RUN MATCH ENGINE
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="inline-flex items-center gap-2 border-2 border-[#C63D33] bg-[#F5EFE6] px-4 py-2 font-mono text-sm font-bold uppercase text-[#C63D33] hover:bg-[#C63D33] hover:text-white transition-colors"
                >
                  <Upload className="h-4 w-4" /> JOURNAL IMPORT
                </button>
              </>
            ) : (
              <>
                <button
                  disabled
                  className="inline-flex items-center gap-2 border-2 border-[#0F766E]/40 bg-[#E7F2EF]/40 px-4 py-2 font-mono text-sm font-bold uppercase text-[#0F766E]/40 cursor-not-allowed"
                  title="Admin role required"
                >
                  <RefreshCw className="h-4 w-4" /> RUN MATCH ENGINE
                </button>
                <button
                  disabled
                  className="inline-flex items-center gap-2 border-2 border-[#C63D33]/40 bg-[#F5EFE6]/40 px-4 py-2 font-mono text-sm font-bold uppercase text-[#C63D33]/40 cursor-not-allowed"
                  title="Admin role required"
                >
                  <Upload className="h-4 w-4" /> JOURNAL IMPORT
                </button>
              </>
            )}

            <div className="flex items-center gap-4 ml-auto flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-[#0F766E] bg-[#E7F2EF]" />
                <span className="font-mono text-sm text-[#53657A]">PENDING ({pendingCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-[#C63D33] bg-[#F5EFE6]" />
                <span className="font-mono text-sm text-[#53657A]">OVERDUE ({overdueCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border border-[#C7D2DF] bg-[#EAF0F5]" />
                <span className="font-mono text-sm text-[#53657A]">DONE ({doneCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Records Grid - Compact Card Layout */}
        <div className="flex-1 overflow-auto bg-white p-4 print:hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full font-mono text-[#53657A] animate-pulse">
              LOADING PUBLICATION PIPELINE\u2026
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 py-16">
              <div className="font-mono font-bold text-[#53657A] uppercase tracking-widest">
                No journal-matched records found.
              </div>
              <div className="font-mono text-sm text-[#6F8095]">
                Run the Match Engine to populate publication data from the journal registry.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="border border-[#C7D2DF] bg-white shadow-none hover:shadow-[0_2px_10px_rgba(41,58,80,0.07)] transition-shadow cursor-pointer"
                  onClick={() => {
                    setSelectedRecord(record);
                    setDemandNoteDate(new Date().toISOString().slice(0, 10));
                  }}
                >
                  {/* Primary hierarchy - Journal No and Publication Date */}
                  <div className="px-4 py-3 border-b border-[#C7D2DF] bg-[#EAF0F5]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <div className="text-sm uppercase tracking-widest text-[#53657A] mb-0.5">JOURNAL NO</div>
                        <div className="font-sans font-bold text-lg text-[#0F766E] leading-none">
                          {record.journalNumber || "—"}
                        </div>
                      </div>
                      <div className="flex-1 text-right">
                        <div className="text-sm uppercase tracking-widest text-[#53657A] mb-0.5">PUB DATE</div>
                        <div className="font-sans font-bold text-lg text-[#C63D33] leading-none">
                          {record.publicationDate || "—"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Type, Client Code, Case No */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] flex items-center gap-3 font-mono text-sm">
                    <span className="font-bold text-[#C63D33]">{record.type}</span>
                    <span className="text-[#53657A]">·</span>
                    <span className="font-bold text-[#C63D33]">{record.clientCode}</span>
                    <span className="text-[#53657A]">·</span>
                    <span className="font-bold text-[#0F766E]">{record.caseNumber}</span>
                  </div>

                  {/* Application identity and accessible enlargement */}
                  {record.image && <a href={record.image} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} className="block px-4 pt-4" aria-label={`Enlarge image for ${record.appName}`}><img src={record.image} alt={record.appName} className="h-28 w-40 object-contain border border-[#D8E0EA] rounded" /></a>}
                  {/* Application Name */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF]">
                    <div className="font-bold text-xl text-[#293A50] break-words">{record.appName}</div>
                  </div>

                  {/* Secondary information - TM Number and Class */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] grid grid-cols-2 gap-2 font-mono text-sm">
                    <div>
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">TM NO</div>
                      <div className="font-bold text-[#293A50]">{formatTmNumber(record.tmCprNo)}</div>
                    </div>
                    <div>
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">CLASS</div>
                      <Link onClick={e=>e.stopPropagation()} className="font-semibold underline text-[#C63D33]" href={`/database?appClass=${encodeURIComponent(record.appClass)}`}>{record.appClass || "—"} · View class cases</Link>
                    </div>
                  </div>

                  {/* Compact information - Applicant and Agent */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] grid grid-cols-2 gap-2 font-mono text-sm">
                    <div>
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">APPLICANT</div>
                      <div className="text-[#293A50] truncate">{record.clientName || "—"}</div>
                    </div>
                    <div>
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">AGENT</div>
                      <div className="text-[#293A50] truncate">{record.agent || <span className="italic text-[#6F8095]">unassigned</span>}</div>
                    </div>
                  </div>

                  {/* Stage and Sub-stage */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] flex items-center gap-2">
                    <span className="inline-block px-2 py-0.5 text-sm font-bold uppercase border border-[#C7D2DF] bg-[#EAF0F5]">
                      {record.stage}
                    </span>
                    {record.subStage && (
                      <span className="text-sm font-bold text-[#C63D33] truncate">
                        {record.subStage}
                      </span>
                    )}
                  </div>

                  {/* Deadline and Days Remaining */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] flex items-center justify-between font-mono text-sm">
                    <div>
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">DEADLINE</div>
                      <div className="font-bold text-[#293A50]">{record.oppositionDeadline || "—"}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm uppercase tracking-widest text-[#53657A]">DAYS REM.</div>
                      <div className={`font-bold ${getDaysColor(record.daysRemaining)}`}>
                        {record.daysRemaining}d
                      </div>
                    </div>
                  </div>

                  {/* Demand Note Status */}
                  <div className="px-4 py-2 border-b border-[#C7D2DF] flex items-center gap-2 font-mono text-sm">
                    {record.demandNoteReceived ? (
                      <span className="inline-flex items-center gap-1 text-[#0F766E]">
                        <CheckCircle className="h-3 w-3" /> {record.demandNoteDate}
                      </span>
                    ) : (
                      <span className="text-[#6F8095]">Demand note not received</span>
                    )}
                  </div>

                  {/* Status and Actions */}
                  <div className="px-4 py-2 flex items-center justify-between">
                    <span
                      className={`inline-block px-2 py-0.5 text-sm font-bold uppercase border ${STATUS_BADGE[record.status]}`}
                    >
                      {STATUS_LABEL[record.status] ?? record.status}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecord(record);
                          setDemandNoteDate(new Date().toISOString().slice(0, 10));
                        }}
                        className="inline-flex items-center gap-1 border border-[#C7D2DF] bg-white px-2 py-1 font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white"
                      >
                        <Calendar className="h-3 w-3" /> DETAILS
                      </button>
                      <Link
                        href={`/record/${record.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 border border-[#C7D2DF] bg-white px-2 py-1 font-mono text-sm font-bold uppercase hover:bg-[#293A50] hover:text-white text-[#C63D33]"
                        title="Open full record"
                      >
                        <ExternalLink className="h-3 w-3" /> OPEN
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Print-friendly Table View */}
        <div className="flex-1 overflow-auto bg-white p-4 hidden print:block">
          {isLoading ? (
            <div className="font-mono text-[#53657A]">Loading publication pipeline...</div>
          ) : records.length === 0 ? (
            <div className="font-mono text-[#53657A]">No journal-matched records found.</div>
          ) : (
            <table className="w-full text-left font-mono text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#344C68]">
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">JOURNAL NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">PUB DATE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">TYPE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CLIENT CODE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CASE NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">APPLICATION</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">TM NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CLASS</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">STAGE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">DEADLINE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">DAYS REM.</th>
                  <th className="px-2 py-1 font-bold">DEMAND NOTE</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="border-b border-[#344C68]/30">
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.journalNumber || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.publicationDate || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.type}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.clientCode}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.caseNumber}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30 max-w-[120px] truncate">{record.appName}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{formatTmNumber(record.tmCprNo)}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.appClass || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.stage}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.oppositionDeadline || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.daysRemaining}d</td>
                    <td className="px-2 py-1">{record.demandNoteReceived ? `✓ ${record.demandNoteDate}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Print-friendly Table View */}
        <div className="flex-1 overflow-auto bg-white p-4 hidden print:block">
          {isLoading ? (
            <div className="font-mono text-[#53657A]">Loading publication pipeline...</div>
          ) : records.length === 0 ? (
            <div className="font-mono text-[#53657A]">No journal-matched records found.</div>
          ) : (
            <table className="w-full text-left font-mono text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#344C68]">
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">JOURNAL NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">PUB DATE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">TYPE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CLIENT CODE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CASE NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">APPLICATION</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">TM NO</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">CLASS</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">STAGE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">DEADLINE</th>
                  <th className="px-2 py-1 border-r border-[#344C68] font-bold">DAYS REM.</th>
                  <th className="px-2 py-1 font-bold">DEMAND NOTE</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="border-b border-[#344C68]/30">
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.journalNumber || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.publicationDate || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.type}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.clientCode}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.caseNumber}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30 max-w-[120px] truncate">{record.appName}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{formatTmNumber(record.tmCprNo)}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.appClass || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.stage}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.oppositionDeadline || "—"}</td>
                    <td className="px-2 py-1 border-r border-[#344C68]/30">{record.daysRemaining}d</td>
                    <td className="px-2 py-1">{record.demandNoteReceived ? `✓ ${record.demandNoteDate}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#293A50]/55 p-4"
          onClick={() => setSelectedRecord(null)}
        >
          <section
            className="w-full max-w-2xl rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)] max-h-[90vh] overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3 mb-4">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">
                  PUBLICATION DETAILS
                </div>
                <h2 className="mt-1 font-sans font-bold text-2xl uppercase leading-none text-[#293A50]">
                  {selectedRecord.appName}
                </h2>
                <div className="mt-1.5 font-mono text-sm font-bold uppercase text-[#53657A]">
                  CASE: {selectedRecord.caseNumber} \u00B7 CLIENT: {selectedRecord.clientCode} \u00B7 TYPE: {selectedRecord.type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Case info grid */}
            <div className="grid grid-cols-2 gap-2.5 border border-[#C7D2DF] bg-white p-3 font-mono text-sm uppercase mb-3">
              <div>
                <span className="block text-sm font-bold text-[#53657A]">TM / CPR NO</span>
                <strong>{selectedRecord.tmCprNo || "\u2014"}</strong>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#53657A]">CLASS</span>
                <strong>{selectedRecord.appClass || "\u2014"}</strong>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#53657A]">CLIENT</span>
                <strong>{selectedRecord.clientName || "\u2014"}</strong>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#53657A]">AGENT</span>
                <strong>{selectedRecord.agent || <span className="italic text-[#6F8095] normal-case">Unassigned</span>}</strong>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#53657A]">STAGE</span>
                <strong>{selectedRecord.stage || "\u2014"}</strong>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#53657A]">SUB-STAGE</span>
                <strong>{selectedRecord.subStage || "\u2014"}</strong>
              </div>
            </div>

            {/* Journal / Publication info */}
            <div className="border-2 border-[#0F766E] bg-[#E7F2EF]/30 p-3 font-mono text-sm uppercase mb-3">
              <div className="text-sm font-bold text-[#0F766E] mb-2 flex items-center gap-1.5">
                <FileText className="h-3 w-3" /> JOURNAL / PUBLICATION INFO
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="block text-sm font-bold text-[#53657A]">JOURNAL NO</span>
                  <strong>{selectedRecord.journalNumber || "\u2014"}</strong>
                </div>
                <div>
                  <span className="block text-sm font-bold text-[#53657A]">PUBLICATION DATE</span>
                  <strong>{selectedRecord.publicationDate || "\u2014"}</strong>
                </div>
                <div>
                  <span className="block text-sm font-bold text-[#53657A]">OPPOSITION DEADLINE</span>
                  <strong>{selectedRecord.oppositionDeadline || "\u2014"}</strong>
                </div>
                <div>
                  <span className="block text-sm font-bold text-[#53657A]">DAYS REMAINING</span>
                  <strong className={getDaysColor(selectedRecord.daysRemaining)}>
                    {selectedRecord.daysRemaining} days
                  </strong>
                </div>
              </div>
            </div>

            {/* Demand Note section */}
            <div className="border border-[#C7D2DF] bg-white p-3 mb-3">
              <h3 className="font-mono text-sm font-bold uppercase text-[#293A50] mb-3">
                Demand Note Status
              </h3>
              {selectedRecord.demandNoteReceived ? (
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[#0F766E]">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-mono text-sm font-bold">
                      RECEIVED ON {selectedRecord.demandNoteDate}
                    </span>
                  </div>
                  <button
                    onClick={() => clearReceivedMutation.mutate(selectedRecord.id)}
                    disabled={clearReceivedMutation.isPending}
                    className="border-2 border-[#C63D33] bg-white px-3 py-1.5 font-mono text-sm font-bold uppercase text-[#C63D33] hover:bg-[#C63D33] hover:text-white transition-colors disabled:opacity-50"
                  >
                    CLEAR
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#53657A]">
                    <Clock className="h-4 w-4" />
                    <span className="font-mono text-sm">Not yet received</span>
                  </div>
                  {!isViewer ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="font-mono text-sm font-bold uppercase text-[#53657A]">
                        Received Date:
                      </label>
                      <input
                        type="date"
                        value={demandNoteDate}
                        onChange={(e) => setDemandNoteDate(e.target.value)}
                        className="h-8 px-2 border border-[#C7D2DF] font-mono text-sm focus:outline-2 focus:outline-[#C63D33]"
                      />
                      <button
                        onClick={() =>
                          markReceivedMutation.mutate({
                            id: selectedRecord.id,
                            date: demandNoteDate,
                          })
                        }
                        disabled={markReceivedMutation.isPending || !demandNoteDate}
                        className="border-2 border-[#0F766E] bg-[#E7F2EF] px-3 py-1.5 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors disabled:opacity-50"
                      >
                        MARK RECEIVED
                      </button>
                    </div>
                  ) : (
                    <div className="font-mono text-sm text-[#6F8095] uppercase italic">
                      Read-only mode — Admin required to update
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Opposition overdue alert */}
            {selectedRecord.status === "overdue" && (
              <div className="border-l-4 border-[#C63D33] bg-[#F5EFE6] p-3">
                <div className="flex items-center gap-2 text-[#C63D33]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="font-mono text-sm font-bold uppercase">
                    Opposition deadline has passed. Action required.
                  </span>
                </div>
              </div>
            )}

            {/* Direct Link to Full Record */}
            <div className="mt-4 pt-3 border-t border-[#C7D2DF] flex justify-end">
              <Link
                href={`/record/${selectedRecord.id}`}
                className="inline-flex items-center gap-1.5 border border-[#C7D2DF] bg-[#C63D33] text-white px-4 py-2 font-mono text-sm font-bold uppercase hover:bg-[#A82F28] transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" /> OPEN FULL RECORD
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Match Engine Dialog */}
      {showMatchDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#293A50]/55 p-4"
          onClick={() => setShowMatchDialog(false)}
        >
          <section
            className="w-full max-w-md rounded-xl border border-[#C7D2DF] bg-white p-5 shadow-[0_8px_28px_rgba(41,58,80,0.14)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start gap-3 border-b border-[#C7D2DF] pb-3 mb-4">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-sm font-bold uppercase tracking-widest text-[#C63D33]">
                  MATCH ENGINE
                </div>
                <h2 className="mt-1 font-sans font-bold text-2xl uppercase leading-none text-[#293A50]">
                  Run Data Matching
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowMatchDialog(false)}
                className="border border-[#C7D2DF] bg-white p-1 hover:bg-[#293A50] hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleRunJournalMatch}
                disabled={matchLoading}
                className="border-2 border-[#0F766E] bg-[#E7F2EF] px-4 py-3 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors disabled:opacity-50"
              >
                {matchLoading ? "RUNNING\u2026" : "RUN JOURNAL MATCH"}
              </button>
              <p className="font-mono text-sm text-[#53657A]">
                Matches journal_registry rows to trademarks by TM number. Updates journal data,
                publication date, and opposition deadline.
              </p>

              <button
                onClick={handleRunFormMatch}
                disabled={matchLoading}
                className="border-2 border-[#0F766E] bg-[#E7F2EF] px-4 py-3 font-mono text-sm font-bold uppercase text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors disabled:opacity-50"
              >
                {matchLoading ? "RUNNING\u2026" : "RUN FORM MATCH"}
              </button>
              <p className="font-mono text-sm text-[#53657A]">
                Matches form_registry rows to trademarks by TM number. Sets TM5 / TM6 / TM11 /
                TM16 / TM56 boolean flags.
              </p>
            </div>
          </section>
        </div>
      )}

      {/* Journal Import Modal */}
      {showImportModal && (
        <RegistryImportModal
          onClose={() => setShowImportModal(false)}
          onCommitted={() => {
            queryClient.invalidateQueries({ queryKey: ["publication-pipeline"] });
          }}
          defaultKind="journal"
          showOnly="journal"
        />
      )}
    </AppShell>
  );
}
