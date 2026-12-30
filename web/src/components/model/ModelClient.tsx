"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, CheckCircle2, Info, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { GlassChartTooltipStyle } from "@/components/ui/GlassCard";
import { formatNumber, formatRatioPct } from "@/lib/format";
import type { ModelMetricsPayload } from "@/types/churn";

export function ModelClient({ metrics }: { metrics: ModelMetricsPayload }) {
  const tooltipStyle = GlassChartTooltipStyle();
  const [selectedModel, setSelectedModel] = useState<string>(
    metrics.bestModelName
  );

  const cm = metrics.confusionMatrices[selectedModel] ?? {
    tn: 0,
    fp: 0,
    fn: 0,
    tp: 0,
  };
  const totalTest = cm.tn + cm.fp + cm.fn + cm.tp;
  const bestModel = metrics.models.find((m) => m.isBest) ?? metrics.models[0];

  const rocChartData = useMemo(() => {
    const lr = metrics.rocCurves["Logistic Regression"]?.points ?? [];
    const dt = metrics.rocCurves["Decision Tree"]?.points ?? [];
    const rf = metrics.rocCurves["Random Forest"]?.points ?? [];
    return lr.map((pt, i) => ({
      fpr: pt.fpr,
      lr: pt.tpr,
      dt: dt[i]?.tpr ?? 0,
      rf: rf[i]?.tpr ?? 0,
    }));
  }, [metrics.rocCurves]);

  const cmCells = [
    {
      label: "True Negative",
      tag: "TN",
      sub: "Pred Stay · Actual Stay",
      value: cm.tn,
      pct: totalTest ? (cm.tn / totalTest) * 100 : 0,
      tone: "border-[#a0f0ec]/28 bg-[#62dde0]/[0.12] text-[#e6fbfa]",
    },
    {
      label: "False Positive",
      tag: "FP",
      sub: "Pred Churn · Actual Stay",
      value: cm.fp,
      pct: totalTest ? (cm.fp / totalTest) * 100 : 0,
      tone: "border-amber-300/28 bg-amber-400/[0.11] text-amber-100",
    },
    {
      label: "False Negative",
      tag: "FN",
      sub: "Pred Stay · Actual Churn",
      value: cm.fn,
      pct: totalTest ? (cm.fn / totalTest) * 100 : 0,
      tone: "border-rose-300/30 bg-rose-400/[0.13] text-rose-100",
    },
    {
      label: "True Positive",
      tag: "TP",
      sub: "Pred Churn · Actual Churn",
      value: cm.tp,
      pct: totalTest ? (cm.tp / totalTest) * 100 : 0,
      tone: "border-white/[0.18] bg-white/[0.08] text-[#f3fafa]",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Evaluation"
        title="Model Performance"
        description={`Verified hold-out evaluation on ${formatNumber(metrics.datasetSummary.testSize)} test customers (stratified 80/20 split, random_state=42) exported from model_comparison.csv.`}
        badge={
          <Badge variant="aqua">
            <Award className="h-3.5 w-3.5" />
            Best: {metrics.bestModelName}
          </Badge>
        }
      />

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Accuracy", value: bestModel.accuracy, note: "Overall correct", highlight: false },
          { label: "Precision", value: bestModel.precision, note: "Churn class", highlight: false },
          { label: "Recall", value: bestModel.recall, note: "Churn captured", highlight: false },
          { label: "F1 Score", value: bestModel.f1, note: "Selection metric", highlight: true },
          { label: "ROC-AUC", value: bestModel.rocAuc, note: "Ranking power", highlight: true },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`card-surface card-surface-hover p-5 ${
              kpi.highlight ? "glass-card-aqua" : ""
            }`}
          >
            <p className="text-[12px] font-medium text-[#9bb4b8]">{kpi.label}</p>
            <p className="tabular-nums mt-2.5 text-[27px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
              {formatRatioPct(kpi.value, 2)}
            </p>
            <p className="mt-1.5 text-[11.5px] text-[#89a7ac]">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Model Comparison Table */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.1] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
              Model Comparison
            </h2>
            <p className="text-[12px] text-[#89a7ac]">
              Source:{" "}
              <code className="font-mono text-[11px] text-[#a0f0ec]">
                models/model_comparison.csv
              </code>{" "}
              · click a row to inspect its confusion matrix.
            </p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="h-3.5 w-3.5 text-[#62dde0]" />
            Threshold = {metrics.decisionThreshold.toFixed(2)}
          </Badge>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Model comparison metrics"
          className="responsive-table-wrapper"
        >
          <table className="responsive-table stack-mobile text-[13.5px]">
            <thead>
              <tr className="border-b border-white/[0.1] text-left text-[11px] font-semibold tracking-[0.07em] text-[#89a7ac] uppercase">
                <th className="px-6 py-3.5">Model</th>
                <th className="px-6 py-3.5 text-right">Accuracy</th>
                <th className="px-6 py-3.5 text-right">Precision</th>
                <th className="px-6 py-3.5 text-right">Recall</th>
                <th className="px-6 py-3.5 text-right">F1 Score</th>
                <th className="px-6 py-3.5 text-right">ROC-AUC</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {metrics.models.map((row) => {
                const isSelected = selectedModel === row.model;
                return (
                  <tr
                    key={row.model}
                    onClick={() => setSelectedModel(row.model)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-[#62dde0]/[0.1]" : "hover:bg-white/[0.04]"
                    }`}
                  >
                    <th
                      scope="row"
                      data-label="Model"
                      className="px-6 py-4 font-semibold text-[#f3fafa]"
                    >
                      {row.model}
                    </th>
                    <td
                      data-label="Accuracy"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#d1e5e7]"
                    >
                      {formatRatioPct(row.accuracy, 2)}
                    </td>
                    <td
                      data-label="Precision"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#d1e5e7]"
                    >
                      {formatRatioPct(row.precision, 2)}
                    </td>
                    <td
                      data-label="Recall"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#d1e5e7]"
                    >
                      {formatRatioPct(row.recall, 2)}
                    </td>
                    <td
                      data-label="F1 Score"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] font-semibold text-[#a0f0ec]"
                    >
                      {formatRatioPct(row.f1, 2)}
                    </td>
                    <td
                      data-label="ROC-AUC"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] font-semibold text-[#f3fafa]"
                    >
                      {formatRatioPct(row.rocAuc, 2)}
                    </td>
                    <td data-label="Status" className="px-6 py-4 text-right">
                      {row.isBest ? (
                        <Badge variant="aqua">
                          <CheckCircle2 className="h-3 w-3" />
                          Deployed
                        </Badge>
                      ) : (
                        <Badge variant="neutral">Baseline</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Confusion Matrix & ROC */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-surface min-w-0 p-6 lg:col-span-5">
          <div className="mb-5 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
                Confusion Matrix
              </h2>
              <p className="mt-0.5 text-[12px] text-[#89a7ac]">
                {selectedModel} · n = {formatNumber(totalTest)}
              </p>
            </div>
            <select
              aria-label="Select model for confusion matrix"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="form-control px-2.5 py-1.5 text-[12px]"
            >
              {metrics.models.map((m) => (
                <option key={m.model} value={m.model}>
                  {m.model}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {cmCells.map((cell) => (
              <div
                key={cell.tag}
                className={`rounded-2xl border p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md ${cell.tone}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold opacity-85">
                    {cell.label}
                  </p>
                  <span className="font-mono text-[10px] font-semibold opacity-65">
                    {cell.tag}
                  </span>
                </div>
                <p className="tabular-nums mt-2.5 text-[27px] font-semibold tracking-[-0.03em]">
                  {formatNumber(cell.value)}
                </p>
                <p className="tabular-nums mt-0.5 text-[12px] opacity-80">
                  {cell.pct.toFixed(1)}% of test set
                </p>
                <p className="mt-1 text-[10.5px] opacity-70">{cell.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface min-w-0 p-6 lg:col-span-7">
          <div className="mb-5">
            <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
              ROC Curve Comparison
            </h2>
            <p className="mt-0.5 text-[12px] text-[#89a7ac]">
              Logistic Regression achieves the highest ranking separation (AUC ={" "}
              {metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)}).
            </p>
          </div>
          <div className="h-[295px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                />
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#89a7ac", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
                />
                <YAxis
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#89a7ac", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
                />
                <Tooltip
                  formatter={(v: number, name: string) => [v.toFixed(3), name]}
                  labelFormatter={(l) => `FPR: ${Number(l).toFixed(3)}`}
                  contentStyle={tooltipStyle}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <ReferenceLine
                  segment={[
                    { x: 0, y: 0 },
                    { x: 1, y: 1 },
                  ]}
                  stroke="rgba(255,255,255,0.22)"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="lr"
                  name={`Logistic Regression (${metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)})`}
                  stroke="#62dde0"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="rf"
                  name={`Random Forest (${metrics.rocCurves["Random Forest"]?.auc.toFixed(3)})`}
                  stroke="#a0f0ec"
                  strokeWidth={1.8}
                  strokeOpacity={0.6}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="dt"
                  name={`Decision Tree (${metrics.rocCurves["Decision Tree"]?.auc.toFixed(3)})`}
                  stroke="rgba(255,255,255,0.32)"
                  strokeWidth={1.6}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Classification Report & Rationale */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="text-[14.5px] font-semibold text-[#f3fafa]">
            Classification Report ({metrics.bestModelName})
          </h3>
          <div className="glass-inset mt-4 divide-y divide-white/[0.06] overflow-hidden text-[12.5px]">
            <div className="grid grid-cols-5 bg-white/[0.04] px-4 py-2.5 text-[10.5px] font-semibold tracking-wider text-[#89a7ac] uppercase">
              <span>Class</span>
              <span className="text-right">Precision</span>
              <span className="text-right">Recall</span>
              <span className="text-right">F1</span>
              <span className="text-right">Support</span>
            </div>
            <div className="grid grid-cols-5 px-4 py-3 tabular-nums">
              <span className="font-medium text-[#f3fafa]">Retained (0)</span>
              <span className="text-right font-mono text-[#c8dce0]">
                {formatRatioPct(metrics.classificationReport.noChurn.precision)}
              </span>
              <span className="text-right font-mono text-[#c8dce0]">
                {formatRatioPct(metrics.classificationReport.noChurn.recall)}
              </span>
              <span className="text-right font-mono text-[#c8dce0]">
                {formatRatioPct(metrics.classificationReport.noChurn.f1)}
              </span>
              <span className="text-right text-[#a4bfc3]">
                {formatNumber(metrics.classificationReport.noChurn.support)}
              </span>
            </div>
            <div className="grid grid-cols-5 px-4 py-3 tabular-nums">
              <span className="font-medium text-[#f3fafa]">Churned (1)</span>
              <span className="text-right font-mono text-[#c8dce0]">
                {formatRatioPct(metrics.classificationReport.churn.precision)}
              </span>
              <span className="text-right font-mono text-[#c8dce0]">
                {formatRatioPct(metrics.classificationReport.churn.recall)}
              </span>
              <span className="text-right font-mono font-semibold text-[#a0f0ec]">
                {formatRatioPct(metrics.classificationReport.churn.f1)}
              </span>
              <span className="text-right text-[#a4bfc3]">
                {formatNumber(metrics.classificationReport.churn.support)}
              </span>
            </div>
          </div>
        </div>

        <div className="card-surface flex items-start gap-3.5 p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#a0f0ec]/25 bg-[#62dde0]/[0.12] text-[#a0f0ec]">
            <Info className="h-4 w-4" />
          </div>
          <div className="space-y-2 text-[13px] leading-relaxed text-[#a4bfc3]">
            <h3 className="text-[14.5px] font-semibold text-[#f3fafa]">
              Why F1 &amp; ROC-AUC drive model selection
            </h3>
            <p>
              With{" "}
              <strong className="font-semibold text-[#f3fafa]">
                {metrics.datasetSummary.churnRatePct.toFixed(1)}%
              </strong>{" "}
              churn prevalence, predicting &ldquo;Retained&rdquo; for everyone
              gives 73.5% accuracy while catching zero churners.
            </p>
            <p>
              Logistic Regression outperformed Decision Tree and Random Forest
              on F1 (60.49%) and ROC-AUC (84.22%) with direct linear
              interpretability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
