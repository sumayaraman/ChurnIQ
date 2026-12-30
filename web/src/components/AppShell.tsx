"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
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

const NAV_ITEMS = [
  { href: "/dashboard", label: "Analytics Dashboard", icon: BarChart3 },
  { href: "/predict", label: "Churn Prediction", icon: Activity },
  { href: "/customers", label: "Customer Explorer", icon: Users },
  { href: "/model", label: "Model Performance", icon: ShieldCheck },
  { href: "/explainability", label: "Explainable AI", icon: Sparkles },
  { href: "/dataset", label: "Dataset Explorer", icon: FileSpreadsheet },
  { href: "/about", label: "About Project", icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f6f8fb]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Link href="/" className="focus-visible:rounded-md">
            <ChurnIQLogo />
          </Link>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex-1 space-y-1 px-3 py-4"
        >
          <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Platform
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-indigo-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full bg-teal-600"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold text-slate-800">
                Verified ML Model Active
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Logistic Regression · 30 features · ROC-AUC 84.2% on IBM Telco
              (7,043 records).
            </p>
          </div>
          <Link
            href="/"
            className="mt-3 flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <Home className="h-3.5 w-3.5" />
            Back to overview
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex w-72 max-w-[82vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ChurnIQLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav
              aria-label="Mobile Primary Navigation"
              className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-indigo-600" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 p-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <Home className="h-3.5 w-3.5" />
                Back to landing page
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="lg:hidden">
              <ChurnIQLogo />
            </Link>
            <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
              <span className="font-medium text-slate-700">
                IBM Telco Customer Churn
              </span>
              <span className="text-slate-300">·</span>
              <span className="tabular-nums">7,043 records</span>
              <span className="text-slate-300">·</span>
              <span>Understand Churn. Predict Risk. Retain Customers.</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/predict"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Run Prediction</span>
            </Link>
          </div>
        </header>

        <main className="animate-fade-in mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <span className="font-medium text-slate-700">ChurnIQ</span> —
              Machine Learning, SHAP Explainability &amp; Analytics Platform
            </p>
            <p>
              Powered by verified artifacts from the IBM Telco Customer Churn
              project
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
