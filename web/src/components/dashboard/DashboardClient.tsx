"use client";

import Link from "next/link";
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
  ArrowRight,
  Database,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { useCustomers } from "@/hooks/useCustomers";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassChartTooltipStyle } from "@/components/ui/GlassCard";
import {
  formatCurrency,
  formatNumber,
  formatPct,
  formatRatioPct,
} from "@/lib/format";
import type { ModelMetricsPayload, SqlInsight } from "@/types/churn";

const CHART = {
  aqua: "#62dde0",
  softAqua: "#a0f0ec",
  mutedTeal: "rgba(164, 191, 195, 0.34)",
  rose: "#fb7185",
  amber: "#f5b864",
  grid: "rgba(255, 255, 255, 0.08)",
  tick: "#89a7ac",
  tickLight: "#c8dce0",
};

export function DashboardClient({
  sqlInsights,
  modelMetrics,
}: {
  sqlInsights: SqlInsight[];
  modelMetrics: ModelMetricsPayload;
}) {
  const { customers, loading, error } = useCustomers();
  const tooltipStyle = GlassChartTooltipStyle();

  const [contractFilter, setContractFilter] = useState<string>("All");
  const [internetFilter, setInternetFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [genderFilter, setGenderFilter] = useState<string>("All");
  const [maxTenure, setMaxTenure] = useState<number>(72);
  const [showSql, setShowSql] = useState(false);

  const bestModel =
    modelMetrics.models.find((m) => m.isBest) ?? modelMetrics.models[0];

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
      return {
        name: key,
        retained: subset.length - churned,
        churned,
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
    { name: "Retained", value: metrics.retained, color: CHART.aqua },
    { name: "Churned", value: metrics.churned, color: CHART.rose },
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Churn Intelligence Dashboard"
        description="Real-time customer churn analytics across all 7,043 IBM Telco subscribers paired with verified model benchmarks."
        badge={
          <Badge variant="aqua">
            {loading
              ? "Loading dataset…"
              : `${formatNumber(metrics.total)} / ${formatNumber(customers.length)} records`}
          </Badge>
        }
        actions={
          activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary px-3.5 py-2 text-[12px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters ({activeFilterCount})
            </button>
          ) : undefined
        }
      />

      {/* Four Centerpiece Glass KPI Cards */}
      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load customer dataset"
          description={error}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Customers"
              value={loading ? "—" : formatNumber(metrics.total)}
              subtitle={
                loading
                  ? "Loading records"
                  : `Avg tenure ${metrics.avgTenure.toFixed(1)} mo · ${formatCurrency(metrics.avgMonthly)}/mo`
              }
              icon={Users}
              accent="neutral"
            />
            <StatCard
              label="Churn Rate"
              value={loading ? "—" : formatPct(metrics.churnRate)}
              subtitle={
                loading
                  ? "Calculating"
                  : `${formatNumber(metrics.churned)} churned · ${formatCurrency(metrics.revAtRisk, 0)}/mo lost`
              }
              icon={TrendingDown}
              accent="rose"
            />
            <StatCard
              label="Model Accuracy"
              value={formatRatioPct(bestModel.accuracy, 2)}
              subtitle={`${bestModel.model} (hold-out n=${formatNumber(modelMetrics.datasetSummary.testSize)})`}
              icon={ShieldCheck}
              accent="aqua"
            />
            <StatCard
              label="ROC-AUC"
              value={formatRatioPct(bestModel.rocAuc, 2)}
              subtitle={`F1 Score ${formatRatioPct(bestModel.f1, 2)} · Verified`}
              icon={Sparkles}
              accent="emerald"
            />
          </div>

          {/* Glass Segment Filters */}
          <section aria-label="Dashboard filters" className="card-surface p-5">
            <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold tracking-wide text-[#c8dce0]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#62dde0]" />
              <span>Segment Filters</span>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label
                  htmlFor="f-contract"
                  className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
                  className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
                  className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
                  className="mb-1.5 block text-[11.5px] font-medium text-[#89a7ac]"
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
                  <label htmlFor="f-tenure" className="font-medium text-[#89a7ac]">
                    Max Tenure
                  </label>
                  <span className="tabular-nums font-semibold text-[#a0f0ec]">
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
                  className="glass-range mt-3 w-full"
                />
              </div>
            </div>
          </section>

          {loading ? (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="card-surface h-80 animate-pulse lg:col-span-8" />
              <div className="card-surface h-80 animate-pulse lg:col-span-4" />
            </div>
          ) : metrics.total === 0 ? (
            <EmptyState
              icon={Users}
              title="No customers match these filters"
              description="Broaden your contract, internet service, payment method, or tenure filters to view analytics."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-primary px-5 py-2 text-[12.5px]"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <>
              {/* Row 1: Contract Overview + Churn Share Donut */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="card-surface min-w-0 p-6 lg:col-span-8">
                  <div className="mb-5">
                    <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#f3fafa]">
                      Customer Churn Overview by Contract
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      Retained vs. churned volume across contract types.
                    </p>
                  </div>
                  <div className="h-[290px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={contractData} barGap={6}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART.grid}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: CHART.tickLight, fontSize: 12 }}
                          axisLine={{ stroke: CHART.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: CHART.tick, fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                        <Bar
                          dataKey="retained"
                          name="Retained"
                          fill={CHART.aqua}
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="churned"
                          name="Churned"
                          fill={CHART.rose}
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-surface flex min-w-0 flex-col p-6 lg:col-span-4">
                  <div className="mb-2">
                    <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#f3fafa]">
                      Churn Distribution
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      Retained vs. churned share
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
                          paddingAngle={3}
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth={1}
                        >
                          {pieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val: number) => formatNumber(val)}
                          contentStyle={tooltipStyle}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="tabular-nums text-[28px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                        {formatPct(metrics.churnRate)}
                      </span>
                      <span className="text-[11px] font-medium text-[#89a7ac]">
                        Churn Rate
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-3.5 text-[12px]">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#62dde0]" />
                      <span className="text-[#9bb4b8]">Retained</span>
                      <span className="tabular-nums ml-auto font-semibold text-[#f3fafa]">
                        {formatNumber(metrics.retained)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="text-[#9bb4b8]">Churned</span>
                      <span className="tabular-nums ml-auto font-semibold text-[#f3fafa]">
                        {formatNumber(metrics.churned)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Tenure & Monthly Charges */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="card-surface min-w-0 p-6">
                  <div className="mb-5">
                    <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                      Churn by Tenure Cohort
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      First-year subscribers carry the highest churn risk.
                    </p>
                  </div>
                  <div className="h-[270px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={tenureData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART.grid}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="cohort"
                          tick={{ fill: CHART.tickLight, fontSize: 12 }}
                          axisLine={{ stroke: CHART.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: CHART.tick, fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                        <Bar dataKey="Retained" stackId="a" fill={CHART.mutedTeal} />
                        <Bar
                          dataKey="Churned"
                          stackId="a"
                          fill={CHART.rose}
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-surface min-w-0 p-6">
                  <div className="mb-5">
                    <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                      Monthly Charges Distribution
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      Churned accounts cluster in higher monthly spend bands.
                    </p>
                  </div>
                  <div className="h-[270px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChargesData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART.grid}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="band"
                          tick={{ fill: CHART.tickLight, fontSize: 12 }}
                          axisLine={{ stroke: CHART.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: CHART.tick, fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                        <Bar
                          dataKey="Retained"
                          fill={CHART.mutedTeal}
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="Churned"
                          fill={CHART.rose}
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Row 3: Payment Method & Internet Service */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="card-surface min-w-0 p-6">
                  <div className="mb-5">
                    <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                      Payment Method Analysis
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      Churn rate (%) by billing method.
                    </p>
                  </div>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={paymentData}
                        layout="vertical"
                        margin={{ left: 6, right: 20 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART.grid}
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          domain={[0, 60]}
                          tickFormatter={(v) => `${v}%`}
                          tick={{ fill: CHART.tick, fontSize: 11.5 }}
                          axisLine={{ stroke: CHART.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={142}
                          tick={{ fill: CHART.tickLight, fontSize: 11.5 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                          contentStyle={tooltipStyle}
                        />
                        <Bar dataKey="churnRate" radius={[0, 6, 6, 0]} maxBarSize={26}>
                          {paymentData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={
                                entry.churnRate >= 35
                                  ? CHART.rose
                                  : entry.churnRate >= 18
                                  ? CHART.amber
                                  : CHART.aqua
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-surface min-w-0 p-6">
                  <div className="mb-5">
                    <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                      Internet Service Analysis
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
                      Churn rate (%) by connectivity tier.
                    </p>
                  </div>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={internetData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART.grid}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: CHART.tickLight, fontSize: 12 }}
                          axisLine={{ stroke: CHART.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 60]}
                          tickFormatter={(v) => `${v}%`}
                          tick={{ fill: CHART.tick, fontSize: 11.5 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(val: number) => [`${val.toFixed(1)}%`, "Churn Rate"]}
                          contentStyle={tooltipStyle}
                        />
                        <Bar dataKey="churnRate" radius={[6, 6, 0, 0]} maxBarSize={68}>
                          {internetData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={
                                entry.churnRate >= 35
                                  ? CHART.rose
                                  : entry.churnRate >= 15
                                  ? CHART.softAqua
                                  : CHART.aqua
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Segment Insights Table + Model Summary Strip */}
              <div className="grid gap-5 lg:grid-cols-12">
                {segmentInsight && (
                  <section className="card-surface min-w-0 overflow-hidden lg:col-span-8">
                    <div className="flex flex-col gap-3 border-b border-white/[0.1] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#a0f0ec]/25 bg-[#62dde0]/[0.12] text-[#a0f0ec]">
                          <Database className="h-4 w-4" />
                        </div>
                        <div>
                          <h2 className="text-[14.5px] font-semibold text-[#f3fafa]">
                            Customer Segment Insights (SQLite)
                          </h2>
                          <p className="text-[12px] text-[#89a7ac]">
                            Verified query from{" "}
                            <code className="font-mono text-[11px] text-[#a0f0ec]">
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
                        {showSql ? "Hide SQL" : "View SQL"}
                      </button>
                    </div>

                    {showSql && (
                      <pre className="overflow-x-auto border-b border-white/[0.1] bg-[#041115]/70 px-6 py-4 font-mono text-[11.5px] leading-relaxed text-[#a0f0ec]">
                        {segmentInsight.query}
                      </pre>
                    )}

                    <div
                      tabIndex={0}
                      role="region"
                      aria-label="Top 5 high-risk customer segments"
                      className="responsive-table-wrapper"
                    >
                      <table className="responsive-table stack-mobile text-[13px]">
                        <thead>
                          <tr className="border-b border-white/[0.1] text-left text-[11px] font-semibold tracking-[0.07em] text-[#89a7ac] uppercase">
                            <th className="px-6 py-3">Contract</th>
                            <th className="px-6 py-3">Internet</th>
                            <th className="px-6 py-3 text-right">Customers</th>
                            <th className="px-6 py-3 text-right">Churn Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {segmentInsight.rows.map((row, idx) => {
                            const rate = Number(row.churn_rate_pct);
                            return (
                              <tr
                                key={idx}
                                className="transition-colors hover:bg-white/[0.04]"
                              >
                                <th
                                  scope="row"
                                  data-label="Contract"
                                  className="px-6 py-3 font-medium text-[#f3fafa]"
                                >
                                  {String(row.Contract)}
                                </th>
                                <td
                                  data-label="Internet"
                                  className="px-6 py-3 text-[#a4bfc3]"
                                >
                                  {String(row.InternetService)}
                                </td>
                                <td
                                  data-label="Customers"
                                  className="tabular-nums px-6 py-3 text-right text-[#d1e5e7]"
                                >
                                  {formatNumber(Number(row.customer_count))}
                                </td>
                                <td
                                  data-label="Churn Rate"
                                  className="tabular-nums px-6 py-3 text-right"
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

                {/* Model Performance Summary Card */}
                <div className="card-surface glass-card-aqua flex flex-col justify-between p-6 lg:col-span-4">
                  <div>
                    <Badge variant="aqua" className="mb-3">
                      Model Summary
                    </Badge>
                    <h2 className="text-[16px] font-semibold text-[#f3fafa]">
                      {bestModel.model}
                    </h2>
                    <p className="mt-1 text-[12.5px] text-[#9bb4b8]">
                      Selected by F1 Score across 3 classifiers on{" "}
                      {formatNumber(modelMetrics.datasetSummary.testSize)} test
                      customers.
                    </p>

                    <div className="mt-5 space-y-2.5">
                      {[
                        ["Accuracy", bestModel.accuracy],
                        ["Precision", bestModel.precision],
                        ["Recall", bestModel.recall],
                        ["F1 Score", bestModel.f1],
                        ["ROC-AUC", bestModel.rocAuc],
                      ].map(([label, val]) => (
                        <div
                          key={String(label)}
                          className="glass-inset flex items-center justify-between px-3.5 py-2 text-[12.5px]"
                        >
                          <span className="text-[#a4bfc3]">{label}</span>
                          <span className="tabular-nums font-mono font-semibold text-[#f3fafa]">
                            {formatRatioPct(Number(val), 2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    href="/model"
                    className="btn-secondary mt-5 w-full px-4 py-2.5 text-[12.5px]"
                  >
                    <span>Inspect Confusion Matrix &amp; ROC</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
