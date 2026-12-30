"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Home,
  Menu,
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
      { href: "/predict", label: "Churn Prediction", icon: Activity },
      { href: "/customers", label: "Customer Explorer", icon: Users },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/model", label: "Model Performance", icon: ShieldCheck },
      { href: "/explainability", label: "Explainable AI", icon: Sparkles },
    ],
  },
  {
    label: "Data & Project",
    items: [
      { href: "/dataset", label: "Dataset Explorer", icon: FileSpreadsheet },
      { href: "/about", label: "About Project", icon: BookOpen },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Analytics Dashboard",
  "/predict": "Churn Prediction",
  "/customers": "Customer Explorer",
  "/model": "Model Performance",
  "/explainability": "Explainable AI",
  "/dataset": "Dataset Explorer",
  "/about": "About Project",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[10.5px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-[#475467] hover:bg-[#f4f5f7] hover:text-[#101828]"
                  }`}
                >
                  <Icon
                    strokeWidth={active ? 2 : 1.75}
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      active
                        ? "text-emerald-600"
                        : "text-[#98a2b3] group-hover:text-[#475467]"
                    }`}
                  />
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500"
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
    <div className="flex min-h-screen bg-[#fafafa]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col border-r border-[#eaecf0] bg-white lg:flex">
        <div className="flex h-[62px] items-center border-b border-[#eaecf0] px-5">
          <Link href="/" className="focus-visible:rounded-md">
            <ChurnIQLogo />
          </Link>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {renderNavLinks()}
        </nav>

        <div className="border-t border-[#eaecf0] p-3.5">
          <div className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#101828]">
                <span
                  className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15"
                  aria-hidden="true"
                />
                Model Live
              </span>
              <span className="tabular-nums rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#475467] ring-1 ring-[#eaecf0]">
                AUC 84.2%
              </span>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[#667085]">
              Logistic Regression · 30 features trained on IBM Telco (7,043
              records).
            </p>
          </div>
          <Link
            href="/"
            className="mt-2.5 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-[#667085] transition-colors hover:bg-[#f4f5f7] hover:text-[#101828]"
          >
            <Home className="h-3.5 w-3.5 text-[#98a2b3]" />
            <span>Back to Home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#101828]/25 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex w-72 max-w-[84vw] flex-col bg-white shadow-xl">
            <div className="flex h-[62px] items-center justify-between border-b border-[#eaecf0] px-5">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ChurnIQLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[#667085] hover:bg-[#f4f5f7] hover:text-[#101828]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav
              aria-label="Mobile Primary Navigation"
              className="flex-1 overflow-y-auto px-3 py-5"
            >
              {renderNavLinks(() => setMobileOpen(false))}
            </nav>
            <div className="border-t border-[#eaecf0] p-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#475467] hover:bg-[#f4f5f7]"
              >
                <Home className="h-4 w-4 text-[#98a2b3]" />
                Back to landing page
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#eaecf0] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#475467] hover:bg-[#f4f5f7] hover:text-[#101828] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="lg:hidden">
              <ChurnIQLogo />
            </Link>
            <div className="hidden items-center gap-2 text-[13px] lg:flex">
              <span className="text-[#98a2b3]">ChurnIQ</span>
              <span className="text-[#d0d5dd]">/</span>
              <span className="font-medium text-[#101828]">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#eaecf0] bg-[#f9fafb] px-3 py-1 text-[11.5px] font-medium text-[#475467] sm:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              IBM Telco · 7,043 records
            </span>
            <Link
              href="/predict"
              className="btn-primary px-3.5 py-2 text-[12.5px]"
            >
              <Activity className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Predict Churn</span>
              <span className="sm:hidden">Predict</span>
            </Link>
          </div>
        </header>

        <main className="animate-fade-in mx-auto w-full max-w-[1360px] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-[#eaecf0] bg-white px-4 py-4 text-[12px] text-[#667085] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <span className="font-medium text-[#344054]">ChurnIQ</span> ·
              Understand Churn. Predict Risk. Retain Customers.
            </p>
            <a
              href="https://github.com/sumayaraman/ChurnIQ"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#475467] transition-colors hover:text-emerald-700"
            >
              <span>View source</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
