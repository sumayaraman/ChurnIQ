"use client";

import { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Play,
  Sparkles,
  Upload,
} from "lucide-react";
import { useCustomers } from "@/hooks/useCustomers";
import { predictChurn } from "@/lib/ml/predict";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/format";
import type {
  ContractOption,
  Gender,
  InternetAddonOption,
  InternetServiceOption,
  MultiLinesOption,
  PaymentMethodOption,
  PredictionInput,
  RiskLevel,
  YesNo,
} from "@/types/churn";

const REQUIRED_COLUMNS = [
  "customerID",
  "gender",
  "SeniorCitizen",
  "Partner",
  "Dependents",
  "tenure",
  "PhoneService",
  "MultipleLines",
  "InternetService",
  "OnlineSecurity",
  "OnlineBackup",
  "DeviceProtection",
  "TechSupport",
  "StreamingTV",
  "StreamingMovies",
  "Contract",
  "PaperlessBilling",
  "PaymentMethod",
  "MonthlyCharges",
  "TotalCharges",
];

interface ScoredRow {
  raw: Record<string, string>;
  prob: number;
  risk: RiskLevel;
  predChurn: YesNo;
}

interface QualityReport {
  rowCount: number;
  columnCount: number;
  missingRequired: string[];
  extraColumns: string[];
  hasChurnTarget: boolean;
  missingCells: number;
  blankTotalCharges: number;
  duplicateIds: number;
  numericStats: { col: string; min: number; mean: number; max: number }[];
}

function parseRowToInput(row: Record<string, string>): PredictionInput | null {
  const tenure = Number(row.tenure);
  const monthly = Number(row.MonthlyCharges);
  const totalRaw = String(row.TotalCharges ?? "").trim();
  const total = totalRaw === "" ? 0 : Number(totalRaw);
  if (Number.isNaN(tenure) || Number.isNaN(monthly) || Number.isNaN(total)) {
    return null;
  }
  return {
    gender: (row.gender === "Male" ? "Male" : "Female") as Gender,
    SeniorCitizen: Number(row.SeniorCitizen) === 1 ? 1 : 0,
    Partner: (row.Partner === "Yes" ? "Yes" : "No") as YesNo,
    Dependents: (row.Dependents === "Yes" ? "Yes" : "No") as YesNo,
    tenure,
    PhoneService: (row.PhoneService === "No" ? "No" : "Yes") as YesNo,
    MultipleLines: (row.MultipleLines || "No") as MultiLinesOption,
    InternetService: (row.InternetService || "DSL") as InternetServiceOption,
    OnlineSecurity: (row.OnlineSecurity || "No") as InternetAddonOption,
    OnlineBackup: (row.OnlineBackup || "No") as InternetAddonOption,
    DeviceProtection: (row.DeviceProtection || "No") as InternetAddonOption,
    TechSupport: (row.TechSupport || "No") as InternetAddonOption,
    StreamingTV: (row.StreamingTV || "No") as InternetAddonOption,
    StreamingMovies: (row.StreamingMovies || "No") as InternetAddonOption,
    Contract: (row.Contract || "Month-to-month") as ContractOption,
    PaperlessBilling: (row.PaperlessBilling === "Yes" ? "Yes" : "No") as YesNo,
    PaymentMethod: (row.PaymentMethod || "Electronic check") as PaymentMethodOption,
    MonthlyCharges: monthly,
    TotalCharges: total,
  };
}

function computeQuality(
  headers: string[],
  rows: Record<string, string>[]
): QualityReport {
  const missingRequired = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
  const extraColumns = headers.filter(
    (h) => !REQUIRED_COLUMNS.includes(h) && h !== "Churn"
  );
  const hasChurnTarget = headers.includes("Churn");

  let missingCells = 0;
  let blankTotalCharges = 0;
  const seenIds = new Set<string>();
  let duplicateIds = 0;

  for (const r of rows) {
    for (const h of headers) {
      const val = String(r[h] ?? "").trim();
      if (val === "") {
        missingCells++;
        if (h === "TotalCharges") blankTotalCharges++;
      }
    }
    const id = String(r.customerID ?? "").trim();
    if (id) {
      if (seenIds.has(id)) duplicateIds++;
      else seenIds.add(id);
    }
  }

  const numericStats = ["tenure", "MonthlyCharges", "TotalCharges"]
    .filter((col) => headers.includes(col))
    .map((col) => {
      const nums = rows
        .map((r) => {
          const s = String(r[col] ?? "").trim();
          return s === "" ? NaN : Number(s);
        })
        .filter((n) => !Number.isNaN(n));
      if (nums.length === 0) return { col, min: 0, mean: 0, max: 0 };
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      return { col, min, mean, max };
    });

  return {
    rowCount: rows.length,
    columnCount: headers.length,
    missingRequired,
    extraColumns,
    hasChurnTarget,
    missingCells,
    blankTotalCharges,
    duplicateIds,
    numericStats,
  };
}

export function DatasetClient() {
  const fileRef = useRef<HTMLInputElement>(null);
  const { customers } = useCustomers();

  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [scored, setScored] = useState<ScoredRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const report = useMemo(() => {
    if (headers.length === 0) return null;
    return computeQuality(headers, rows);
  }, [headers, rows]);

  const handleFile = (file: File) => {
    setError(null);
    setScored(null);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a valid .csv file.");
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          setError(`CSV parse error: ${results.errors[0].message}`);
          return;
        }
        const cols = results.meta.fields ?? [];
        setFileName(file.name);
        setHeaders(cols);
        setRows(results.data);
      },
      error: (err) => {
        setError(`Failed to read file: ${err.message}`);
      },
    });
  };

  const loadSampleDataset = () => {
    if (customers.length === 0) return;
    setError(null);
    setScored(null);
    const sampleRows = customers.slice(0, 250).map((c) => ({
      customerID: c.id,
      gender: c.gender,
      SeniorCitizen: String(c.senior),
      Partner: c.partner,
      Dependents: c.dependents,
      tenure: String(c.tenure),
      PhoneService: c.phone,
      MultipleLines: c.multiLines,
      InternetService: c.internet,
      OnlineSecurity: c.security,
      OnlineBackup: c.backup,
      DeviceProtection: c.protection,
      TechSupport: c.techSupport,
      StreamingTV: c.streamTV,
      StreamingMovies: c.streamMovies,
      Contract: c.contract,
      PaperlessBilling: c.paperless,
      PaymentMethod: c.payment,
      MonthlyCharges: String(c.monthly),
      TotalCharges: String(c.total),
      Churn: c.churn,
    }));
    setFileName("sample_ibm_telco_250_rows.csv");
    setHeaders([...REQUIRED_COLUMNS, "Churn"]);
    setRows(sampleRows);
  };

  const runBatchScoring = () => {
    if (!report || report.missingRequired.length > 0) return;
    const output: ScoredRow[] = [];
    for (const r of rows) {
      const inp = parseRowToInput(r);
      if (!inp) continue;
      const res = predictChurn(inp);
      output.push({
        raw: r,
        prob: res.probability,
        risk: res.riskLevel,
        predChurn: res.binaryPrediction === 1 ? "Yes" : "No",
      });
    }
    setScored(output);
  };

  const downloadResults = () => {
    if (!scored) return;
    const exportData = scored.map((s) => ({
      ...s.raw,
      churn_probability: s.prob.toFixed(4),
      risk_level: s.risk,
      predicted_churn: s.predChurn,
    }));
    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `churniq_scored_${fileName ?? "dataset.csv"}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const riskSummary = useMemo(() => {
    if (!scored) return null;
    const counts = { High: 0, Medium: 0, Low: 0 };
    for (const s of scored) counts[s.risk]++;
    return counts;
  }, [scored]);

  const previewColumns = headers.slice(0, 7);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dataset Explorer"
        description="Upload a Telco-compatible CSV file to validate schema integrity, inspect summary statistics, audit data quality, and run batch churn scoring."
        actions={
          <button
            type="button"
            disabled={customers.length === 0}
            onClick={loadSampleDataset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Load IBM Telco Sample (250 rows)
          </button>
        }
      />

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={`card-surface flex flex-col items-center justify-center border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragActive
            ? "border-indigo-500 bg-indigo-50/50"
            : "border-slate-300 bg-white"
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <Upload className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-sm font-semibold text-slate-900">
          Upload a customer CSV file
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          Drag and drop your file here, or browse from disk. All parsing and
          scoring happen locally in your browser — no customer data leaves your
          device.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Choose CSV File
          </button>
          {fileName && (
            <Badge variant="indigo">Loaded: {fileName}</Badge>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {report && (
        <>
          {/* Schema & Data Quality Cards */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="card-surface p-5 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Schema Validation
                </h2>
                {report.missingRequired.length === 0 ? (
                  <Badge variant="low">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Compatible
                  </Badge>
                ) : (
                  <Badge variant="high">
                    Missing {report.missingRequired.length} cols
                  </Badge>
                )}
              </div>

              <dl className="grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                <div>
                  <dt className="text-slate-500">Rows</dt>
                  <dd className="tabular-nums mt-0.5 text-base font-semibold text-slate-900">
                    {formatNumber(report.rowCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Columns</dt>
                  <dd className="tabular-nums mt-0.5 text-base font-semibold text-slate-900">
                    {report.columnCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Target Column</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                    {report.hasChurnTarget ? "Present" : "Unlabeled"}
                  </dd>
                </div>
              </dl>

              {report.missingRequired.length > 0 ? (
                <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <p className="font-semibold">Missing required columns:</p>
                  <p className="mt-1 font-mono text-[11px]">
                    {report.missingRequired.join(", ")}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-600">
                  All 20 IBM Telco input features detected. Ready for batch
                  churn scoring using the trained Logistic Regression model.
                </p>
              )}
            </div>

            <div className="card-surface p-5 lg:col-span-6">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Data Quality Audit
              </h2>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-slate-500">Missing Cells</p>
                  <p className="tabular-nums mt-1 text-lg font-semibold text-slate-900">
                    {report.missingCells}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-slate-500">Blank TotalCharges</p>
                  <p className="tabular-nums mt-1 text-lg font-semibold text-slate-900">
                    {report.blankTotalCharges}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Imputed to 0
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-slate-500">Duplicate IDs</p>
                  <p className="tabular-nums mt-1 text-lg font-semibold text-slate-900">
                    {report.duplicateIds}
                  </p>
                </div>
              </div>

              {report.numericStats.length > 0 && (
                <div className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 text-xs">
                  {report.numericStats.map((s) => (
                    <div
                      key={s.col}
                      className="flex items-center justify-between px-3 py-2"
                    >
                      <span className="font-mono font-medium text-slate-800">
                        {s.col}
                      </span>
                      <span className="tabular-nums text-slate-600">
                        min {s.min.toFixed(1)} · mean {s.mean.toFixed(1)} · max{" "}
                        {s.max.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Batch Scoring Controls */}
          {report.missingRequired.length === 0 && (
            <div className="card-surface flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Batch Churn Risk Scoring
                </h2>
                <p className="text-xs text-slate-500">
                  {scored && riskSummary
                    ? `Scored ${formatNumber(scored.length)} rows — ${riskSummary.High} High · ${riskSummary.Medium} Medium · ${riskSummary.Low} Low risk.`
                    : `Run the real trained model across all ${formatNumber(report.rowCount)} uploaded records.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={runBatchScoring}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  {scored ? "Re-score Dataset" : "Score All Rows"}
                </button>
                {scored && (
                  <button
                    type="button"
                    onClick={downloadResults}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Scored CSV
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Preview Table */}
          <div className="card-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Dataset Preview (First 12 Rows)
              </h2>
              <span className="text-xs text-slate-500">
                Showing {previewColumns.length} of {headers.length} columns
              </span>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Uploaded dataset preview"
              className="responsive-table-wrapper"
            >
              <table className="responsive-table text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-left font-semibold text-slate-500">
                    {previewColumns.map((col) => (
                      <th key={col} className="px-4 py-2.5 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                    {scored && (
                      <>
                        <th className="px-4 py-2.5 text-right whitespace-nowrap">
                          Churn Prob.
                        </th>
                        <th className="px-4 py-2.5 whitespace-nowrap">Risk</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.slice(0, 12).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      {previewColumns.map((col) => (
                        <td
                          key={col}
                          className="px-4 py-2.5 whitespace-nowrap text-slate-700"
                        >
                          {String(row[col] ?? "—")}
                        </td>
                      ))}
                      {scored && scored[idx] && (
                        <>
                          <td className="tabular-nums px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                            {(scored[idx].prob * 100).toFixed(1)}%
                          </td>
                          <td className="px-4 py-2.5">
                            <RiskBadge level={scored[idx].risk} />
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
