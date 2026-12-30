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
      baseline: pt.fpr,
    }));
  }, [metrics.rocCurves]);

  const cmCells = [
    {
      label: "True Negative (TN)",
      sub: "Predicted Stay · Actual Stay",
      value: cm.tn,
      pct: totalTest ? (cm.tn / totalTest) * 100 : 0,
      tone: "bg-teal-50 border-teal-200 text-teal-900",
    },
    {
      label: "False Positive (FP)",
      sub: "Predicted Churn · Actual Stay",
      value: cm.fp,
      pct: totalTest ? (cm.fp / totalTest) * 100 : 0,
      tone: "bg-amber-50 border-amber-200 text-amber-900",
    },
    {
      label: "False Negative (FN)",
      sub: "Predicted Stay · Actual Churn",
      value: cm.fn,
      pct: totalTest ? (cm.fn / totalTest) * 100 : 0,
      tone: "bg-rose-50 border-rose-200 text-rose-900",
    },
    {
      label: "True Positive (TP)",
      sub: "Predicted Churn · Actual Churn",
      value: cm.tp,
      pct: totalTest ? (cm.tp / totalTest) * 100 : 0,
      tone: "bg-indigo-50 border-indigo-200 text-indigo-900",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Performance"
        description={`Verified hold-out test-set evaluation (${formatNumber(metrics.datasetSummary.testSize)} customers, stratified 80/20 split, random_state=42) exported directly from model_comparison.csv.`}
        badge={
          <Badge variant="indigo">
            <Award className="h-3.5 w-3.5" />
            Best by F1: {metrics.bestModelName}
          </Badge>
        }
      />

      {/* Top Selected Model KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Accuracy", value: bestModel.accuracy, note: "Overall correct" },
          { label: "Precision", value: bestModel.precision, note: "Churn class" },
          { label: "Recall", value: bestModel.recall, note: "Churn captured" },
          { label: "F1 Score", value: bestModel.f1, note: "Selection metric" },
          { label: "ROC-AUC", value: bestModel.rocAuc, note: "Ranking quality" },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-5">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              {kpi.label}
            </p>
            <p className="tabular-nums mt-2 text-2xl font-semibold text-slate-900">
              {formatRatioPct(kpi.value)}
            </p>
            <p className="mt-1 text-xs text-slate-500">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Model Comparison Table */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Model Comparison (Verified Test Set)
            </h2>
            <p className="text-xs text-slate-500">
              Source:{" "}
              <code className="font-mono text-[11px] text-slate-700">
                models/model_comparison.csv
              </code>{" "}
              — click any model row to inspect its confusion matrix.
            </p>
          </div>
          <Badge variant="low">
            <ShieldCheck className="h-3.5 w-3.5" />
            Threshold = {metrics.decisionThreshold.toFixed(2)}
          </Badge>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Model comparison metrics"
          className="responsive-table-wrapper"
        >
          <table className="responsive-table stack-mobile text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th className="px-5 py-3">Model</th>
                <th className="px-5 py-3 text-right">Accuracy</th>
                <th className="px-5 py-3 text-right">Precision</th>
                <th className="px-5 py-3 text-right">Recall</th>
                <th className="px-5 py-3 text-right">F1 Score</th>
                <th className="px-5 py-3 text-right">ROC-AUC</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.models.map((row) => {
                const isSelected = selectedModel === row.model;
                return (
                  <tr
                    key={row.model}
                    onClick={() => setSelectedModel(row.model)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-indigo-50/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <th
                      scope="row"
                      data-label="Model"
                      className="px-5 py-3.5 font-semibold text-slate-900"
                    >
                      {row.model}
                    </th>
                    <td
                      data-label="Accuracy"
                      className="tabular-nums px-5 py-3.5 text-right font-mono text-xs text-slate-800"
                    >
                      {formatRatioPct(row.accuracy, 2)}
                    </td>
                    <td
                      data-label="Precision"
                      className="tabular-nums px-5 py-3.5 text-right font-mono text-xs text-slate-800"
                    >
                      {formatRatioPct(row.precision, 2)}
                    </td>
                    <td
                      data-label="Recall"
                      className="tabular-nums px-5 py-3.5 text-right font-mono text-xs text-slate-800"
                    >
                      {formatRatioPct(row.recall, 2)}
                    </td>
                    <td
                      data-label="F1 Score"
                      className="tabular-nums px-5 py-3.5 text-right font-mono text-xs font-semibold text-indigo-700"
                    >
                      {formatRatioPct(row.f1, 2)}
                    </td>
                    <td
                      data-label="ROC-AUC"
                      className="tabular-nums px-5 py-3.5 text-right font-mono text-xs font-semibold text-slate-900"
                    >
                      {formatRatioPct(row.rocAuc, 2)}
                    </td>
                    <td data-label="Status" className="px-5 py-3.5 text-right">
                      {row.isBest ? (
                        <Badge variant="indigo">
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

      {/* Confusion Matrix & ROC Curve */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-surface p-5 lg:col-span-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Confusion Matrix
              </h2>
              <p className="text-xs text-slate-500">
                {selectedModel} · n = {formatNumber(totalTest)} test customers
              </p>
            </div>
            <select
              aria-label="Select model for confusion matrix"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              {metrics.models.map((m) => (
                <option key={m.model} value={m.model}>
                  {m.model}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {cmCells.map((cell) => (
              <div
                key={cell.label}
                className={`rounded-xl border p-4 ${cell.tone}`}
              >
                <p className="text-[11px] font-semibold uppercase opacity-80">
                  {cell.label}
                </p>
                <p className="tabular-nums mt-2 text-2xl font-semibold">
                  {formatNumber(cell.value)}
                </p>
                <p className="tabular-nums mt-1 text-xs opacity-75">
                  {cell.pct.toFixed(1)}% of test set
                </p>
                <p className="mt-1 text-[11px] opacity-70">{cell.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              ROC Curve Comparison
            </h2>
            <p className="text-xs text-slate-500">
              Logistic Regression achieves the highest ranking separation across
              thresholds (AUC ={" "}
              {metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)}).
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  label={{
                    value: "False Positive Rate",
                    position: "insideBottom",
                    offset: -4,
                    fill: "#64748b",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  label={{
                    value: "True Positive Rate",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#64748b",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  formatter={(v: number, name: string) => [v.toFixed(3), name]}
                  labelFormatter={(l) => `FPR: ${Number(l).toFixed(3)}`}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <ReferenceLine
                  segment={[
                    { x: 0, y: 0 },
                    { x: 1, y: 1 },
                  ]}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="lr"
                  name={`Logistic Regression (${metrics.rocCurves["Logistic Regression"]?.auc.toFixed(3)})`}
                  stroke="#4338ca"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="rf"
                  name={`Random Forest (${metrics.rocCurves["Random Forest"]?.auc.toFixed(3)})`}
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="dt"
                  name={`Decision Tree (${metrics.rocCurves["Decision Tree"]?.auc.toFixed(3)})`}
                  stroke="#94a3b8"
                  strokeWidth={1.8}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Why Logistic Regression Won + Class Balance Note */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Per-Class Classification Report ({metrics.bestModelName})
          </h3>
          <div className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 text-xs">
            <div className="grid grid-cols-5 bg-slate-50 px-3 py-2 font-semibold text-slate-500">
              <span>Class</span>
              <span className="text-right">Precision</span>
              <span className="text-right">Recall</span>
              <span className="text-right">F1</span>
              <span className="text-right">Support</span>
            </div>
            <div className="grid grid-cols-5 px-3 py-2.5 tabular-nums">
              <span className="font-medium text-slate-900">Retained (0)</span>
              <span className="text-right font-mono">
                {formatRatioPct(metrics.classificationReport.noChurn.precision)}
              </span>
              <span className="text-right font-mono">
                {formatRatioPct(metrics.classificationReport.noChurn.recall)}
              </span>
              <span className="text-right font-mono">
                {formatRatioPct(metrics.classificationReport.noChurn.f1)}
              </span>
              <span className="text-right">
                {formatNumber(metrics.classificationReport.noChurn.support)}
              </span>
            </div>
            <div className="grid grid-cols-5 px-3 py-2.5 tabular-nums">
              <span className="font-medium text-slate-900">Churned (1)</span>
              <span className="text-right font-mono">
                {formatRatioPct(metrics.classificationReport.churn.precision)}
              </span>
              <span className="text-right font-mono">
                {formatRatioPct(metrics.classificationReport.churn.recall)}
              </span>
              <span className="text-right font-mono font-semibold text-indigo-700">
                {formatRatioPct(metrics.classificationReport.churn.f1)}
              </span>
              <span className="text-right">
                {formatNumber(metrics.classificationReport.churn.support)}
              </span>
            </div>
          </div>
        </div>

        <div className="card-surface flex items-start gap-3 p-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
            <Info className="h-4 w-4" />
          </div>
          <div className="space-y-1.5 text-xs leading-relaxed text-slate-600">
            <h3 className="text-sm font-semibold text-slate-900">
              Why F1-score &amp; ROC-AUC matter more than Accuracy
            </h3>
            <p>
              Because only{" "}
              <strong className="text-slate-900">
                {metrics.datasetSummary.churnRatePct.toFixed(1)}%
              </strong>{" "}
              of customers churn, a naive classifier predicting &ldquo;Stay&rdquo;
              for everyone would score 73.5% accuracy while catching zero churn.
            </p>
            <p>
              Logistic Regression outperformed Decision Tree and Random Forest
              on both F1 (60.5%) and ROC-AUC (84.2%) — demonstrating that
              well-regularized linear models often beat complex tree ensembles on
              smaller, structured tabular datasets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
