"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  X,
} from "lucide-react";
import { useCustomers } from "@/hooks/useCustomers";
import { predictChurn } from "@/lib/ml/predict";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatNumber, formatRatioPct } from "@/lib/format";
import type { CustomerRecord } from "@/types/churn";

const PAGE_SIZE = 20;

type SortField = "tenure" | "monthly" | "prob";

export function CustomersClient() {
  const { customers, loading, error } = useCustomers();

  const [query, setQuery] = useState("");
  const [contract, setContract] = useState("All");
  const [churnStatus, setChurnStatus] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");
  const [sortField, setSortField] = useState<SortField>("prob");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<CustomerRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = customers.filter((c) => {
      if (q && !c.id.toLowerCase().includes(q)) return false;
      if (contract !== "All" && c.contract !== contract) return false;
      if (churnStatus !== "All" && c.churn !== churnStatus) return false;
      if (riskFilter !== "All" && c.risk !== riskFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortDir === "asc" ? diff : -diff;
    });
    return list;
  }, [customers, query, contract, churnStatus, riskFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
    setPage(1);
  };

  const selectedExplanation = useMemo(() => {
    if (!selected) return null;
    return predictChurn({
      gender: selected.gender,
      SeniorCitizen: selected.senior,
      Partner: selected.partner,
      Dependents: selected.dependents,
      tenure: selected.tenure,
      PhoneService: selected.phone,
      MultipleLines: selected.multiLines,
      InternetService: selected.internet,
      OnlineSecurity: selected.security,
      OnlineBackup: selected.backup,
      DeviceProtection: selected.protection,
      TechSupport: selected.techSupport,
      StreamingTV: selected.streamTV,
      StreamingMovies: selected.streamMovies,
      Contract: selected.contract,
      PaperlessBilling: selected.paperless,
      PaymentMethod: selected.payment,
      MonthlyCharges: selected.monthly,
      TotalCharges: selected.total,
    });
  }, [selected]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Explorer"
        description="Search and inspect all 7,043 IBM Telco subscribers with actual churn status and verified model-predicted risk scores."
        badge={
          <Badge variant="indigo">
            {loading ? "Loading…" : `${formatNumber(filtered.length)} records`}
          </Badge>
        }
      />

      {/* Filter Toolbar */}
      <div className="card-surface p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="c-search"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Search Customer ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="c-search"
                type="search"
                placeholder="e.g. 7590-VHVEG"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="form-control w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="c-contract"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Contract Type
            </label>
            <select
              id="c-contract"
              value={contract}
              onChange={(e) => {
                setContract(e.target.value);
                setPage(1);
              }}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="All">All contracts</option>
              <option value="Month-to-month">Month-to-month</option>
              <option value="One year">One year</option>
              <option value="Two year">Two year</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="c-churn"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Actual Churn Status
            </label>
            <select
              id="c-churn"
              value={churnStatus}
              onChange={(e) => {
                setChurnStatus(e.target.value);
                setPage(1);
              }}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="All">All statuses</option>
              <option value="Yes">Churned</option>
              <option value="No">Retained</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="c-risk"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Predicted Risk Level
            </label>
            <select
              id="c-risk"
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="All">All risk tiers</option>
              <option value="High">High Risk (≥60%)</option>
              <option value="Medium">Medium Risk (30–59.9%)</option>
              <option value="Low">Low Risk (&lt;30%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load customer records"
          description={error}
        />
      ) : loading ? (
        <div className="card-surface h-96 animate-pulse bg-slate-100/70" />
      ) : pageRows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching customers"
          description="Try clearing your search term or widening the selected filters."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-label="Customer records table"
            className="responsive-table-wrapper"
          >
            <table className="responsive-table stack-mobile text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="px-4 py-3">Customer ID</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("tenure")}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Tenure
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("monthly")}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Monthly Charges
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Actual Status</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("prob")}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Churn Prob.
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Risk Level</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageRows.map((c) => (
                  <tr
                    key={c.id}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                    onClick={() => setSelected(c)}
                  >
                    <th
                      scope="row"
                      data-label="Customer ID"
                      className="px-4 py-3 font-mono text-xs font-semibold text-slate-900"
                    >
                      {c.id}
                    </th>
                    <td
                      data-label="Tenure"
                      className="tabular-nums px-4 py-3 text-slate-700"
                    >
                      {c.tenure} mo
                    </td>
                    <td
                      data-label="Contract"
                      className="px-4 py-3 text-slate-700"
                    >
                      {c.contract}
                    </td>
                    <td
                      data-label="Monthly Charges"
                      className="tabular-nums px-4 py-3 text-right text-slate-900"
                    >
                      {formatCurrency(c.monthly)}
                    </td>
                    <td data-label="Actual Status" className="px-4 py-3">
                      <Badge variant={c.churn === "Yes" ? "high" : "low"}>
                        {c.churn === "Yes" ? "Churned" : "Retained"}
                      </Badge>
                    </td>
                    <td
                      data-label="Churn Prob."
                      className="tabular-nums px-4 py-3 text-right font-mono text-xs font-semibold text-slate-800"
                    >
                      {formatRatioPct(c.prob)}
                    </td>
                    <td data-label="Risk Level" className="px-4 py-3">
                      <RiskBadge level={c.risk} />
                    </td>
                    <td data-label="Action" className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(c);
                        }}
                        className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600 sm:flex-row">
            <p className="tabular-nums">
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">
                {formatNumber(filtered.length)}
              </span>{" "}
              customers
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="tabular-nums px-2 font-medium text-slate-700">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Customer Detail Drawer */}
      {selected && selectedExplanation && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for customer ${selected.id}`}
        >
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setSelected(null)}
          />
          <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Customer Profile
                </p>
                <h2 className="font-mono text-lg font-semibold text-slate-900">
                  {selected.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close customer details"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Predicted Churn Probability
                  </p>
                  <p className="tabular-nums mt-0.5 text-2xl font-semibold text-slate-900">
                    {formatRatioPct(selectedExplanation.probability)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Actual outcome:{" "}
                    <span className="font-semibold text-slate-800">
                      {selected.churn === "Yes" ? "Churned" : "Retained"}
                    </span>
                  </p>
                </div>
                <RiskBadge level={selectedExplanation.riskLevel} />
              </div>

              <div>
                <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Account Summary
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl border border-slate-200 p-4 text-xs">
                  {[
                    ["Gender", selected.gender],
                    ["Senior Citizen", selected.senior ? "Yes" : "No"],
                    ["Partner", selected.partner],
                    ["Dependents", selected.dependents],
                    ["Tenure", `${selected.tenure} months`],
                    ["Contract", selected.contract],
                    ["Internet", selected.internet],
                    ["Online Security", selected.security],
                    ["Tech Support", selected.techSupport],
                    ["Paperless Billing", selected.paperless],
                    ["Payment Method", selected.payment],
                    ["Monthly Charges", formatCurrency(selected.monthly)],
                    ["Total Charges", formatCurrency(selected.total)],
                    ["Phone Service", selected.phone],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Top Feature Contributions (Log-Odds)
                </h3>
                <div className="space-y-2">
                  {selectedExplanation.contributions.slice(0, 6).map((c) => {
                    const isRisk = c.contributionLogOdds >= 0;
                    const pct = Math.min(Math.abs(c.contributionLogOdds) * 65, 100);
                    return (
                      <div key={c.feature} className="text-xs">
                        <div className="mb-1 flex justify-between gap-2">
                          <span className="truncate font-medium text-slate-700">
                            {c.label}
                          </span>
                          <span
                            className={`tabular-nums font-mono text-[11px] font-semibold ${
                              isRisk ? "text-rose-700" : "text-teal-700"
                            }`}
                          >
                            {isRisk ? "+" : ""}
                            {c.contributionLogOdds.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              isRisk ? "bg-rose-600" : "bg-teal-600"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Recommended Actions
                </h3>
                <div className="space-y-2.5">
                  {selectedExplanation.recommendations.slice(0, 3).map((r, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                    >
                      <p className="font-semibold text-slate-900">{r.title}</p>
                      <p className="mt-1 text-slate-600">{r.action}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
