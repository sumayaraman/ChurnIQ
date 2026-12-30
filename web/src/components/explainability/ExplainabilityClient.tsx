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
import { GlassChartTooltipStyle } from "@/components/ui/GlassCard";
import { formatCurrency, formatRatioPct } from "@/lib/format";
import type { ShapDataPayload } from "@/types/churn";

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
      fill="#c8dce0"
      fontSize={11}
    >
      {payload?.value ?? ""}
    </text>
  );
}

function valueToColor(normVal: number): string {
  if (normVal < 0.35) return "#62dde0";
  if (normVal < 0.65) return "#a7b8bd";
  return "#fb7185";
}

export function ExplainabilityClient({
  shapData,
}: {
  shapData: ShapDataPayload;
}) {
  const tooltipStyle = GlassChartTooltipStyle();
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Interpretability"
        title="Explainability (SHAP)"
        description={`Verified feature attributions computed across ${shapData.sampleCount} test customers using ${shapData.backgroundCount} background samples.`}
        badge={
          <Badge variant="aqua">
            <Sparkles className="h-3.5 w-3.5" />
            Base prob: {formatRatioPct(shapData.baseValue)}
          </Badge>
        }
        actions={
          <div className="glass-inset inline-flex rounded-full p-1 text-[12px]">
            <button
              type="button"
              onClick={() => setViewMode("interactive")}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-all ${
                viewMode === "interactive"
                  ? "glass-nav-active"
                  : "text-[#9bb4b8] hover:text-[#f3fafa]"
              }`}
            >
              Interactive
            </button>
            <button
              type="button"
              onClick={() => setViewMode("original")}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-all ${
                viewMode === "original"
                  ? "glass-nav-active"
                  : "text-[#9bb4b8] hover:text-[#f3fafa]"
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
            <h2 className="text-[15px] font-semibold text-[#f3fafa]">
              Original Global SHAP Summary
            </h2>
            <p className="mt-0.5 mb-4 text-[12px] text-[#89a7ac]">
              Saved directly by{" "}
              <code className="font-mono text-[11px] text-[#a0f0ec]">
                src/explainability.py
              </code>
            </p>
            <div className="overflow-hidden rounded-2xl border border-white/[0.14] bg-white p-3">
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
            <h2 className="text-[15px] font-semibold text-[#f3fafa]">
              Original Individual Waterfall
            </h2>
            <p className="mt-0.5 mb-4 text-[12px] text-[#89a7ac]">
              Customer <span className="font-mono">{example.customerID}</span> (
              {formatRatioPct(example.predictedProb)} probability)
            </p>
            <div className="overflow-hidden rounded-2xl border border-white/[0.14] bg-white p-3">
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
            {/* Global Importance */}
            <div className="card-surface min-w-0 p-6 lg:col-span-6">
              <div className="mb-5">
                <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                  Global Feature Importance
                </h2>
                <p className="mt-0.5 text-[12px] text-[#89a7ac]">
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
                        stroke="rgba(255,255,255,0.08)"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fill: "#89a7ac", fontSize: 11 }}
                        axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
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
                        contentStyle={tooltipStyle}
                      />
                      <Bar dataKey="value" fill="#62dde0" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Beeswarm Distribution */}
            <div className="card-surface min-w-0 p-6 lg:col-span-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                    SHAP Summary Beeswarm
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#89a7ac]">
                    Each dot is a test customer; color reflects feature value.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 text-[10.5px] font-medium text-[#9bb4b8]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#62dde0]" />
                    Low
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#a7b8bd]" />
                    Mid
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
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
                        className="col-span-5 truncate text-[11.5px] font-medium text-[#c8dce0]"
                        title={feat.label}
                      >
                        {feat.label}
                      </span>
                      <div className="relative col-span-7 h-6 rounded-lg border border-white/[0.06] bg-white/[0.035]">
                        <div
                          className="absolute top-0 bottom-0 w-px bg-white/25"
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
                              className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80"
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
                <div className="grid grid-cols-12 gap-2.5 pt-1 text-[10.5px] text-[#78989e]">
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
            <div className="mb-5 flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                  Individual Explanation · Customer{" "}
                  <span className="font-mono text-[#a0f0ec]">
                    {example.customerID}
                  </span>
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#9bb4b8]">
                  Moved from baseline{" "}
                  <span className="font-semibold text-[#f3fafa]">
                    {formatRatioPct(example.baseValue)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-rose-300">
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

            <div className="glass-inset mb-5 grid grid-cols-2 gap-3 p-4 text-[12.5px] sm:grid-cols-5">
              {[
                ["Contract", example.contract],
                ["Internet", example.internetService],
                ["Payment", example.paymentMethod.replace(" (automatic)", " (auto)")],
                ["Tenure", `${example.tenure} mo`],
                ["Monthly", formatCurrency(example.monthlyCharges)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[11px] text-[#78989e]">{k}</p>
                  <p className="tabular-nums mt-0.5 font-semibold text-[#f3fafa]">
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
                      stroke="rgba(255,255,255,0.08)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#89a7ac", fontSize: 11 }}
                      axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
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
                    <ReferenceLine x={0} stroke="rgba(255,255,255,0.3)" />
                    <Tooltip
                      formatter={(val: number) => [
                        `${val >= 0 ? "+" : ""}${val.toFixed(4)} prob. shift`,
                        "SHAP Impact",
                      ]}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="shapValue" radius={[4, 4, 4, 4]}>
                      {waterfallData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={entry.shapValue >= 0 ? "#fb7185" : "#62dde0"}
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

      {/* Insights & Responsible AI */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-7">
          <div className="mb-3.5 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-[#62dde0]" />
            <h2 className="text-[15px] font-semibold text-[#f3fafa]">
              Verified Key Findings
            </h2>
          </div>
          <ul className="space-y-2.5 text-[13px] leading-relaxed text-[#a4bfc3]">
            <li>
              <strong className="font-semibold text-[#f3fafa]">
                Month-to-month + fiber optic
              </strong>{" "}
              accounts carry a 54.6% churn rate (2,128 customers) — the highest
              concentration of churn risk.
            </li>
            <li>
              <strong className="font-semibold text-[#f3fafa]">
                Contract upgrades cut churn sharply:
              </strong>{" "}
              42.7% (month-to-month) → 11.3% (one-year) → 2.8% (two-year).
            </li>
            <li>
              <strong className="font-semibold text-[#f3fafa]">
                Electronic check billing
              </strong>{" "}
              churns at 45.3%, nearly triple automatic bank transfer or card
              payments (~15–17%).
            </li>
            <li>
              <strong className="font-semibold text-[#f3fafa]">
                Tenure dominates SHAP impact:
              </strong>{" "}
              early-lifecycle onboarding during the first 6 months has the
              highest retention leverage.
            </li>
          </ul>
        </div>

        <div className="card-surface flex items-start gap-3 border-amber-300/25 bg-amber-400/[0.06] p-6 lg:col-span-5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div className="space-y-2 text-[13px] leading-relaxed text-[#c8dce0]">
            <h2 className="text-[15px] font-semibold text-[#f3fafa]">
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
