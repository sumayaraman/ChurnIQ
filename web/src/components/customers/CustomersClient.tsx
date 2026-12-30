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
        eyebrow="Directory"
        title="Customer Explorer"
        description="Search and inspect all 7,043 IBM Telco subscribers with actual churn status and model-predicted risk scores."
        badge={
          <Badge variant="emerald">
            {loading ? "Loading…" : `${formatNumber(filtered.length)} records`}
          </Badge>
        }
      />

      {/* Clean Search & Filter Bar */}
      <div className="card-surface p-5">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="c-search"
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Search Customer ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#98a2b3]" />
              <input
                id="c-search"
                type="search"
                placeholder="e.g. 7590-VHVEG"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="form-control w-full py-2 pr-3 pl-9 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="c-contract"
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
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
              className="form-control w-full px-3 py-2 text-[13px]"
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Actual Status
            </label>
            <select
              id="c-churn"
              value={churnStatus}
              onChange={(e) => {
                setChurnStatus(e.target.value);
                setPage(1);
              }}
              className="form-control w-full px-3 py-2 text-[13px]"
            >
              <option value="All">All statuses</option>
              <option value="Yes">Churned</option>
              <option value="No">Retained</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="c-risk"
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Predicted Risk
            </label>
            <select
              id="c-risk"
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="form-control w-full px-3 py-2 text-[13px]"
            >
              <option value="All">All risk tiers</option>
              <option value="High">High Risk (≥60%)</option>
              <option value="Medium">Medium Risk (30–59.9%)</option>
              <option value="Low">Low Risk (&lt;30%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load customer records"
          description={error}
        />
      ) : loading ? (
        <div className="card-surface h-96 animate-pulse bg-[#f4f5f7]" />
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
            <table className="responsive-table stack-mobile text-[13.5px]">
              <thead>
                <tr className="border-b border-[#eaecf0] text-left text-[11px] font-semibold tracking-[0.06em] text-[#667085] uppercase">
                  <th className="px-5 py-3.5">Customer ID</th>
                  <th className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort("tenure")}
                      className="inline-flex items-center gap-1 hover:text-[#101828]"
                    >
                      Tenure
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Contract</th>
                  <th className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("monthly")}
                      className="inline-flex items-center gap-1 hover:text-[#101828]"
                    >
                      Monthly
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Actual Status</th>
                  <th className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("prob")}
                      className="inline-flex items-center gap-1 hover:text-[#101828]"
                    >
                      Churn Prob.
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Risk Tier</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f4f7]">
                {pageRows.map((c) => {
                  const barTone =
                    c.risk === "High"
                      ? "bg-rose-500"
                      : c.risk === "Medium"
                      ? "bg-amber-500"
                      : "bg-emerald-500";
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelected(c)}
                      className="cursor-pointer transition-colors hover:bg-[#fafafa]"
                    >
                      <th
                        scope="row"
                        data-label="Customer ID"
                        className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#101828]"
                      >
                        {c.id}
                      </th>
                      <td
                        data-label="Tenure"
                        className="tabular-nums px-5 py-3.5 text-[#475467]"
                      >
                        {c.tenure} mo
                      </td>
                      <td
                        data-label="Contract"
                        className="px-5 py-3.5 text-[#475467]"
                      >
                        {c.contract}
                      </td>
                      <td
                        data-label="Monthly"
                        className="tabular-nums px-5 py-3.5 text-right font-medium text-[#101828]"
                      >
                        {formatCurrency(c.monthly)}
                      </td>
                      <td data-label="Actual Status" className="px-5 py-3.5">
                        <Badge variant={c.churn === "Yes" ? "high" : "low"}>
                          {c.churn === "Yes" ? "Churned" : "Retained"}
                        </Badge>
                      </td>
                      <td
                        data-label="Churn Prob."
                        className="tabular-nums px-5 py-3.5 text-right"
                      >
                        <div className="inline-flex items-center gap-2.5">
                          <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-[#f2f4f7] sm:inline-block">
                            <span
                              className={`block h-full rounded-full ${barTone}`}
                              style={{ width: `${Math.round(c.prob * 100)}%` }}
                            />
                          </span>
                          <span className="font-mono text-[12px] font-semibold text-[#101828]">
                            {formatRatioPct(c.prob)}
                          </span>
                        </div>
                      </td>
                      <td data-label="Risk Tier" className="px-5 py-3.5">
                        <RiskBadge level={c.risk} />
                      </td>
                      <td data-label="Details" className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(c);
                          }}
                          className="text-[12.5px] font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#eaecf0] bg-[#f9fafb] px-5 py-3.5 text-[12.5px] text-[#667085] sm:flex-row">
            <p className="tabular-nums">
              Showing{" "}
              <span className="font-semibold text-[#101828]">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#101828]">
                {formatNumber(filtered.length)}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-3 py-1.5 text-[12px]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="tabular-nums px-2.5 text-[12px] font-medium text-[#344054]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="btn-secondary px-3 py-1.5 text-[12px]"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Detail Drawer */}
      {selected && selectedExplanation && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for customer ${selected.id}`}
        >
          <div
            className="fixed inset-0 bg-[#101828]/25 backdrop-blur-[2px]"
            onClick={() => setSelected(null)}
          />
          <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#eaecf0] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eaecf0] bg-white/95 px-6 py-4 backdrop-blur-md">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                  Customer Profile
                </p>
                <h2 className="mt-0.5 font-mono text-[17px] font-semibold text-[#101828]">
                  {selected.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close customer details"
                className="rounded-lg p-1.5 text-[#667085] hover:bg-[#f4f5f7] hover:text-[#101828]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex items-center justify-between rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4">
                <div>
                  <p className="text-[11.5px] text-[#667085]">
                    Predicted Churn Probability
                  </p>
                  <p className="tabular-nums mt-0.5 text-[28px] font-semibold tracking-[-0.03em] text-[#101828]">
                    {formatRatioPct(selectedExplanation.probability)}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#667085]">
                    Actual:{" "}
                    <span className="font-semibold text-[#101828]">
                      {selected.churn === "Yes" ? "Churned" : "Retained"}
                    </span>
                  </p>
                </div>
                <RiskBadge level={selectedExplanation.riskLevel} />
              </div>

              <div>
                <h3 className="mb-2.5 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                  Account Details
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-[#eaecf0] p-4 text-[12.5px]">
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
                      <dt className="text-[11px] text-[#667085]">{k}</dt>
                      <dd className="mt-0.5 font-medium text-[#101828]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="mb-3 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                  Top Feature Contributions (Log-Odds)
                </h3>
                <div className="space-y-2.5">
                  {selectedExplanation.contributions.slice(0, 6).map((c) => {
                    const isRisk = c.contributionLogOdds >= 0;
                    const pct = Math.min(Math.abs(c.contributionLogOdds) * 65, 100);
                    return (
                      <div key={c.feature} className="text-[12px]">
                        <div className="mb-1 flex justify-between gap-2">
                          <span className="truncate font-medium text-[#344054]">
                            {c.label}
                          </span>
                          <span
                            className={`tabular-nums font-mono text-[11px] font-semibold ${
                              isRisk ? "text-rose-600" : "text-emerald-700"
                            }`}
                          >
                            {isRisk ? "+" : ""}
                            {c.contributionLogOdds.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#f2f4f7]">
                          <div
                            className={`h-full rounded-full ${
                              isRisk ? "bg-rose-500" : "bg-emerald-500"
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
                <h3 className="mb-2.5 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                  Retention Playbook
                </h3>
                <div className="space-y-2.5">
                  {selectedExplanation.recommendations.slice(0, 3).map((r, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-3.5 text-[12px]"
                    >
                      <p className="font-semibold text-[#101828]">{r.title}</p>
                      <p className="mt-1 leading-relaxed text-[#667085]">
                        {r.action}
                      </p>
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
