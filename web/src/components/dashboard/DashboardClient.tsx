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
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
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

const CHART_COLORS = {
  retained: "#10b981",
  churned: "#e11d48",
  slateBar: "#94a3b8",
  charcoal: "#334155",
  grid: "#eaecf0",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #eaecf0",
  borderRadius: "10px",
  boxShadow: "0 10px 25px -8px rgba(16, 24, 40, 0.12)",
  fontSize: "12px",
  color: "#101828",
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
    return ["Month-to-month", "One year", "Two year"].map((key) => {
      const subset = filtered.filter((c) => c.contract === key);
      const churned = subset.filter((c) => c.churn === "Yes").length;
      const retained = subset.length - churned;
      return {
        name: key,
        retained,
        churned,
        churnRate: subset.length
          ? Number(((churned / subset.length) * 100).toFixed(1))
          : 0,
      };
    });
  }, [filtered]);

  const internetData = useMemo(() => {
    return ["Fiber optic", "DSL", "No"].map((key) => {
      const subset = filtered.filter((c) => c.internet === key);
      const churned = subset.filter((c) => c.churn === "Yes").length;
      return {
        name: key === "No" ? "No internet" : key,
        churnRate: subset.length
          ? Number(((churned / subset.length) * 100).toFixed(1))
          : 0,
      };
    });
  }, [filtered]);

  const paymentData = useMemo(() => {
    return [
      "Electronic check",
      "Mailed check",
      "Bank transfer (automatic)",
      "Credit card (automatic)",
    ]
      .map((key) => {
        const subset = filtered.filter((c) => c.payment === key);
        const churned = subset.filter((c) => c.churn === "Yes").length;
        return {
          name: key.replace(" (automatic)", " (auto)"),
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
      return {
        cohort: b.label,
        Retained: subset.length - churned,
        Churned: churned,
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
          c.monthly >= b.min &&
          (b.max === 150 ? c.monthly <= b.max : c.monthly < b.max)
      );
      const churned = subset.filter((c) => c.churn === "Yes").length;
      return {
        band: b.label,
        Retained: subset.length - churned,
        Churned: churned,
      };
    });
  }, [filtered]);

  const pieData = [
    { name: "Retained", value: metrics.retained, color: CHART_COLORS.retained },
    { name: "Churned", value: metrics.churned, color: CHART_COLORS.churned },
  ];

  const activeFilterCount = [
    contractFilter !== "All",
    internetFilter !== "All",
    paymentFilter !== "All",
    genderFilter !== "All",
    maxTenure < 72,
  ].filter(Boolean).length;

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
    <div className="space-y-7">
      <PageHeader
        eyebrow="Overview"
        title="Analytics Dashboard"
        description="Explore verified customer churn patterns across contract types, tenure cohorts, payment methods, and monthly spend."
        badge={
          <Badge variant="emerald">
            {loading
              ? "Loading…"
              : `${formatNumber(metrics.total)} / ${formatNumber(customers.length)} customers`}
          </Badge>
        }
        actions={
          activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary px-3 py-2 text-[12px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset ({activeFilterCount})
            </button>
          ) : undefined
        }
      />

      {/* Minimal Filter Strip */}
      <section aria-label="Dashboard filters" className="card-surface p-5">
        <div className="mb-3.5 flex items-center gap-2 text-[12px] font-semibold text-[#344054]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
          <span>Segment Filters</span>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="f-contract"
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Contract Type
            </label>
            <select
              id="f-contract"
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value)}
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
              htmlFor="f-internet"
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Internet Service
            </label>
            <select
              id="f-internet"
              value={internetFilter}
              onChange={(e) => setInternetFilter(e.target.value)}
              className="form-control w-full px-3 py-2 text-[13px]"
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Payment Method
            </label>
            <select
              id="f-payment"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="form-control w-full px-3 py-2 text-[13px]"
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
              className="mb-1.5 block text-[11.5px] font-medium text-[#667085]"
            >
              Gender
            </label>
            <select
              id="f-gender"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="form-control w-full px-3 py-2 text-[13px]"
            >
              <option value="All">All genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
              <label htmlFor="f-tenure" className="font-medium text-[#667085]">
                Max Tenure
              </label>
              <span className="tabular-nums font-semibold text-emerald-700">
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
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#e4e7ec] accent-emerald-600"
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
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="card-surface h-[126px] animate-pulse bg-[#f4f5f7]"
              />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface h-80 animate-pulse bg-[#f4f5f7] lg:col-span-8" />
            <div className="card-surface h-80 animate-pulse bg-[#f4f5f7] lg:col-span-4" />
          </div>
        </div>
      ) : metrics.total === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers match these filters"
          description="Try broadening your contract, service, payment, or tenure range filter to inspect customer metrics."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="btn-primary px-4 py-2 text-[12.5px]"
            >
              Reset all filters
            </button>
          }
        />
      ) : (
        <>
          {/* 5 KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
              label="Total Customers"
              value={formatNumber(metrics.total)}
              subtitle={`Avg tenure ${metrics.avgTenure.toFixed(1)} mo`}
              icon={Users}
              accent="neutral"
            />
            <StatCard
              label="Churned Customers"
              value={formatNumber(metrics.churned)}
              subtitle={`${formatCurrency(metrics.revAtRisk, 0)} / mo at risk`}
              icon={UserMinus}
              accent="rose"
            />
            <StatCard
              label="Retention Rate"
              value={formatPct(metrics.retentionRate)}
              subtitle={`${formatNumber(metrics.retained)} retained`}
              icon={ShieldCheck}
              accent="emerald"
            />
            <StatCard
              label="Churn Rate"
              value={formatPct(metrics.churnRate)}
              subtitle="Baseline: 26.5%"
              icon={TrendingDown}
              accent="amber"
            />
            <StatCard
              label="Avg Monthly Charge"
              value={formatCurrency(metrics.avgMonthly)}
              subtitle="Per active subscriber"
              icon={DollarSign}
              accent="slate"
            />
          </div>

          {/* Row 1: Contract Distribution + Donut Share */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface p-6 lg:col-span-8">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Customer Distribution by Contract Type
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Retained vs. churned volume across contract commitments.
                </p>
              </div>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contractData} barGap={6}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_COLORS.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#475467", fontSize: 12 }}
                      axisLine={{ stroke: "#eaecf0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#667085", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <Bar
                      dataKey="retained"
                      name="Retained"
                      fill={CHART_COLORS.retained}
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="churned"
                      name="Churned"
                      fill={CHART_COLORS.churned}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface flex flex-col p-6 lg:col-span-4">
              <div className="mb-2">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Churn Share
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Active vs. churned split
                </p>
              </div>
              <div className="relative min-h-[230px] flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={64}
                      outerRadius={92}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatNumber(val)}
                      contentStyle={TOOLTIP_STYLE}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-[26px] font-semibold tracking-[-0.03em] text-[#101828]">
                    {formatPct(metrics.churnRate)}
                  </span>
                  <span className="text-[11px] font-medium text-[#667085]">
                    Churn Rate
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#f2f4f7] pt-3.5 text-[12px]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[#667085]">Retained</span>
                  <span className="tabular-nums ml-auto font-semibold text-[#101828]">
                    {formatNumber(metrics.retained)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span className="text-[#667085]">Churned</span>
                  <span className="tabular-nums ml-auto font-semibold text-[#101828]">
                    {formatNumber(metrics.churned)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Tenure & Monthly Charges */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-surface p-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Churn Distribution by Tenure
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Early-tenure subscribers (0–12 months) show the highest churn.
                </p>
              </div>
              <div className="h-[275px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tenureData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_COLORS.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="cohort"
                      tick={{ fill: "#475467", fontSize: 12 }}
                      axisLine={{ stroke: "#eaecf0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#667085", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <Bar
                      dataKey="Retained"
                      stackId="a"
                      fill="#cbd5e1"
                    />
                    <Bar
                      dataKey="Churned"
                      stackId="a"
                      fill={CHART_COLORS.churned}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Monthly Charges Overview
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Churn concentrates in higher monthly charge bands ($75–$120).
                </p>
              </div>
              <div className="h-[275px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChargesData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_COLORS.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="band"
                      tick={{ fill: "#475467", fontSize: 12 }}
                      axisLine={{ stroke: "#eaecf0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#667085", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <Bar
                      dataKey="Retained"
                      fill={CHART_COLORS.slateBar}
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="Churned"
                      fill={CHART_COLORS.churned}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 3: Payment Method & Internet Service */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-surface p-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Payment Method Analysis
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Churn rate (%) by billing method — electronic check leads.
                </p>
              </div>
              <div className="h-[275px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={paymentData}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_COLORS.grid}
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      domain={[0, 60]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: "#667085", fontSize: 12 }}
                      axisLine={{ stroke: "#eaecf0" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={138}
                      tick={{ fill: "#344054", fontSize: 11.5 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                      contentStyle={TOOLTIP_STYLE}
                    />
                    <Bar dataKey="churnRate" radius={[0, 6, 6, 0]} maxBarSize={28}>
                      {paymentData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.churnRate >= 35
                              ? CHART_COLORS.churned
                              : entry.churnRate >= 18
                              ? CHART_COLORS.slateBar
                              : CHART_COLORS.retained
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                  Internet Service Analysis
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Churn rate (%) by connectivity tier.
                </p>
              </div>
              <div className="h-[275px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={internetData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_COLORS.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#475467", fontSize: 12 }}
                      axisLine={{ stroke: "#eaecf0" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 60]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: "#667085", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                      contentStyle={TOOLTIP_STYLE}
                    />
                    <Bar dataKey="churnRate" radius={[6, 6, 0, 0]} maxBarSize={68}>
                      {internetData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.churnRate >= 35
                              ? CHART_COLORS.churned
                              : entry.churnRate >= 15
                              ? CHART_COLORS.charcoal
                              : CHART_COLORS.retained
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* SQLite Segment Table */}
          {segmentInsight && (
            <section className="card-surface overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-[#eaecf0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#eaecf0] bg-[#f9fafb] text-[#475467]">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[14.5px] font-semibold text-[#101828]">
                      Highest-Risk Segments (SQLite Verified)
                    </h2>
                    <p className="text-[12px] text-[#667085]">
                      Executed against{" "}
                      <code className="font-mono text-[11px] text-[#344054]">
                        data/churn.db
                      </code>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSql((s) => !s)}
                  className="btn-secondary self-start px-3 py-1.5 text-[12px] sm:self-auto"
                >
                  {showSql ? "Hide SQL" : "View SQL query"}
                </button>
              </div>

              {showSql && (
                <pre className="overflow-x-auto border-b border-[#eaecf0] bg-[#f9fafb] px-6 py-4 font-mono text-[12px] leading-relaxed text-[#344054]">
                  {segmentInsight.query}
                </pre>
              )}

              <div
                tabIndex={0}
                role="region"
                aria-label="Top 5 high-risk customer segments"
                className="responsive-table-wrapper"
              >
                <table className="responsive-table stack-mobile text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#eaecf0] text-left text-[11px] font-semibold tracking-[0.06em] text-[#667085] uppercase">
                      <th className="px-6 py-3">Contract</th>
                      <th className="px-6 py-3">Internet Service</th>
                      <th className="px-6 py-3 text-right">Customers</th>
                      <th className="px-6 py-3 text-right">Churn Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f4f7]">
                    {segmentInsight.rows.map((row, idx) => {
                      const rate = Number(row.churn_rate_pct);
                      return (
                        <tr
                          key={idx}
                          className="transition-colors hover:bg-[#fafafa]"
                        >
                          <th
                            scope="row"
                            data-label="Contract"
                            className="px-6 py-3.5 font-medium text-[#101828]"
                          >
                            {String(row.Contract)}
                          </th>
                          <td
                            data-label="Internet Service"
                            className="px-6 py-3.5 text-[#475467]"
                          >
                            {String(row.InternetService)}
                          </td>
                          <td
                            data-label="Customers"
                            className="tabular-nums px-6 py-3.5 text-right text-[#344054]"
                          >
                            {formatNumber(Number(row.customer_count))}
                          </td>
                          <td
                            data-label="Churn Rate"
                            className="tabular-nums px-6 py-3.5 text-right"
                          >
                            <Badge
                              variant={
                                rate >= 40 ? "high" : rate >= 20 ? "medium" : "low"
                              }
                            >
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
