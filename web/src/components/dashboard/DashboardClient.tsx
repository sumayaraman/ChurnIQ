"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Database,
  DollarSign,
  Filter,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  UserMinus,
  Users,
} from "lucide-react";
import { useCustomers } from "@/hooks/useCustomers";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatNumber, formatPct } from "@/lib/format";
import type { SqlInsight } from "@/types/churn";

const COLORS = {
  retained: "#0f766e",
  churned: "#be123c",
  indigo: "#4338ca",
  navy: "#0f172a",
  amber: "#b45309",
  slate: "#64748b",
};

export function DashboardClient({
  sqlInsights,
}: {
  sqlInsights: SqlInsight[];
}) {
  const { customers, loading, error } = useCustomers();

  const [contractFilter, setContractFilter] = useState<string>("All");
  const [internetFilter, setInternetFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [genderFilter, setGenderFilter] = useState<string>("All");
  const [maxTenure, setMaxTenure] = useState<number>(72);
  const [showSql, setShowSql] = useState(false);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (contractFilter !== "All" && c.contract !== contractFilter) return false;
      if (internetFilter !== "All" && c.internet !== internetFilter) return false;
      if (paymentFilter !== "All" && c.payment !== paymentFilter) return false;
      if (genderFilter !== "All" && c.gender !== genderFilter) return false;
      if (c.tenure > maxTenure) return false;
      return true;
    });
  }, [
    customers,
    contractFilter,
    internetFilter,
    paymentFilter,
    genderFilter,
    maxTenure,
  ]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    if (total === 0) {
      return {
        total: 0,
        churned: 0,
        retained: 0,
        churnRate: 0,
        retentionRate: 0,
        avgMonthly: 0,
        avgTenure: 0,
        revAtRisk: 0,
      };
    }
    let churned = 0;
    let sumMonthly = 0;
    let sumTenure = 0;
    let revAtRisk = 0;
    for (const c of filtered) {
      sumMonthly += c.monthly;
      sumTenure += c.tenure;
      if (c.churn === "Yes") {
        churned++;
        revAtRisk += c.monthly;
      }
    }
    const retained = total - churned;
    const churnRate = (churned / total) * 100;
    return {
      total,
      churned,
      retained,
      churnRate,
      retentionRate: 100 - churnRate,
      avgMonthly: sumMonthly / total,
      avgTenure: sumTenure / total,
      revAtRisk,
    };
  }, [filtered]);

  const contractData = useMemo(() => {
    const order = ["Month-to-month", "One year", "Two year"];
    return order.map((key) => {
      const subset = filtered.filter((c) => c.contract === key);
      const churned = subset.filter((c) => c.churn === "Yes").length;
      const retained = subset.length - churned;
      return {
        name: key,
        total: subset.length,
        retained,
        churned,
        churnRate: subset.length
          ? Number(((churned / subset.length) * 100).toFixed(1))
          : 0,
      };
    });
  }, [filtered]);

  const internetData = useMemo(() => {
    const order = ["Fiber optic", "DSL", "No"];
    return order.map((key) => {
      const subset = filtered.filter((c) => c.internet === key);
      const churned = subset.filter((c) => c.churn === "Yes").length;
      const retained = subset.length - churned;
      return {
        name: key === "No" ? "No internet" : key,
        total: subset.length,
        retained,
        churned,
        churnRate: subset.length
          ? Number(((churned / subset.length) * 100).toFixed(1))
          : 0,
      };
    });
  }, [filtered]);

  const paymentData = useMemo(() => {
    const keys = [
      "Electronic check",
      "Mailed check",
      "Bank transfer (automatic)",
      "Credit card (automatic)",
    ];
    return keys
      .map((key) => {
        const subset = filtered.filter((c) => c.payment === key);
        const churned = subset.filter((c) => c.churn === "Yes").length;
        return {
          name: key.replace(" (automatic)", " (auto)"),
          total: subset.length,
          churned,
          churnRate: subset.length
            ? Number(((churned / subset.length) * 100).toFixed(1))
            : 0,
        };
      })
      .sort((a, b) => b.churnRate - a.churnRate);
  }, [filtered]);

  const tenureData = useMemo(() => {
    const buckets = [
      { label: "0–12m", min: 0, max: 12 },
      { label: "13–24m", min: 13, max: 24 },
      { label: "25–36m", min: 25, max: 36 },
      { label: "37–48m", min: 37, max: 48 },
      { label: "49–60m", min: 49, max: 60 },
      { label: "61–72m", min: 61, max: 72 },
    ];
    return buckets.map((b) => {
      const subset = filtered.filter((c) => c.tenure >= b.min && c.tenure <= b.max);
      const churned = subset.filter((c) => c.churn === "Yes").length;
      const retained = subset.length - churned;
      return {
        cohort: b.label,
        Retained: retained,
        Churned: churned,
        churnRate: subset.length
          ? Number(((churned / subset.length) * 100).toFixed(1))
          : 0,
      };
    });
  }, [filtered]);

  const monthlyChargesData = useMemo(() => {
    const bands = [
      { label: "$18–35", min: 0, max: 35 },
      { label: "$35–55", min: 35, max: 55 },
      { label: "$55–75", min: 55, max: 75 },
      { label: "$75–95", min: 75, max: 95 },
      { label: "$95–120", min: 95, max: 150 },
    ];
    return bands.map((b) => {
      const subset = filtered.filter(
        (c) =>
          c.monthly >= b.min && (b.max === 150 ? c.monthly <= b.max : c.monthly < b.max)
      );
      const churned = subset.filter((c) => c.churn === "Yes").length;
      const retained = subset.length - churned;
      return {
        band: b.label,
        Retained: retained,
        Churned: churned,
      };
    });
  }, [filtered]);

  const pieData = [
    { name: "Retained", value: metrics.retained, color: COLORS.retained },
    { name: "Churned", value: metrics.churned, color: COLORS.churned },
  ];

  const hasFilters =
    contractFilter !== "All" ||
    internetFilter !== "All" ||
    paymentFilter !== "All" ||
    genderFilter !== "All" ||
    maxTenure < 72;

  const resetFilters = () => {
    setContractFilter("All");
    setInternetFilter("All");
    setPaymentFilter("All");
    setGenderFilter("All");
    setMaxTenure(72);
  };

  const segmentInsight = sqlInsights.find((s) =>
    s.label.includes("Top 5 customer segments")
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics Dashboard"
        description="Explore verified customer churn patterns across contract types, tenure cohorts, payment methods, and monthly spend."
        badge={
          <Badge variant="indigo">
            {loading
              ? "Loading records..."
              : `${formatNumber(metrics.total)} / ${formatNumber(customers.length)} customers`}
          </Badge>
        }
        actions={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          ) : undefined
        }
      />

      {/* Interactive Filters Bar */}
      <section aria-label="Dashboard filters" className="card-surface p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
          <Filter className="h-3.5 w-3.5 text-indigo-600" />
          Segment Filters
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="f-contract"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Contract Type
            </label>
            <select
              id="f-contract"
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="All">All contracts</option>
              <option value="Month-to-month">Month-to-month</option>
              <option value="One year">One year</option>
              <option value="Two year">Two year</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="f-internet"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Internet Service
            </label>
            <select
              id="f-internet"
              value={internetFilter}
              onChange={(e) => setInternetFilter(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="All">All services</option>
              <option value="Fiber optic">Fiber optic</option>
              <option value="DSL">DSL</option>
              <option value="No">No internet</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="f-payment"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Payment Method
            </label>
            <select
              id="f-payment"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="All">All methods</option>
              <option value="Electronic check">Electronic check</option>
              <option value="Mailed check">Mailed check</option>
              <option value="Bank transfer (automatic)">
                Bank transfer (automatic)
              </option>
              <option value="Credit card (automatic)">
                Credit card (automatic)
              </option>
            </select>
          </div>
          <div>
            <label
              htmlFor="f-gender"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Gender
            </label>
            <select
              id="f-gender"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="All">All genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
              <label htmlFor="f-tenure">Max Tenure</label>
              <span className="tabular-nums font-semibold text-indigo-700">
                0–{maxTenure} mo
              </span>
            </div>
            <input
              id="f-tenure"
              type="range"
              min={1}
              max={72}
              value={maxTenure}
              onChange={(e) => setMaxTenure(Number(e.target.value))}
              className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600"
            />
          </div>
        </div>
      </section>

      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load customer dataset"
          description={error}
        />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="card-surface h-28 animate-pulse bg-slate-100/70"
            />
          ))}
        </div>
      ) : metrics.total === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers match these filters"
          description="Try broadening your contract, service, payment, or tenure range filter to view metrics."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              Reset all filters
            </button>
          }
        />
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
              label="Total Customers"
              value={formatNumber(metrics.total)}
              subtitle={`Avg tenure ${metrics.avgTenure.toFixed(1)} months`}
              icon={Users}
              accent="indigo"
            />
            <StatCard
              label="Churned Customers"
              value={formatNumber(metrics.churned)}
              subtitle={`${formatCurrency(metrics.revAtRisk, 0)} / mo lost`}
              icon={UserMinus}
              accent="rose"
            />
            <StatCard
              label="Retention Rate"
              value={formatPct(metrics.retentionRate)}
              subtitle={`${formatNumber(metrics.retained)} active accounts`}
              icon={ShieldCheck}
              accent="teal"
            />
            <StatCard
              label="Churn Rate"
              value={formatPct(metrics.churnRate)}
              subtitle="Dataset baseline: 26.5%"
              icon={TrendingDown}
              accent="amber"
            />
            <StatCard
              label="Avg Monthly Charges"
              value={formatCurrency(metrics.avgMonthly)}
              subtitle="Per subscriber / month"
              icon={DollarSign}
              accent="default"
            />
          </div>

          {/* Row 1: Contract & Overall Churn Share */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface p-5 lg:col-span-8">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Customer Distribution &amp; Churn by Contract Type
                </h2>
                <p className="text-xs text-slate-500">
                  Month-to-month contracts drive the majority of total churn volume.
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contractData} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#475569", fontSize: 12 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="retained"
                      name="Retained"
                      fill={COLORS.retained}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="churned"
                      name="Churned"
                      fill={COLORS.churned}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface flex flex-col p-5 lg:col-span-4">
              <div className="mb-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Churn Share
                </h2>
                <p className="text-xs text-slate-500">
                  Active vs. churned proportion
                </p>
              </div>
              <div className="relative flex-1 min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={90}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatNumber(val)}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-2xl font-semibold text-slate-900">
                    {formatPct(metrics.churnRate)}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Churn Rate
                  </span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-700" />
                  <span className="text-slate-600">Retained</span>
                  <span className="tabular-nums ml-auto font-semibold text-slate-900">
                    {formatNumber(metrics.retained)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-700" />
                  <span className="text-slate-600">Churned</span>
                  <span className="tabular-nums ml-auto font-semibold text-slate-900">
                    {formatNumber(metrics.churned)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Tenure Cohort & Monthly Charges */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-surface p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Churn Distribution by Tenure Cohort
                </h2>
                <p className="text-xs text-slate-500">
                  First-year subscribers (0–12 months) exhibit peak churn risk.
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tenureData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="cohort"
                      tick={{ fill: "#475569", fontSize: 12 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Retained"
                      stackId="a"
                      fill={COLORS.indigo}
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="Churned"
                      stackId="a"
                      fill={COLORS.churned}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Monthly Charges Overview
                </h2>
                <p className="text-xs text-slate-500">
                  Churn concentrates in higher monthly spend bands ($75–$120).
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChargesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="band"
                      tick={{ fill: "#475569", fontSize: 12 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Retained"
                      fill={COLORS.slate}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="Churned"
                      fill={COLORS.churned}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 3: Payment Method & Internet Service */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-surface p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Churn Rate by Payment Method
                </h2>
                <p className="text-xs text-slate-500">
                  Electronic check payers churn significantly above auto-pay methods.
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={paymentData}
                    layout="vertical"
                    margin={{ left: 16, right: 24 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 60]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={135}
                      tick={{ fill: "#334155", fontSize: 11.5 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="churnRate" radius={[0, 4, 4, 0]}>
                      {paymentData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.churnRate >= 35 ? COLORS.churned : COLORS.indigo}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Churn Rate by Internet Service
                </h2>
                <p className="text-xs text-slate-500">
                  Fiber optic accounts show elevated churn compared to DSL and phone-only.
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={internetData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#475569", fontSize: 12 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 60]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="churnRate" radius={[4, 4, 0, 0]} maxBarSize={68}>
                      {internetData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.churnRate >= 35
                              ? COLORS.churned
                              : entry.churnRate >= 15
                              ? COLORS.indigo
                              : COLORS.retained
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* SQLite Verified Segment Query Table */}
          {segmentInsight && (
            <section className="card-surface overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Highest-Risk Segments (SQLite Verified Query)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Executed directly against{" "}
                      <code className="font-mono text-[11px] text-slate-700">
                        data/churn.db
                      </code>{" "}
                      via{" "}
                      <code className="font-mono text-[11px] text-slate-700">
                        sql/churn_analysis.sql
                      </code>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSql((s) => !s)}
                  className="self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:self-auto"
                >
                  {showSql ? "Hide SQL query" : "View SQL query"}
                </button>
              </div>

              {showSql && (
                <pre className="overflow-x-auto border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-xs text-slate-200">
                  {segmentInsight.query}
                </pre>
              )}

              <div
                tabIndex={0}
                role="region"
                aria-label="Top 5 high-risk customer segments"
                className="responsive-table-wrapper"
              >
                <table className="responsive-table stack-mobile text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      <th className="px-5 py-3">Contract</th>
                      <th className="px-5 py-3">Internet Service</th>
                      <th className="px-5 py-3 text-right">Customers</th>
                      <th className="px-5 py-3 text-right">Churn Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {segmentInsight.rows.map((row, idx) => {
                      const rate = Number(row.churn_rate_pct);
                      return (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <th
                            scope="row"
                            data-label="Contract"
                            className="px-5 py-3 font-medium text-slate-900"
                          >
                            {String(row.Contract)}
                          </th>
                          <td
                            data-label="Internet Service"
                            className="px-5 py-3 text-slate-600"
                          >
                            {String(row.InternetService)}
                          </td>
                          <td
                            data-label="Customers"
                            className="tabular-nums px-5 py-3 text-right text-slate-700"
                          >
                            {formatNumber(Number(row.customer_count))}
                          </td>
                          <td
                            data-label="Churn Rate"
                            className="tabular-nums px-5 py-3 text-right"
                          >
                            <Badge variant={rate >= 40 ? "high" : rate >= 20 ? "medium" : "low"}>
                              {rate.toFixed(1)}%
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
