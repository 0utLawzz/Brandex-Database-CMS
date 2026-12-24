import { Navbar } from "./Navbar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#F5F7FA] text-[#293A50] font-sans antialiased">
      <Navbar />
      <main className="flex-1 flex flex-col w-full overflow-hidden">
        {children}
      </main>
      <footer className="status-footer min-h-[44px] h-11 bg-[#293A50] text-white border-t border-[#344C68] px-4 sm:px-6 flex items-center justify-between gap-4 font-mono text-[11px] font-medium tracking-wide shrink-0 z-20 print:hidden overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-2 text-white/85">
          <span>ISLAMABAD &middot; KARACHI &middot; LAHORE &middot; RAWALPINDI &middot; MULTAN</span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[#D9C5A7]">
          <span>BRANDEX LAW ASSOCIATES</span>
          <span className="text-white/30">&middot;</span>
          <a
            href="https://brandex.pk"
            target="_blank"
            rel="noreferrer"
            className="text-white hover:underline underline-offset-2"
          >
            BRANDEX.PK
          </a>
        </div>
        <div className="text-white/70">
          &copy; {new Date().getFullYear()} BRANDEX LAW ASSOCIATES
        </div>
      </footer>
    </div>
  );
}
