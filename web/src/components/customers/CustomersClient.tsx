"use client";

import { useEffect, useMemo, useState } from "react";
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    if (initialQ) setQuery(initialQ);
  }, []);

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
        title="Customers"
        description="Search, filter, sort, and inspect all 7,043 IBM Telco subscribers with actual churn status and model-predicted risk scores."
        badge={
          <Badge variant="aqua">
            {loading ? "Loading…" : `${formatNumber(filtered.length)} records`}
          </Badge>
        }
      />

      {/* Glass Filter Bar */}
      <div className="card-surface p-5">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="c-search"
              className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
            >
              Search Customer ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78989e]" />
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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

      {/* Glass Table */}
      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load customer records"
          description={error}
        />
      ) : loading ? (
        <div className="card-surface h-96 animate-pulse" />
      ) : pageRows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching customers"
          description="Clear your search query or widen the selected filters."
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
                <tr className="border-b border-white/[0.1] text-left text-[11px] font-semibold tracking-[0.07em] text-[#89a7ac] uppercase">
                  <th className="px-5 py-3.5">Customer ID</th>
                  <th className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort("tenure")}
                      className="inline-flex items-center gap-1 hover:text-[#f3fafa]"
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
                      className="inline-flex items-center gap-1 hover:text-[#f3fafa]"
                    >
                      Monthly
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("prob")}
                      className="inline-flex items-center gap-1 hover:text-[#f3fafa]"
                    >
                      Churn Prob.
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Risk Tier</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {pageRows.map((c) => {
                  const barTone =
                    c.risk === "High"
                      ? "bg-gradient-to-r from-rose-400/75 to-rose-300"
                      : c.risk === "Medium"
                      ? "bg-gradient-to-r from-amber-400/75 to-amber-200"
                      : "bg-gradient-to-r from-[#62dde0]/75 to-[#a0f0ec]";
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelected(c)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.045]"
                    >
                      <th
                        scope="row"
                        data-label="Customer ID"
                        className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#f3fafa]"
                      >
                        {c.id}
                      </th>
                      <td
                        data-label="Tenure"
                        className="tabular-nums px-5 py-3.5 text-[#a4bfc3]"
                      >
                        {c.tenure} mo
                      </td>
                      <td
                        data-label="Contract"
                        className="px-5 py-3.5 text-[#a4bfc3]"
                      >
                        {c.contract}
                      </td>
                      <td
                        data-label="Monthly"
                        className="tabular-nums px-5 py-3.5 text-right font-medium text-[#f3fafa]"
                      >
                        {formatCurrency(c.monthly)}
                      </td>
                      <td data-label="Status" className="px-5 py-3.5">
                        <Badge variant={c.churn === "Yes" ? "high" : "low"}>
                          {c.churn === "Yes" ? "Churned" : "Retained"}
                        </Badge>
                      </td>
                      <td
                        data-label="Churn Prob."
                        className="tabular-nums px-5 py-3.5 text-right"
                      >
                        <div className="inline-flex items-center gap-2.5">
                          <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-white/[0.1] sm:inline-block">
                            <span
                              className={`block h-full rounded-full ${barTone}`}
                              style={{ width: `${Math.round(c.prob * 100)}%` }}
                            />
                          </span>
                          <span className="font-mono text-[12px] font-semibold text-[#f3fafa]">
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
                          className="text-[12.5px] font-medium text-[#62dde0] hover:text-[#a0f0ec]"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Glass Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.1] bg-white/[0.03] px-5 py-3.5 text-[12.5px] text-[#9bb4b8] sm:flex-row">
            <p className="tabular-nums">
              Showing{" "}
              <span className="font-semibold text-[#f3fafa]">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#f3fafa]">
                {formatNumber(filtered.length)}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-3.5 py-1.5 text-[12px]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="tabular-nums px-2.5 text-[12px] font-medium text-[#d1e5e7]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="btn-secondary px-3.5 py-1.5 text-[12px]"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glass Detail Modal Drawer */}
      {selected && selectedExplanation && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for customer ${selected.id}`}
        >
          <div
            className="fixed inset-0 bg-[#040d10]/60 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <div className="glass-chrome relative m-3 flex h-[calc(100%-1.5rem)] w-full max-w-md flex-col overflow-y-auto rounded-[24px]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.1] bg-[#082227]/75 px-6 py-4 backdrop-blur-xl">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
                  Customer Profile
                </p>
                <h2 className="mt-0.5 font-mono text-[17px] font-semibold text-[#f3fafa]">
                  {selected.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close customer details"
                className="rounded-xl border border-white/[0.14] bg-white/[0.06] p-1.5 text-[#b4cdd1] hover:bg-white/[0.12] hover:text-[#f3fafa]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="glass-inset flex items-center justify-between p-4">
                <div>
                  <p className="text-[11.5px] text-[#89a7ac]">
                    Predicted Churn Probability
                  </p>
                  <p className="tabular-nums mt-0.5 text-[30px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                    {formatRatioPct(selectedExplanation.probability)}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#9bb4b8]">
                    Actual:{" "}
                    <span className="font-semibold text-[#f3fafa]">
                      {selected.churn === "Yes" ? "Churned" : "Retained"}
                    </span>
                  </p>
                </div>
                <RiskBadge level={selectedExplanation.riskLevel} />
              </div>

              <div>
                <h3 className="mb-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
                  Account Details
                </h3>
                <dl className="glass-inset grid grid-cols-2 gap-x-4 gap-y-3 p-4 text-[12.5px]">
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
                      <dt className="text-[11px] text-[#78989e]">{k}</dt>
                      <dd className="mt-0.5 font-medium text-[#f3fafa]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="mb-3 text-[11px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
                  Top Feature Contributions (Log-Odds)
                </h3>
                <div className="space-y-2.5">
                  {selectedExplanation.contributions.slice(0, 6).map((c) => {
                    const isRisk = c.contributionLogOdds >= 0;
                    const pct = Math.min(Math.abs(c.contributionLogOdds) * 65, 100);
                    return (
                      <div key={c.feature} className="text-[12px]">
                        <div className="mb-1 flex justify-between gap-2">
                          <span className="truncate font-medium text-[#d1e5e7]">
                            {c.label}
                          </span>
                          <span
                            className={`tabular-nums font-mono text-[11px] font-semibold ${
                              isRisk ? "text-rose-300" : "text-[#62dde0]"
                            }`}
                          >
                            {isRisk ? "+" : ""}
                            {c.contributionLogOdds.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={`h-full rounded-full ${
                              isRisk ? "bg-rose-400" : "bg-[#62dde0]"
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
                <h3 className="mb-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
                  Retention Actions
                </h3>
                <div className="space-y-2.5">
                  {selectedExplanation.recommendations.slice(0, 3).map((r, i) => (
                    <div key={i} className="glass-inset p-3.5 text-[12px]">
                      <p className="font-semibold text-[#f3fafa]">{r.title}</p>
                      <p className="mt-1 leading-relaxed text-[#9bb4b8]">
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
