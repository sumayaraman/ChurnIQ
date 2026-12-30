"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  FileSpreadsheet,
  Home,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { ChurnIQLogo } from "./ChurnIQLogo";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/predict", label: "Prediction", icon: Activity },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/model", label: "Model Performance", icon: ShieldCheck },
      { href: "/explainability", label: "Explainability", icon: Sparkles },
    ],
  },
  {
    label: "Data & Info",
    items: [
      { href: "/dataset", label: "Dataset", icon: FileSpreadsheet },
      { href: "/about", label: "About", icon: BookOpen },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/customers": "Customers",
  "/predict": "Prediction",
  "/model": "Model Performance",
  "/explainability": "Explainability",
  "/dataset": "Dataset",
  "/about": "About",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showStatus, setShowStatus] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (q) {
      router.push(`/customers?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/customers");
    }
    setMobileOpen(false);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[10.5px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={`group flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                    active
                      ? "glass-nav-active"
                      : "border border-transparent text-[#9bb4b8] hover:border-white/[0.1] hover:bg-white/[0.06] hover:text-[#f3fafa]"
                  }`}
                >
                  <Icon
                    strokeWidth={active ? 2 : 1.65}
                    className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                      active
                        ? "text-[#a0f0ec]"
                        : "text-[#78989e] group-hover:text-[#d1f9f7]"
                    }`}
                  />
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-[#62dde0] shadow-[0_0_8px_rgba(98,221,224,0.85)]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const currentTitle = ROUTE_TITLES[pathname] ?? "ChurnIQ";

  return (
    <div className="relative z-10 min-h-screen p-0 sm:p-3 lg:p-4">
      <div className="glass-shell mx-auto flex min-h-[calc(100vh-0px)] max-w-[1520px] gap-4 overflow-x-clip rounded-none p-3 sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] lg:min-h-[calc(100vh-2rem)] lg:p-4">
        {/* Floating Desktop Glass Sidebar */}
        <aside className="glass-chrome sticky top-4 hidden h-[calc(100vh-4rem)] w-[252px] shrink-0 flex-col rounded-[22px] lg:flex">
          <div className="flex h-[68px] items-center border-b border-white/[0.1] px-5">
            <Link href="/" className="focus-visible:rounded-lg">
              <ChurnIQLogo />
            </Link>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="flex-1 overflow-y-auto px-3 py-5"
          >
            {renderNavLinks()}
          </nav>

          <div className="border-t border-white/[0.1] p-3.5">
            <div className="glass-inset p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-[#f3fafa]">
                  <span
                    className="h-2 w-2 rounded-full bg-[#62dde0] shadow-[0_0_10px_rgba(98,221,224,0.9)]"
                    aria-hidden="true"
                  />
                  Model Active
                </span>
                <span className="tabular-nums rounded-full border border-[#a0f0ec]/25 bg-[#62dde0]/12 px-2 py-0.5 text-[10px] font-medium text-[#a0f0ec]">
                  AUC 84.2%
                </span>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-[#89a7ac]">
                Logistic Regression · 30 features · IBM Telco (7,043 records).
              </p>
            </div>
            <Link
              href="/"
              className="mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#9bb4b8] transition-colors hover:bg-white/[0.06] hover:text-[#f3fafa]"
            >
              <Home className="h-3.5 w-3.5 text-[#78989e]" />
              <span>Landing Overview</span>
            </Link>
          </div>
        </aside>

        {/* Mobile Glass Slide-over Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div
              className="fixed inset-0 bg-[#040d10]/65 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="glass-chrome relative m-3 flex w-72 max-w-[84vw] flex-col rounded-[24px]">
              <div className="flex h-[64px] items-center justify-between border-b border-white/[0.1] px-5">
                <Link href="/" onClick={() => setMobileOpen(false)}>
                  <ChurnIQLogo />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-xl border border-white/[0.12] bg-white/[0.06] p-1.5 text-[#b4cdd1] hover:bg-white/[0.12] hover:text-[#f3fafa]"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
              <nav
                aria-label="Mobile Primary Navigation"
                className="flex-1 overflow-y-auto px-3 py-5"
              >
                {renderNavLinks(() => setMobileOpen(false))}
              </nav>
              <div className="border-t border-white/[0.1] p-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-[#a4bfc3] hover:bg-white/[0.07]"
                >
                  <Home className="h-4 w-4 text-[#78989e]" />
                  Back to Landing Page
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Right Content Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {/* Floating Glass Top Bar */}
          <header className="glass-chrome glass-topbar sticky top-3 z-30 flex h-[64px] items-center justify-between gap-3 rounded-[20px] px-4 sm:px-5 lg:top-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-white/[0.14] bg-white/[0.06] p-2 text-[#c8dce0] hover:bg-white/[0.12] lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <Link href="/" className="lg:hidden">
                <ChurnIQLogo />
              </Link>
              <div className="hidden items-center gap-2 text-[13px] lg:flex">
                <span className="text-[#78989e]">ChurnIQ</span>
                <span className="text-white/25">/</span>
                <span className="font-medium text-[#f3fafa]">
                  {currentTitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Glass Search Field */}
              <form
                onSubmit={handleSearch}
                className="relative hidden md:block"
              >
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#78989e]" />
                <input
                  type="search"
                  aria-label="Search customer ID"
                  placeholder="Search customer ID…"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="form-control h-9 w-52 rounded-full pr-4 pl-9 text-[12.5px] xl:w-64"
                />
              </form>

              {/* Model Status Pill */}
              <Link
                href="/model"
                className="hidden items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-1.5 text-[11.5px] font-medium text-[#b8d0d4] transition-colors hover:border-[#a0f0ec]/35 hover:text-[#f3fafa] xl:inline-flex"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#62dde0] shadow-[0_0_8px_rgba(98,221,224,0.85)]"
                  aria-hidden="true"
                />
                Logistic Regression
              </Link>

              {/* Subtle Status Bell Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowStatus((v) => !v)}
                  aria-label="Model verification status"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-white/[0.06] text-[#c8dce0] transition-colors hover:border-[#a0f0ec]/35 hover:bg-white/[0.12] hover:text-[#f3fafa]"
                >
                  <Bell className="h-4 w-4" strokeWidth={1.7} />
                </button>
                {showStatus && (
                  <div className="glass-chrome absolute right-0 mt-2.5 w-72 rounded-2xl p-4 text-[12px] shadow-2xl">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#f3fafa]">
                        System Status
                      </span>
                      <span className="rounded-full border border-[#a0f0ec]/30 bg-[#62dde0]/15 px-2 py-0.5 text-[10px] font-medium text-[#a0f0ec]">
                        Verified
                      </span>
                    </div>
                    <p className="mt-2 leading-relaxed text-[#9bb4b8]">
                      Real exported scikit-learn weights active (30 features,
                      IBM Telco 7,043 rows, parity error &lt; 10⁻¹⁵).
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowStatus(false)}
                      className="mt-3 text-[11.5px] font-medium text-[#62dde0] hover:text-[#a0f0ec]"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>

              {/* Minimal Profile Avatar */}
              <Link
                href="/about"
                title="ChurnIQ · About Project"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#a0f0ec]/35 bg-gradient-to-br from-[#a0f0ec]/25 via-[#62dde0]/15 to-transparent text-[11.5px] font-semibold text-[#f3fafa] shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] transition-transform hover:scale-105"
              >
                SR
              </Link>
            </div>
          </header>

          {/* Main Workspace Canvas */}
          <main className="animate-fade-in min-w-0 flex-1 px-1 py-2 sm:px-2 lg:px-3">
            {children}
          </main>

          {/* Subtle Glass Footer */}
          <footer className="glass-inset mt-auto flex flex-col items-start justify-between gap-2 px-5 py-3.5 text-[12px] text-[#89a7ac] sm:flex-row sm:items-center">
            <p>
              <span className="font-medium text-[#d8ecee]">ChurnIQ</span> ·
              Understand Churn. Predict Risk. Retain Customers.
            </p>
            <a
              href="https://github.com/sumayaraman/ChurnIQ"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#a0f0ec] transition-colors hover:text-[#f3fafa]"
            >
              <span>GitHub Repository</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
