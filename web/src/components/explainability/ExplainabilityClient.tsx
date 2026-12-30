"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, Lightbulb, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatRatioPct } from "@/lib/format";
import type { ShapDataPayload } from "@/types/churn";

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #eaecf0",
  borderRadius: "10px",
  boxShadow: "0 10px 25px -8px rgba(16, 24, 40, 0.12)",
  fontSize: "12px",
  color: "#101828",
};

function SingleLineYAxisTick({
  x = 0,
  y = 0,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value: string };
}) {
  return (
    <text
      x={Number(x) - 6}
      y={Number(y)}
      dy={4}
      textAnchor="end"
      fill="#344054"
      fontSize={11}
    >
      {payload?.value ?? ""}
    </text>
  );
}

function valueToColor(normVal: number): string {
  if (normVal < 0.35) return "#3b82f6";
  if (normVal < 0.65) return "#94a3b8";
  return "#e11d48";
}

export function ExplainabilityClient({
  shapData,
}: {
  shapData: ShapDataPayload;
}) {
  const [viewMode, setViewMode] = useState<"interactive" | "original">(
    "interactive"
  );

  const globalTop = shapData.globalImportance.slice(0, 12).map((item) => ({
    name: item.label,
    value: item.meanAbsShap,
  }));

  const example = shapData.individualExample;
  const waterfallData = example.waterfall.map((w) => ({
    name: w.label,
    shapValue: w.shapValue,
  }));

  const allShapVals = shapData.summaryBeeswarm.flatMap((f) =>
    f.points.map((p) => p.shap)
  );
  const minShap = Math.min(...allShapVals, -0.25);
  const maxShap = Math.max(...allShapVals, 0.25);
  const span = maxShap - minShap || 1;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Interpretability"
        title="Explainable AI (SHAP)"
        description={`Verified feature attributions computed across ${shapData.sampleCount} test customers using ${shapData.backgroundCount} background samples.`}
        badge={
          <Badge variant="emerald">
            <Sparkles className="h-3.5 w-3.5" />
            Base prob: {formatRatioPct(shapData.baseValue)}
          </Badge>
        }
        actions={
          <div className="inline-flex rounded-lg border border-[#eaecf0] bg-[#f4f5f7] p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setViewMode("interactive")}
              className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                viewMode === "interactive"
                  ? "bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
                  : "text-[#667085] hover:text-[#101828]"
              }`}
            >
              Interactive
            </button>
            <button
              type="button"
              onClick={() => setViewMode("original")}
              className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                viewMode === "original"
                  ? "bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
                  : "text-[#667085] hover:text-[#101828]"
              }`}
            >
              Original PNGs
            </button>
          </div>
        }
      />

      {viewMode === "original" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-6">
            <h2 className="text-[15px] font-semibold text-[#101828]">
              Original Global SHAP Summary
            </h2>
            <p className="mt-0.5 mb-4 text-[12px] text-[#667085]">
              Saved directly by{" "}
              <code className="font-mono text-[11px] text-[#344054]">
                src/explainability.py
              </code>
            </p>
            <div className="overflow-hidden rounded-xl border border-[#eaecf0] bg-white p-3">
              <Image
                src="/images/shap_summary.png"
                alt="Global SHAP summary plot from original ChurnIQ project"
                width={900}
                height={620}
                className="h-auto w-full"
              />
            </div>
          </div>
          <div className="card-surface p-6">
            <h2 className="text-[15px] font-semibold text-[#101828]">
              Original Individual Waterfall
            </h2>
            <p className="mt-0.5 mb-4 text-[12px] text-[#667085]">
              Customer <span className="font-mono">{example.customerID}</span> (
              {formatRatioPct(example.predictedProb)} probability)
            </p>
            <div className="overflow-hidden rounded-xl border border-[#eaecf0] bg-white p-3">
              <Image
                src="/images/shap_individual_example.png"
                alt="Individual SHAP waterfall explanation from original ChurnIQ project"
                width={900}
                height={620}
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Global Importance Bar Chart */}
            <div className="card-surface min-w-0 p-6 lg:col-span-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold text-[#101828]">
                  Global Feature Importance
                </h2>
                <p className="mt-0.5 text-[12px] text-[#667085]">
                  Mean absolute SHAP impact across {shapData.sampleCount} test
                  customers.
                </p>
              </div>
              <div className="max-w-full overflow-x-auto">
                <div className="h-[390px] w-full min-w-[420px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={globalTop}
                      layout="vertical"
                      margin={{ left: 8, right: 20 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#eaecf0"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fill: "#667085", fontSize: 11 }}
                        axisLine={{ stroke: "#eaecf0" }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={176}
                        tick={<SingleLineYAxisTick />}
                        axisLine={false}
                        tickLine={false}
                      />
                    <Tooltip
                      formatter={(val: number) => [val.toFixed(4), "Mean |SHAP|"]}
                      contentStyle={TOOLTIP_STYLE}
                    />
                    <Bar dataKey="value" fill="#059669" radius={[0, 5, 5, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              </div>
            </div>

            {/* Beeswarm Distribution */}
            <div className="card-surface min-w-0 p-6 lg:col-span-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#101828]">
                    SHAP Summary Beeswarm
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#667085]">
                    Each dot is a test customer; color reflects feature value.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 text-[10.5px] font-medium text-[#667085]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    Low
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    Mid
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    High
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {shapData.summaryBeeswarm.map((feat) => {
                  const zeroPct = ((0 - minShap) / span) * 100;
                  return (
                    <div
                      key={feat.feature}
                      className="grid grid-cols-12 items-center gap-2.5"
                    >
                      <span
                        className="col-span-5 truncate text-[11.5px] font-medium text-[#344054]"
                        title={feat.label}
                      >
                        {feat.label}
                      </span>
                      <div className="relative col-span-7 h-6 rounded-md bg-[#f9fafb]">
                        <div
                          className="absolute top-0 bottom-0 w-px bg-[#d0d5dd]"
                          style={{ left: `${zeroPct}%` }}
                        />
                        {feat.points.map((pt, idx) => {
                          const leftPct = Math.max(
                            2,
                            Math.min(98, ((pt.shap - minShap) / span) * 100)
                          );
                          const topPct = 50 + pt.jitter * 100;
                          return (
                            <span
                              key={idx}
                              title={`${feat.label}: val=${pt.rawVal}, SHAP=${pt.shap > 0 ? "+" : ""}${pt.shap.toFixed(4)}`}
                              className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-75"
                              style={{
                                left: `${leftPct}%`,
                                top: `${topPct}%`,
                                backgroundColor: valueToColor(pt.normVal),
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                <div className="grid grid-cols-12 gap-2.5 pt-1 text-[10.5px] text-[#98a2b3]">
                  <span className="col-span-5" />
                  <div className="col-span-7 flex justify-between font-mono tabular-nums">
                    <span>{minShap.toFixed(2)}</span>
                    <span>0.00</span>
                    <span>+{maxShap.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Individual Waterfall */}
          <section className="card-surface min-w-0 p-6">
            <div className="mb-5 flex flex-col gap-3 border-b border-[#f2f4f7] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[15.5px] font-semibold text-[#101828]">
                  Individual Explanation · Customer{" "}
                  <span className="font-mono">{example.customerID}</span>
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#667085]">
                  Moved from baseline{" "}
                  <span className="font-semibold text-[#344054]">
                    {formatRatioPct(example.baseValue)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-rose-600">
                    {formatRatioPct(example.predictedProb)}
                  </span>
                  .
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="high">
                  Pred: {formatRatioPct(example.predictedProb)}
                </Badge>
                <Badge variant={example.actualChurn === "Yes" ? "high" : "low"}>
                  Actual: {example.actualChurn === "Yes" ? "Churned" : "Retained"}
                </Badge>
              </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4 text-[12.5px] sm:grid-cols-5">
              {[
                ["Contract", example.contract],
                ["Internet", example.internetService],
                ["Payment", example.paymentMethod.replace(" (automatic)", " (auto)")],
                ["Tenure", `${example.tenure} mo`],
                ["Monthly", formatCurrency(example.monthlyCharges)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[11px] text-[#667085]">{k}</p>
                  <p className="tabular-nums mt-0.5 font-semibold text-[#101828]">
                    {v}
                  </p>
                </div>
              ))}
            </div>

            <div className="max-w-full overflow-x-auto">
              <div className="h-[320px] w-full min-w-[460px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={waterfallData}
                  layout="vertical"
                  margin={{ left: 8, right: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#eaecf0"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#667085", fontSize: 11 }}
                    axisLine={{ stroke: "#eaecf0" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={176}
                    tick={<SingleLineYAxisTick />}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine x={0} stroke="#98a2b3" />
                  <Tooltip
                    formatter={(val: number) => [
                      `${val >= 0 ? "+" : ""}${val.toFixed(4)} prob. shift`,
                      "SHAP Impact",
                    ]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="shapValue" radius={[4, 4, 4, 4]}>
                    {waterfallData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.shapValue >= 0 ? "#e11d48" : "#10b981"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Insights & Limitations */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-7">
          <div className="mb-3.5 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-emerald-600" />
            <h2 className="text-[14.5px] font-semibold text-[#101828]">
              Verified Key Findings
            </h2>
          </div>
          <ul className="space-y-2.5 text-[13px] leading-relaxed text-[#475467]">
            <li>
              <strong className="font-semibold text-[#101828]">
                Month-to-month + fiber optic
              </strong>{" "}
              accounts carry a 54.6% churn rate (2,128 customers) — the highest
              concentration of churn risk.
            </li>
            <li>
              <strong className="font-semibold text-[#101828]">
                Contract upgrades cut churn sharply:
              </strong>{" "}
              42.7% (month-to-month) → 11.3% (one-year) → 2.8% (two-year).
            </li>
            <li>
              <strong className="font-semibold text-[#101828]">
                Electronic check billing
              </strong>{" "}
              churns at 45.3%, nearly triple automatic bank transfer or card
              payments (~15–17%).
            </li>
            <li>
              <strong className="font-semibold text-[#101828]">
                Tenure dominates SHAP impact:
              </strong>{" "}
              early-lifecycle onboarding during the first 6 months has the
              highest retention leverage.
            </li>
          </ul>
        </div>

        <div className="card-surface flex items-start gap-3 border-amber-200/70 bg-amber-50/35 p-6 lg:col-span-5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="space-y-2 text-[13px] leading-relaxed text-[#475467]">
            <h2 className="text-[14.5px] font-semibold text-[#101828]">
              Responsible AI Note
            </h2>
            <p>
              SHAP explains model behavior rather than real-world causal
              effects. Historical correlation does not prove causation.
            </p>
            <p>
              Probabilities support retention prioritization and should not be
              treated as guaranteed outcomes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
