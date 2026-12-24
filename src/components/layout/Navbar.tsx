import { Link, useLocation } from "wouter";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  LayoutDashboard,
  Search,
  Database,
  ScrollText,
  RefreshCw,
  BriefcaseBusiness,
  Menu,
  X,
  Users2,
  LogOut,
  BookOpen,
  CreditCard,
  Palette,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getStaffRole } from "@/lib/api";
import { BrandingSettingsModal } from "@/components/BrandingSettingsModal";

const NAV_ITEMS = [
  { href: "/",            label: "Dashboard",   icon: LayoutDashboard },
  { href: "/search",      label: "Search",      icon: Search },
  { href: "/database",    label: "Database",    icon: Database },
  { href: "/assigned",    label: "Assigned",    icon: Users2 },
  { href: "/agents",      label: "Agents",      icon: BriefcaseBusiness },
  { href: "/publication", label: "Publication", icon: BookOpen },
  { href: "/payments",    label: "Payments",    icon: CreditCard },
  { href: "/logs",        label: "Logs",        icon: ScrollText },
];

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [brandingModalOpen, setBrandingModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: staffRole } = useQuery({
    queryKey: ["staff-role"],
    queryFn: getStaffRole,
    staleTime: 5 * 60_000,
  });
  const isAdmin = staffRole === "admin";

  const handleRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setTimeout(() => setRefreshing(false), 600);
  };

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  return (
    <>
      <header className="bx-nav min-h-[58px] bg-[#0C0C0C] border-b-[3px] border-[#C94A00] shadow-[0_4px_0_#0C0C0C] text-[#FAF6EE] flex items-center px-4 sm:px-6 gap-4 sm:gap-6 shrink-0 print:hidden justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0 text-[#FAF6EE] no-underline hover:opacity-95 transition-opacity whitespace-nowrap">
          <div className="w-9 h-9 bg-[#7A1F1F] border-2 border-[#C9A227] rounded-[4px] flex items-center justify-center bx-display text-2xl leading-none text-[#C9A227] shrink-0">
            R
          </div>
          <div className="flex flex-col leading-none">
            <span className="bx-display text-2xl sm:text-[1.7rem] tracking-wider text-[#FAF6EE] whitespace-nowrap">
              BRANDEX LAW ASSOCIATES
            </span>
            <span className="font-mono text-[10px] text-[#C9A227] uppercase tracking-widest mt-0.5">
              Trademark &amp; IP Registry
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex flex-1 items-center justify-center gap-1">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 rounded-[4px] font-mono text-[11px] font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 no-underline border-2 ${
                  active
                    ? "bg-[#C94A00] text-white border-[#C94A00] shadow-[2px_2px_0_#0C0C0C]"
                    : "text-[#FAF6EE]/80 border-transparent hover:text-white hover:border-[#C94A00]"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-2 ml-auto shrink-0">
          {isAdmin && (
            <button
              onClick={() => setBrandingModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#D4A800] text-[#0C0C0C] border-2 border-[#FAF6EE] rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider cursor-pointer shadow-[2px_2px_0_#0C0C0C] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
              Branding
            </button>
          )}

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#C94A00] hover:bg-[#A83D00] text-white border-2 border-[#FAF6EE] rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider cursor-pointer shadow-[2px_2px_0_#0C0C0C] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>

          <button
            onClick={() => supabase.auth.signOut()}
            title="Exit / Sign out"
            aria-label="Sign out"
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white border-2 border-[#FAF6EE] rounded-[4px] px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider cursor-pointer transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">Exit</span>
          </button>

          <button
            className="xl:hidden p-2 rounded-[4px] border-2 border-[#C94A00] text-[#FAF6EE] hover:bg-[#C94A00] transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <BrandingSettingsModal
        isOpen={brandingModalOpen}
        onClose={() => setBrandingModalOpen(false)}
      />

      {mobileOpen && (
        <div className="xl:hidden fixed inset-0 top-[61px] z-50 bg-[#0C0C0C] border-t-[3px] border-[#C94A00] flex flex-col p-4 print:hidden">
          <nav className="flex-1 space-y-2 overflow-y-auto">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[6px] font-mono text-xs font-medium uppercase tracking-wider transition-colors no-underline border-2 ${
                    active
                      ? "bg-[#C94A00] text-white border-[#FAF6EE]"
                      : "text-[#FAF6EE]/85 border-[#FAF6EE]/20 hover:border-[#C94A00] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t-2 border-[#C94A00]/50 flex flex-col gap-2">
            {isAdmin && (
              <button
                onClick={() => { setBrandingModalOpen(true); setMobileOpen(false); }}
                className="w-full bx-btn bg-[#D4A800] text-[#0C0C0C] py-2.5 text-xs"
              >
                <Palette className="w-4 h-4" />
                Branding Settings
              </button>
            )}
            <button
              onClick={() => { handleRefresh(); setMobileOpen(false); }}
              disabled={refreshing}
              className="w-full bx-btn bx-btn-primary py-2.5 text-xs"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Refreshing…" : "Refresh Data"}
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="w-full bx-btn bx-btn-danger py-2.5 text-xs"
            >
              <LogOut className="w-4 h-4" />
              Exit
            </button>
          </div>
        </div>
      )}
    </>
  );
}
