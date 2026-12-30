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
        setFileName(file.name);
        setHeaders(results.meta.fields ?? []);
        setRows(results.data);
      },
      error: (err) => setError(`Failed to read file: ${err.message}`),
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
        eyebrow="Batch Scoring"
        title="Dataset"
        description="Upload a Telco-compatible CSV file to validate schema, audit data quality, run batch churn predictions, and export enriched results."
        actions={
          <button
            type="button"
            disabled={customers.length === 0}
            onClick={loadSampleDataset}
            className="btn-secondary px-4 py-2 text-[12.5px]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#62dde0]" />
            Load Sample (250 rows)
          </button>
        }
      />

      {/* Liquid Glass Dropzone */}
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
        className={`card-surface flex flex-col items-center justify-center border-2 border-dashed px-6 py-14 text-center transition-all ${
          dragActive
            ? "glass-card-aqua border-[#62dde0]/70"
            : "border-white/[0.2] hover:border-[#a0f0ec]/40"
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a0f0ec]/28 bg-[#62dde0]/[0.12] text-[#a0f0ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
          <Upload className="h-5 w-5" />
        </div>
        <h2 className="mt-5 text-[16px] font-semibold text-[#f3fafa]">
          Upload a customer CSV file
        </h2>
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#9bb4b8]">
          Drag and drop your file here or browse from disk. Parsing and batch
          scoring execute locally in your browser — no customer data leaves your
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
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-primary px-5 py-2.5 text-[13px]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Choose CSV File
          </button>
          {fileName && <Badge variant="aqua">{fileName}</Badge>}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-300/35 bg-rose-500/15 px-4 py-3 text-[13px] text-rose-100 backdrop-blur-xl"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {report && (
        <>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface p-6 lg:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#f3fafa]">
                  Schema Validation
                </h2>
                {report.missingRequired.length === 0 ? (
                  <Badge variant="aqua">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Compatible
                  </Badge>
                ) : (
                  <Badge variant="high">
                    Missing {report.missingRequired.length} cols
                  </Badge>
                )}
              </div>

              <dl className="glass-inset grid grid-cols-3 gap-3 p-4 text-[12px]">
                <div>
                  <dt className="text-[#89a7ac]">Rows</dt>
                  <dd className="tabular-nums mt-0.5 text-[20px] font-semibold text-[#f3fafa]">
                    {formatNumber(report.rowCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#89a7ac]">Columns</dt>
                  <dd className="tabular-nums mt-0.5 text-[20px] font-semibold text-[#f3fafa]">
                    {report.columnCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#89a7ac]">Target</dt>
                  <dd className="mt-1 text-[13.5px] font-semibold text-[#f3fafa]">
                    {report.hasChurnTarget ? "Present" : "Unlabeled"}
                  </dd>
                </div>
              </dl>

              {report.missingRequired.length > 0 ? (
                <div className="mt-4 rounded-xl border border-rose-300/35 bg-rose-500/15 p-3.5 text-[12px] text-rose-100">
                  <p className="font-semibold">Missing required columns:</p>
                  <p className="mt-1 font-mono text-[11px]">
                    {report.missingRequired.join(", ")}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-[12.5px] leading-relaxed text-[#9bb4b8]">
                  All 20 IBM Telco input columns validated. Ready for batch
                  churn scoring with the trained Logistic Regression model.
                </p>
              )}
            </div>

            <div className="card-surface p-6 lg:col-span-6">
              <h2 className="mb-4 text-[15px] font-semibold text-[#f3fafa]">
                Data Quality Audit
              </h2>
              <div className="grid grid-cols-3 gap-3 text-[12px]">
                <div className="glass-inset p-3.5">
                  <p className="text-[#89a7ac]">Missing Cells</p>
                  <p className="tabular-nums mt-1 text-[22px] font-semibold text-[#f3fafa]">
                    {report.missingCells}
                  </p>
                </div>
                <div className="glass-inset p-3.5">
                  <p className="text-[#89a7ac]">Blank Total</p>
                  <p className="tabular-nums mt-1 text-[22px] font-semibold text-[#f3fafa]">
                    {report.blankTotalCharges}
                  </p>
                  <p className="text-[10.5px] text-[#78989e]">Imputed → 0</p>
                </div>
                <div className="glass-inset p-3.5">
                  <p className="text-[#89a7ac]">Duplicate IDs</p>
                  <p className="tabular-nums mt-1 text-[22px] font-semibold text-[#f3fafa]">
                    {report.duplicateIds}
                  </p>
                </div>
              </div>

              {report.numericStats.length > 0 && (
                <div className="glass-inset mt-4 divide-y divide-white/[0.08] text-[12px]">
                  {report.numericStats.map((s) => (
                    <div
                      key={s.col}
                      className="flex items-center justify-between px-4 py-2.5"
                    >
                      <span className="font-mono font-medium text-[#f3fafa]">
                        {s.col}
                      </span>
                      <span className="tabular-nums text-[#9bb4b8]">
                        min {s.min.toFixed(1)} · mean {s.mean.toFixed(1)} · max{" "}
                        {s.max.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {report.missingRequired.length === 0 && (
            <div className="card-surface glass-card-aqua flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[15px] font-semibold text-[#f3fafa]">
                  Batch Churn Risk Scoring
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#a4bfc3]">
                  {scored && riskSummary
                    ? `Scored ${formatNumber(scored.length)} rows — ${riskSummary.High} High · ${riskSummary.Medium} Medium · ${riskSummary.Low} Low risk.`
                    : `Score all ${formatNumber(report.rowCount)} uploaded records using the trained Logistic Regression model.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={runBatchScoring}
                  className="btn-primary px-5 py-2.5 text-[12.5px]"
                >
                  <Play className="h-3.5 w-3.5" />
                  {scored ? "Re-score Dataset" : "Score All Rows"}
                </button>
                {scored && (
                  <button
                    type="button"
                    onClick={downloadResults}
                    className="btn-secondary px-4 py-2.5 text-[12.5px]"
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
            <div className="flex items-center justify-between border-b border-white/[0.1] px-6 py-4">
              <h2 className="text-[15px] font-semibold text-[#f3fafa]">
                Preview (First 12 Rows)
              </h2>
              <span className="text-[12px] text-[#89a7ac]">
                {previewColumns.length} of {headers.length} columns
              </span>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Uploaded dataset preview"
              className="responsive-table-wrapper"
            >
              <table className="responsive-table text-[12.5px]">
                <thead>
                  <tr className="border-b border-white/[0.1] text-left text-[11px] font-semibold tracking-wide text-[#89a7ac] uppercase">
                    {previewColumns.map((col) => (
                      <th key={col} className="px-4 py-3 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                    {scored && (
                      <>
                        <th className="px-4 py-3 text-right whitespace-nowrap">
                          Prob.
                        </th>
                        <th className="px-4 py-3 whitespace-nowrap">Risk</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {rows.slice(0, 12).map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.04]">
                      {previewColumns.map((col) => (
                        <td
                          key={col}
                          className="px-4 py-2.5 whitespace-nowrap text-[#c8dce0]"
                        >
                          {String(row[col] ?? "—")}
                        </td>
                      ))}
                      {scored && scored[idx] && (
                        <>
                          <td className="tabular-nums px-4 py-2.5 text-right font-mono font-semibold text-[#f3fafa]">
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
