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

function valueToColor(normVal: number): string {
  // Smooth indigo-blue (low) to crimson-rose (high) matching SHAP convention
  if (normVal < 0.35) return "#3b82f6";
  if (normVal < 0.65) return "#7c3aed";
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
    name: item.label.length > 26 ? `${item.label.slice(0, 24)}…` : item.label,
    fullLabel: item.label,
    value: item.meanAbsShap,
    direction: item.direction,
    coef: item.coefficient,
  }));

  const example = shapData.individualExample;
  const waterfallData = example.waterfall.map((w) => ({
    name: w.label.length > 24 ? `${w.label.slice(0, 22)}…` : w.label,
    fullLabel: w.label,
    shapValue: w.shapValue,
    encodedValue: w.encodedValue,
  }));

  // Compute global x range for beeswarm plot
  const allShapVals = shapData.summaryBeeswarm.flatMap((f) =>
    f.points.map((p) => p.shap)
  );
  const minShap = Math.min(...allShapVals, -0.25);
  const maxShap = Math.max(...allShapVals, 0.25);
  const span = maxShap - minShap || 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explainable AI (SHAP)"
        description={`Understand why the model flags churn risk using verified SHAP attributions computed on ${shapData.sampleCount} test customers (${shapData.backgroundCount} background samples).`}
        badge={
          <Badge variant="indigo">
            <Sparkles className="h-3.5 w-3.5" />
            Base prob: {formatRatioPct(shapData.baseValue)}
          </Badge>
        }
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("interactive")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                viewMode === "interactive"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Interactive Charts
            </button>
            <button
              type="button"
              onClick={() => setViewMode("original")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                viewMode === "original"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Original SHAP PNGs
            </button>
          </div>
        }
      />

      {viewMode === "original" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Original Global SHAP Summary Plot
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Unmodified output saved by{" "}
              <code className="font-mono text-[11px]">src/explainability.py</code>
            </p>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
              <Image
                src="/images/shap_summary.png"
                alt="Global SHAP summary plot from original ChurnIQ project"
                width={900}
                height={620}
                className="h-auto w-full"
              />
            </div>
          </div>
          <div className="card-surface p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Original Individual Waterfall Explanation
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Customer <span className="font-mono">{example.customerID}</span> (
              {formatRatioPct(example.predictedProb)} churn probability)
            </p>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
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
          {/* Global Importance Bar Chart */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="card-surface p-5 lg:col-span-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Global Feature Importance (Mean |SHAP|)
                </h2>
                <p className="text-xs text-slate-500">
                  Average absolute impact on predicted churn probability across{" "}
                  {shapData.sampleCount} test accounts.
                </p>
              </div>
              <div className="h-[390px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={globalTop}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={{ stroke: "#cbd5e1" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={155}
                      tick={{ fill: "#334155", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [val.toFixed(4), "Mean |SHAP|"]}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="value" fill="#4338ca" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Interactive Beeswarm Summary Plot */}
            <div className="card-surface p-5 lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    SHAP Summary Beeswarm
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each dot is a test customer; color shows low vs. high feature
                    value.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    Low
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-violet-600" />
                    Mid
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-600" />
                    High
                  </span>
                </div>
              </div>

              <div className="relative space-y-2.5 pt-2">
                {shapData.summaryBeeswarm.map((feat) => {
                  const zeroPct = ((0 - minShap) / span) * 100;
                  return (
                    <div
                      key={feat.feature}
                      className="grid grid-cols-12 items-center gap-2"
                    >
                      <span
                        className="col-span-5 truncate text-[11px] font-medium text-slate-700"
                        title={feat.label}
                      >
                        {feat.label}
                      </span>
                      <div className="relative col-span-7 h-6 rounded bg-slate-50/80">
                        <div
                          className="absolute top-0 bottom-0 w-px bg-slate-300"
                          style={{ left: `${zeroPct}%` }}
                        />
                        {feat.points.map((pt, idx) => {
                          const leftPct = Math.max(
                            1,
                            Math.min(99, ((pt.shap - minShap) / span) * 100)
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
                <div className="grid grid-cols-12 gap-2 pt-1 text-[10px] text-slate-400">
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

          {/* Individual High-Risk Example */}
          <section className="card-surface p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Individual Prediction Explanation (Customer{" "}
                  <span className="font-mono">{example.customerID}</span>)
                </h2>
                <p className="text-xs text-slate-500">
                  First high-risk test customer flagged by{" "}
                  <code className="font-mono text-[11px]">
                    src/explainability.py
                  </code>{" "}
                  — moved from baseline{" "}
                  <span className="font-semibold text-slate-700">
                    {formatRatioPct(example.baseValue)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-rose-700">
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

            <div className="mb-5 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3.5 text-xs sm:grid-cols-5">
              <div>
                <p className="text-slate-500">Contract</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {example.contract}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Internet</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {example.internetService}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Payment</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {example.paymentMethod.replace(" (automatic)", " (auto)")}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Tenure</p>
                <p className="tabular-nums mt-0.5 font-semibold text-slate-900">
                  {example.tenure} mo
                </p>
              </div>
              <div>
                <p className="text-slate-500">Monthly Charges</p>
                <p className="tabular-nums mt-0.5 font-semibold text-slate-900">
                  {formatCurrency(example.monthlyCharges)}
                </p>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={waterfallData}
                  layout="vertical"
                  margin={{ left: 12, right: 24 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={{ stroke: "#cbd5e1" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={158}
                    tick={{ fill: "#334155", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine x={0} stroke="#64748b" />
                  <Tooltip
                    formatter={(val: number) => [
                      `${val >= 0 ? "+" : ""}${val.toFixed(4)} prob. shift`,
                      "SHAP Impact",
                    ]}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="shapValue" radius={[3, 3, 3, 3]}>
                    {waterfallData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.shapValue >= 0 ? "#be123c" : "#0f766e"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}

      {/* Business Recommendations & Limitations */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-surface p-5 lg:col-span-7">
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Verified Business Insights
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li>
              <strong className="text-slate-900">
                Prioritize new, month-to-month fiber-optic accounts:
              </strong>{" "}
              This segment carries a 54.6% churn rate across 2,128 customers —
              the largest high-risk cohort in the dataset.
            </li>
            <li>
              <strong className="text-slate-900">
                Incentivize contract length upgrades:
              </strong>{" "}
              Churn falls sharply from 42.7% (month-to-month) to 11.3% (one-year)
              and 2.8% (two-year).
            </li>
            <li>
              <strong className="text-slate-900">
                Reduce electronic check billing friction:
              </strong>{" "}
              Electronic check users churn at 45.3%, nearly triple automatic
              payment methods (~15–17%).
            </li>
            <li>
              <strong className="text-slate-900">
                Focus onboarding in the first 6 months:
              </strong>{" "}
              SHAP confirms <code className="font-mono">tenure</code> is the
              strongest predictor of churn overall.
            </li>
          </ul>
        </div>

        <div className="card-surface flex items-start gap-3 border-amber-200/80 bg-amber-50/40 p-5 lg:col-span-5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            <h2 className="text-sm font-semibold text-slate-900">
              Responsible AI &amp; Limitations
            </h2>
            <p>
              SHAP explains how the trained model arrives at its predictions —
              not real-world causal mechanisms. Correlation in historical telco
              records does not establish causation.
            </p>
            <p>
              Predicted probabilities represent decision-support signals, not
              guarantees, and should complement human retention strategy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
