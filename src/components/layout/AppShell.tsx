import { Navbar } from "./Navbar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#F0E8D0] text-[#0C0C0C] font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col w-full overflow-hidden">
        {children}
      </main>
      <footer className="bx-footer min-h-[46px] h-11 bg-[#0C0C0C] text-[#FAF6EE] border-t-[3px] border-[#C94A00] px-4 sm:px-6 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-wider shrink-0 z-20 print:hidden overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-2 text-[#FAF6EE]/90">
          <span>ISLAMABAD &middot; KARACHI &middot; LAHORE &middot; RAWALPINDI &middot; MULTAN</span>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span className="text-[#C9A227]">BRANDEX LAW ASSOCIATES</span>
          <span className="text-[#FAF6EE]/30">&middot;</span>
          <a
            href="https://brandex.pk"
            target="_blank"
            rel="noreferrer"
            className="text-[#0D9970] border border-[#C94A00] rounded-[4px] px-2 py-0.5 hover:bg-[#C94A00] hover:text-white transition-colors no-underline"
          >
            BRANDEX.PK
          </a>
        </div>
        <div className="text-[#FAF6EE]/70">
          &copy; {new Date().getFullYear()} BRANDEX LAW ASSOCIATES
        </div>
      </footer>
    </div>
  );
}
