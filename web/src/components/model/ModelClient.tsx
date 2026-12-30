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
import { formatNumber, formatRatioPct } from "@/lib/format";
import type { ModelMetricsPayload } from "@/types/churn";

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #eaecf0",
  borderRadius: "10px",
  boxShadow: "0 10px 25px -8px rgba(16, 24, 40, 0.12)",
  fontSize: "12px",
  color: "#101828",
};

export function ModelClient({ metrics }: { metrics: ModelMetricsPayload }) {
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
      tone: "border-emerald-200/80 bg-emerald-50/70 text-emerald-900",
    },
    {
      label: "False Positive",
      tag: "FP",
      sub: "Pred Churn · Actual Stay",
      value: cm.fp,
      pct: totalTest ? (cm.fp / totalTest) * 100 : 0,
      tone: "border-amber-200/80 bg-amber-50/70 text-amber-900",
    },
    {
      label: "False Negative",
      tag: "FN",
      sub: "Pred Stay · Actual Churn",
      value: cm.fn,
      pct: totalTest ? (cm.fn / totalTest) * 100 : 0,
      tone: "border-rose-200/80 bg-rose-50/70 text-rose-900",
    },
    {
      label: "True Positive",
      tag: "TP",
      sub: "Pred Churn · Actual Churn",
      value: cm.tp,
      pct: totalTest ? (cm.tp / totalTest) * 100 : 0,
      tone: "border-[#d0d5dd] bg-[#f9fafb] text-[#101828]",
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Evaluation"
        title="Model Performance"
        description={`Verified hold-out evaluation on ${formatNumber(metrics.datasetSummary.testSize)} test customers (stratified 80/20 split, random_state=42) exported from model_comparison.csv.`}
        badge={
          <Badge variant="emerald">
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
            className={`card-surface p-5 ${
              kpi.highlight ? "border-emerald-200/80 bg-emerald-50/25" : ""
            }`}
          >
            <p className="text-[12px] font-medium text-[#667085]">{kpi.label}</p>
            <p
              className={`tabular-nums mt-2 text-[26px] font-semibold tracking-[-0.025em] ${
                kpi.highlight ? "text-emerald-800" : "text-[#101828]"
              }`}
            >
              {formatRatioPct(kpi.value)}
            </p>
            <p className="mt-1 text-[12px] text-[#667085]">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Model Comparison Table */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#eaecf0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#101828]">
              Model Comparison
            </h2>
            <p className="text-[12px] text-[#667085]">
              Source:{" "}
              <code className="font-mono text-[11px] text-[#344054]">
                models/model_comparison.csv
              </code>{" "}
              · click a row to switch the confusion matrix.
            </p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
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
              <tr className="border-b border-[#eaecf0] text-left text-[11px] font-semibold tracking-[0.06em] text-[#667085] uppercase">
                <th className="px-6 py-3.5">Model</th>
                <th className="px-6 py-3.5 text-right">Accuracy</th>
                <th className="px-6 py-3.5 text-right">Precision</th>
                <th className="px-6 py-3.5 text-right">Recall</th>
                <th className="px-6 py-3.5 text-right">F1 Score</th>
                <th className="px-6 py-3.5 text-right">ROC-AUC</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f4f7]">
              {metrics.models.map((row) => {
                const isSelected = selectedModel === row.model;
                return (
                  <tr
                    key={row.model}
                    onClick={() => setSelectedModel(row.model)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-emerald-50/55" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <th
                      scope="row"
                      data-label="Model"
                      className="px-6 py-4 font-semibold text-[#101828]"
                    >
                      {row.model}
                    </th>
                    <td
                      data-label="Accuracy"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#344054]"
                    >
                      {formatRatioPct(row.accuracy, 2)}
                    </td>
                    <td
                      data-label="Precision"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#344054]"
                    >
                      {formatRatioPct(row.precision, 2)}
                    </td>
                    <td
                      data-label="Recall"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] text-[#344054]"
                    >
                      {formatRatioPct(row.recall, 2)}
                    </td>
                    <td
                      data-label="F1 Score"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] font-semibold text-emerald-700"
                    >
                      {formatRatioPct(row.f1, 2)}
                    </td>
                    <td
                      data-label="ROC-AUC"
                      className="tabular-nums px-6 py-4 text-right font-mono text-[12.5px] font-semibold text-[#101828]"
                    >
                      {formatRatioPct(row.rocAuc, 2)}
                    </td>
                    <td data-label="Status" className="px-6 py-4 text-right">
                      {row.isBest ? (
                        <Badge variant="emerald">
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
        <div className="card-surface p-6 lg:col-span-5">
          <div className="mb-5 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#101828]">
                Confusion Matrix
              </h2>
              <p className="mt-0.5 text-[12px] text-[#667085]">
                {selectedModel} · n = {formatNumber(totalTest)}
              </p>
            </div>
            <select
              aria-label="Select model for confusion matrix"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="form-control px-2.5 py-1.5 text-[12px] font-medium"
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
                className={`rounded-xl border p-4 ${cell.tone}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold opacity-80">
                    {cell.label}
                  </p>
                  <span className="font-mono text-[10px] font-semibold opacity-65">
                    {cell.tag}
                  </span>
                </div>
                <p className="tabular-nums mt-2.5 text-[26px] font-semibold tracking-[-0.025em]">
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

        <div className="card-surface p-6 lg:col-span-7">
          <div className="mb-5">
            <h2 className="text-[15.5px] font-semibold text-[#101828]">
              ROC Curve Comparison
            </h2>
            <p className="mt-0.5 text-[12px] text-[#667085]">
              Logistic Regression achieves the strongest ranking separation
              (AUC = {metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)}).
            </p>
          </div>
          <div className="h-[295px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eaecf0" />
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#667085", fontSize: 11 }}
                  axisLine={{ stroke: "#eaecf0" }}
                />
                <YAxis
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#667085", fontSize: 11 }}
                  axisLine={{ stroke: "#eaecf0" }}
                />
                <Tooltip
                  formatter={(v: number, name: string) => [v.toFixed(3), name]}
                  labelFormatter={(l) => `FPR: ${Number(l).toFixed(3)}`}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <ReferenceLine
                  segment={[
                    { x: 0, y: 0 },
                    { x: 1, y: 1 },
                  ]}
                  stroke="#d0d5dd"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="lr"
                  name={`Logistic Regression (${metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)})`}
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="rf"
                  name={`Random Forest (${metrics.rocCurves["Random Forest"]?.auc.toFixed(3)})`}
                  stroke="#334155"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="dt"
                  name={`Decision Tree (${metrics.rocCurves["Decision Tree"]?.auc.toFixed(3)})`}
                  stroke="#cbd5e1"
                  strokeWidth={1.8}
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
          <h3 className="text-[14.5px] font-semibold text-[#101828]">
            Classification Report ({metrics.bestModelName})
          </h3>
          <div className="mt-4 divide-y divide-[#f2f4f7] overflow-hidden rounded-xl border border-[#eaecf0] text-[12.5px]">
            <div className="grid grid-cols-5 bg-[#f9fafb] px-4 py-2.5 text-[11px] font-semibold tracking-wide text-[#667085] uppercase">
              <span>Class</span>
              <span className="text-right">Precision</span>
              <span className="text-right">Recall</span>
              <span className="text-right">F1</span>
              <span className="text-right">Support</span>
            </div>
            <div className="grid grid-cols-5 px-4 py-3 tabular-nums">
              <span className="font-medium text-[#101828]">Retained (0)</span>
              <span className="text-right font-mono text-[#475467]">
                {formatRatioPct(metrics.classificationReport.noChurn.precision)}
              </span>
              <span className="text-right font-mono text-[#475467]">
                {formatRatioPct(metrics.classificationReport.noChurn.recall)}
              </span>
              <span className="text-right font-mono text-[#475467]">
                {formatRatioPct(metrics.classificationReport.noChurn.f1)}
              </span>
              <span className="text-right text-[#475467]">
                {formatNumber(metrics.classificationReport.noChurn.support)}
              </span>
            </div>
            <div className="grid grid-cols-5 px-4 py-3 tabular-nums">
              <span className="font-medium text-[#101828]">Churned (1)</span>
              <span className="text-right font-mono text-[#475467]">
                {formatRatioPct(metrics.classificationReport.churn.precision)}
              </span>
              <span className="text-right font-mono text-[#475467]">
                {formatRatioPct(metrics.classificationReport.churn.recall)}
              </span>
              <span className="text-right font-mono font-semibold text-emerald-700">
                {formatRatioPct(metrics.classificationReport.churn.f1)}
              </span>
              <span className="text-right text-[#475467]">
                {formatNumber(metrics.classificationReport.churn.support)}
              </span>
            </div>
          </div>
        </div>

        <div className="card-surface flex items-start gap-3.5 p-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-emerald-700">
            <Info className="h-4 w-4" />
          </div>
          <div className="space-y-2 text-[13px] leading-relaxed text-[#475467]">
            <h3 className="text-[14.5px] font-semibold text-[#101828]">
              Why F1 &amp; ROC-AUC drive model selection
            </h3>
            <p>
              With{" "}
              <strong className="font-semibold text-[#101828]">
                {metrics.datasetSummary.churnRatePct.toFixed(1)}%
              </strong>{" "}
              churn prevalence, predicting &ldquo;Retained&rdquo; for every
              customer would yield 73.5% accuracy while missing every churner.
            </p>
            <p>
              Logistic Regression outperformed both tree models on F1 (60.5%)
              and ROC-AUC (84.2%) while offering exact linear interpretability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
