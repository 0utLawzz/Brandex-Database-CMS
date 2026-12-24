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
      <header className="header-strip sticky top-0 z-40 bg-[#293A50] min-h-[60px] border-b-[3px] border-[#C63D33] text-white flex items-center px-4 sm:px-6 gap-4 sm:gap-6 shrink-0 print:hidden justify-between shadow-[0_2px_10px_rgba(41,58,80,0.18)]">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 text-white no-underline hover:opacity-95 transition-opacity whitespace-nowrap">
          <div className="w-8 h-8 bg-[#C63D33] border border-white/30 rounded-lg flex items-center justify-center font-sans font-extrabold text-base leading-none text-white shrink-0">
            B
          </div>
          <span className="font-sans font-bold text-base sm:text-lg tracking-tight leading-none text-white whitespace-nowrap">
            Brandex Law Associates
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="header-nav hidden xl:flex flex-1 items-center justify-center gap-1">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 rounded-lg font-sans text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 no-underline ${
                  active
                    ? "bg-[#C63D33] text-white"
                    : "text-white/75 hover:text-white hover:bg-[#344C68]"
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
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#805D33] hover:bg-[#6E4F2A] border border-white/20 text-white font-sans font-semibold text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
              Branding
            </button>
          )}

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#C63D33] hover:bg-[#A82F28] border border-white/20 text-white font-sans font-semibold text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>

          <button
            onClick={() => supabase.auth.signOut()}
            title="Sign out"
            aria-label="Sign out"
            className="hidden sm:inline-flex items-center justify-center rounded-lg border border-white/25 p-1.5 text-white/80 hover:text-white hover:bg-[#344C68] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>

          <button
            className="xl:hidden p-2 rounded-lg text-white hover:bg-[#344C68] transition-colors"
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
        <div className="xl:hidden fixed inset-0 top-[60px] z-50 bg-[#293A50] border-t border-[#344C68] flex flex-col p-4 print:hidden">
          <nav className="flex-1 space-y-1.5 overflow-y-auto">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-sans font-semibold text-sm transition-colors no-underline ${
                    active
                      ? "bg-[#C63D33] text-white"
                      : "text-white/80 hover:text-white hover:bg-[#344C68]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-white/15 flex flex-col gap-2">
            {isAdmin && (
              <button
                onClick={() => { setBrandingModalOpen(true); setMobileOpen(false); }}
                className="w-full bg-[#805D33] hover:bg-[#6E4F2A] text-white font-sans font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Palette className="w-4 h-4" />
                Branding Settings
              </button>
            )}
            <button
              onClick={() => { handleRefresh(); setMobileOpen(false); }}
              disabled={refreshing}
              className="w-full bg-[#C63D33] hover:bg-[#A82F28] text-white font-sans font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Refreshing…" : "Refresh Data"}
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="w-full border border-white/25 text-white hover:bg-[#344C68] font-sans font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </>
  );
}
