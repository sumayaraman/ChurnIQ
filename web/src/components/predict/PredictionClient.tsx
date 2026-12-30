"use client";

import { useState } from "react";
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
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import type { PredictionInput, PredictionResult } from "@/types/churn";

const DEFAULT_INPUT: PredictionInput = {
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 6,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "No",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 85.5,
  TotalCharges: 513.0,
};

const PRESETS: { label: string; desc: string; data: PredictionInput }[] = [
  {
    label: "High-Risk Profile",
    desc: "New fiber MTM + e-check",
    data: DEFAULT_INPUT,
  },
  {
    label: "Medium-Risk Profile",
    desc: "18m DSL MTM + security",
    data: {
      gender: "Male",
      SeniorCitizen: 0,
      Partner: "Yes",
      Dependents: "No",
      tenure: 18,
      PhoneService: "Yes",
      MultipleLines: "No",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      OnlineBackup: "No",
      DeviceProtection: "No",
      TechSupport: "No",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "Month-to-month",
      PaperlessBilling: "Yes",
      PaymentMethod: "Mailed check",
      MonthlyCharges: 56.2,
      TotalCharges: 1011.6,
    },
  },
  {
    label: "Loyal Customer",
    desc: "60m two-year + auto-pay",
    data: {
      gender: "Female",
      SeniorCitizen: 0,
      Partner: "Yes",
      Dependents: "Yes",
      tenure: 60,
      PhoneService: "Yes",
      MultipleLines: "Yes",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      OnlineBackup: "Yes",
      DeviceProtection: "Yes",
      TechSupport: "Yes",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "Two year",
      PaperlessBilling: "No",
      PaymentMethod: "Credit card (automatic)",
      MonthlyCharges: 64.9,
      TotalCharges: 3894.0,
    },
  },
];

function ProbabilityGauge({
  probability,
  riskLevel,
}: {
  probability: number;
  riskLevel: PredictionResult["riskLevel"];
}) {
  const clamped = Math.max(0, Math.min(1, probability));
  const radius = 78;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);
  const strokeColor =
    riskLevel === "High"
      ? "#be123c"
      : riskLevel === "Medium"
      ? "#d97706"
      : "#0f766e";

  return (
    <div className="relative flex flex-col items-center">
      <svg
        width="210"
        height="118"
        viewBox="0 0 210 118"
        role="img"
        aria-label={`Predicted churn probability ${(clamped * 100).toFixed(1)} percent, ${riskLevel} risk`}
      >
        <path
          d="M 27 104 A 78 78 0 0 1 183 104"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 27 104 A 78 78 0 0 1 183 104"
          fill="none"
          stroke={strokeColor}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 450ms ease, stroke 250ms ease" }}
        />
        <text
          x="105"
          y="88"
          textAnchor="middle"
          className="fill-slate-900 text-[30px] font-semibold tabular-nums"
        >
          {(clamped * 100).toFixed(1)}%
        </text>
        <text
          x="105"
          y="108"
          textAnchor="middle"
          className="fill-slate-500 text-[11px] font-medium"
        >
          Churn Probability
        </text>
      </svg>
      <div className="mt-1 flex w-48 justify-between text-[10px] font-medium text-slate-400">
        <span>0%</span>
        <span>30%</span>
        <span>60%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

export function PredictionClient() {
  const [form, setForm] = useState<PredictionInput>(DEFAULT_INPUT);
  const [autoTotal, setAutoTotal] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const updateField = <K extends keyof PredictionInput>(
    key: K,
    value: PredictionInput[K]
  ) => {
    setForm((prev) => {
      const next: PredictionInput = { ...prev, [key]: value };

      // Keep dependent service fields valid for the trained encoding
      if (key === "PhoneService" && value === "No") {
        next.MultipleLines = "No phone service";
      } else if (
        key === "PhoneService" &&
        value === "Yes" &&
        prev.MultipleLines === "No phone service"
      ) {
        next.MultipleLines = "No";
      }

      if (key === "InternetService" && value === "No") {
        next.OnlineSecurity = "No internet service";
        next.OnlineBackup = "No internet service";
        next.DeviceProtection = "No internet service";
        next.TechSupport = "No internet service";
        next.StreamingTV = "No internet service";
        next.StreamingMovies = "No internet service";
      } else if (key === "InternetService" && value !== "No" && prev.InternetService === "No") {
        next.OnlineSecurity = "No";
        next.OnlineBackup = "No";
        next.DeviceProtection = "No";
        next.TechSupport = "No";
        next.StreamingTV = "No";
        next.StreamingMovies = "No";
      }

      if (autoTotal && (key === "tenure" || key === "MonthlyCharges")) {
        next.TotalCharges = Number(
          (Number(next.tenure) * Number(next.MonthlyCharges)).toFixed(2)
        );
      }

      return next;
    });
  };

  const applyPreset = (preset: PredictionInput) => {
    setForm(preset);
    setAutoTotal(false);
    setError(null);
    setFieldError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldError(null);

    if (form.tenure < 0 || form.tenure > 120) {
      setFieldError("Tenure must be between 0 and 120 months.");
      return;
    }
    if (form.MonthlyCharges < 0 || form.MonthlyCharges > 500) {
      setFieldError("Monthly charges must be between $0 and $500.");
      return;
    }
    if (form.TotalCharges < 0 || form.TotalCharges > 25000) {
      setFieldError("Total charges must be between $0 and $25,000.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || "Prediction request failed.");
      }
      setResult(payload as PredictionResult);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to calculate churn risk."
      );
    } finally {
      setLoading(false);
    }
  };

  const internetDisabled = form.InternetService === "No";
  const phoneDisabled = form.PhoneService === "No";

  const contribChartData = result
    ? result.contributions.slice(0, 8).map((c) => ({
        name: c.label.length > 22 ? `${c.label.slice(0, 20)}…` : c.label,
        fullLabel: c.label,
        value: c.contributionLogOdds,
        rawDisplay: c.rawDisplay,
      }))
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Churn Prediction"
        description="Score any subscriber profile using the exact trained Logistic Regression weights and StandardScaler pipeline exported from scikit-learn."
        badge={
          <Badge variant="low">
            <ShieldCheck className="h-3.5 w-3.5" />
            Real Trained Model
          </Badge>
        }
      />

      {/* Preset Selector */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-medium text-slate-500">
          Quick demo profiles:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p.data)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
          >
            <span className="font-semibold text-slate-800">{p.label}</span>
            <span className="ml-1.5 text-slate-500">· {p.desc}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="card-surface p-5 sm:p-6 lg:col-span-7"
        >
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Customer Attributes
              </h2>
              <p className="text-xs text-slate-500">
                Preserves exact feature encoding (30 inputs) from the original
                pipeline.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(DEFAULT_INPUT);
                setAutoTotal(true);
                setResult(null);
                setError(null);
                setFieldError(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {fieldError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fieldError}</span>
            </div>
          )}

          {/* Demographics */}
          <div className="space-y-5">
            <div>
              <h3 className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Demographics &amp; Account
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-gender"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Gender
                  </label>
                  <select
                    id="p-gender"
                    value={form.gender}
                    onChange={(e) =>
                      updateField("gender", e.target.value as PredictionInput["gender"])
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-senior"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Senior Citizen
                  </label>
                  <select
                    id="p-senior"
                    value={String(form.SeniorCitizen)}
                    onChange={(e) =>
                      updateField("SeniorCitizen", Number(e.target.value))
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-partner"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Partner
                  </label>
                  <select
                    id="p-partner"
                    value={form.Partner}
                    onChange={(e) =>
                      updateField("Partner", e.target.value as PredictionInput["Partner"])
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-dependents"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Dependents
                  </label>
                  <select
                    id="p-dependents"
                    value={form.Dependents}
                    onChange={(e) =>
                      updateField(
                        "Dependents",
                        e.target.value as PredictionInput["Dependents"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Services
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-phone"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Phone Service
                  </label>
                  <select
                    id="p-phone"
                    value={form.PhoneService}
                    onChange={(e) =>
                      updateField(
                        "PhoneService",
                        e.target.value as PredictionInput["PhoneService"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-internet"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Internet Service
                  </label>
                  <select
                    id="p-internet"
                    value={form.InternetService}
                    onChange={(e) =>
                      updateField(
                        "InternetService",
                        e.target.value as PredictionInput["InternetService"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No internet service</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-security"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Online Security
                  </label>
                  <select
                    id="p-security"
                    disabled={internetDisabled}
                    value={form.OnlineSecurity}
                    onChange={(e) =>
                      updateField(
                        "OnlineSecurity",
                        e.target.value as PredictionInput["OnlineSecurity"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    {internetDisabled ? (
                      <option value="No internet service">No internet service</option>
                    ) : (
                      <>
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-tech"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Tech Support
                  </label>
                  <select
                    id="p-tech"
                    disabled={internetDisabled}
                    value={form.TechSupport}
                    onChange={(e) =>
                      updateField(
                        "TechSupport",
                        e.target.value as PredictionInput["TechSupport"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    {internetDisabled ? (
                      <option value="No internet service">No internet service</option>
                    ) : (
                      <>
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Expandable additional model features */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 hover:text-indigo-800"
                >
                  {showAdvanced ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  {showAdvanced
                    ? "Hide additional service features"
                    : "Customize additional service features (5 more model inputs)"}
                </button>

                {showAdvanced && (
                  <div className="mt-3 grid gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="p-multi"
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        Multiple Lines
                      </label>
                      <select
                        id="p-multi"
                        disabled={phoneDisabled}
                        value={form.MultipleLines}
                        onChange={(e) =>
                          updateField(
                            "MultipleLines",
                            e.target.value as PredictionInput["MultipleLines"]
                          )
                        }
                        className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                      >
                        {phoneDisabled ? (
                          <option value="No phone service">No phone service</option>
                        ) : (
                          <>
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </>
                        )}
                      </select>
                    </div>

                    {(
                      [
                        ["OnlineBackup", "Online Backup"],
                        ["DeviceProtection", "Device Protection"],
                        ["StreamingTV", "Streaming TV"],
                        ["StreamingMovies", "Streaming Movies"],
                      ] as const
                    ).map(([fieldKey, label]) => (
                      <div key={fieldKey}>
                        <label
                          htmlFor={`p-${fieldKey}`}
                          className="mb-1 block text-xs font-medium text-slate-700"
                        >
                          {label}
                        </label>
                        <select
                          id={`p-${fieldKey}`}
                          disabled={internetDisabled}
                          value={form[fieldKey]}
                          onChange={(e) =>
                            updateField(
                              fieldKey,
                              e.target.value as PredictionInput["OnlineBackup"]
                            )
                          }
                          className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                        >
                          {internetDisabled ? (
                            <option value="No internet service">
                              No internet service
                            </option>
                          ) : (
                            <>
                              <option value="No">No</option>
                              <option value="Yes">Yes</option>
                            </>
                          )}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Contract & Billing */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Contract, Billing &amp; Tenure
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-contract"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Contract Type
                  </label>
                  <select
                    id="p-contract"
                    value={form.Contract}
                    onChange={(e) =>
                      updateField(
                        "Contract",
                        e.target.value as PredictionInput["Contract"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-payment"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Payment Method
                  </label>
                  <select
                    id="p-payment"
                    value={form.PaymentMethod}
                    onChange={(e) =>
                      updateField(
                        "PaymentMethod",
                        e.target.value as PredictionInput["PaymentMethod"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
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
                    htmlFor="p-paperless"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Paperless Billing
                  </label>
                  <select
                    id="p-paperless"
                    value={form.PaperlessBilling}
                    onChange={(e) =>
                      updateField(
                        "PaperlessBilling",
                        e.target.value as PredictionInput["PaperlessBilling"]
                      )
                    }
                    className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="p-tenure"
                      className="text-xs font-medium text-slate-700"
                    >
                      Tenure (months)
                    </label>
                    <span className="tabular-nums text-xs font-semibold text-indigo-700">
                      {form.tenure} mo
                    </span>
                  </div>
                  <input
                    id="p-tenure"
                    type="number"
                    min={0}
                    max={72}
                    required
                    value={form.tenure}
                    onChange={(e) => updateField("tenure", Number(e.target.value))}
                    className="form-control tabular-nums w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="p-monthly"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Monthly Charges ($)
                  </label>
                  <input
                    id="p-monthly"
                    type="number"
                    step="0.01"
                    min={0}
                    max={500}
                    required
                    value={form.MonthlyCharges}
                    onChange={(e) =>
                      updateField("MonthlyCharges", Number(e.target.value))
                    }
                    className="form-control tabular-nums w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="p-total"
                      className="text-xs font-medium text-slate-700"
                    >
                      Total Charges ($)
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-slate-500">
                      <input
                        type="checkbox"
                        checked={autoTotal}
                        onChange={(e) => setAutoTotal(e.target.checked)}
                        className="accent-indigo-600"
                      />
                      Auto
                    </label>
                  </div>
                  <input
                    id="p-total"
                    type="number"
                    step="0.01"
                    min={0}
                    max={25000}
                    required
                    value={form.TotalCharges}
                    onChange={(e) => {
                      setAutoTotal(false);
                      updateField("TotalCharges", Number(e.target.value));
                    }}
                    className="form-control tabular-nums w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scoring customer…
                </>
              ) : (
                <>
                  <Activity className="h-4 w-4" />
                  Predict Churn Risk
                </>
              )}
            </button>
          </div>
        </form>

        {/* Results Column */}
        <div className="space-y-5 lg:col-span-5">
          {error && (
            <div
              role="alert"
              className="card-surface flex items-start gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!result ? (
            <div className="card-surface flex min-h-[340px] flex-col items-center justify-center p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Activity className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                Ready to score customer risk
              </h2>
              <p className="mt-2 max-w-xs text-sm text-slate-600">
                Adjust any customer attribute or choose a demo preset, then click{" "}
                <strong className="font-medium text-slate-800">
                  Predict Churn Risk
                </strong>{" "}
                to run the trained Logistic Regression model.
              </p>
            </div>
          ) : (
            <div className="animate-fade-in space-y-5">
              {/* Probability Summary Card */}
              <div className="card-surface p-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Prediction Output
                  </span>
                  <RiskBadge level={result.riskLevel} />
                </div>

                <div className="flex justify-center py-2">
                  <ProbabilityGauge
                    probability={result.probability}
                    riskLevel={result.riskLevel}
                  />
                </div>

                <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 py-2.5 text-center text-xs">
                  <div>
                    <p className="text-slate-500">Model Class</p>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {result.binaryPrediction === 1 ? "Churn" : "Retain"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Log-Odds</p>
                    <p className="tabular-nums mt-0.5 font-mono font-semibold text-slate-900">
                      {result.logOdds >= 0 ? "+" : ""}
                      {result.logOdds.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Threshold</p>
                    <p className="tabular-nums mt-0.5 font-semibold text-slate-900">
                      50.0%
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  Risk bands: Low (&lt;30%), Medium (30–59.9%), High (≥60%).
                  Binary classification uses the original 0.50 threshold from{" "}
                  <code className="font-mono text-slate-700">
                    {result.modelName}
                  </code>
                  .
                </p>
              </div>

              {/* Feature Contribution Chart */}
              <div className="card-surface p-5">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Main Factors Driving This Prediction
                  </h3>
                  <p className="text-xs text-slate-500">
                    Exact log-odds contributions relative to the training-set
                    mean (red increases risk, teal reduces risk).
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={contribChartData}
                      layout="vertical"
                      margin={{ left: 8, right: 16 }}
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
                        width={126}
                        tick={{ fill: "#334155", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ReferenceLine x={0} stroke="#64748b" />
                      <Tooltip
                        formatter={(val: number) => [
                          `${val >= 0 ? "+" : ""}${val.toFixed(3)} log-odds`,
                          "Impact",
                        ]}
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="value" radius={[3, 3, 3, 3]}>
                        {contribChartData.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={entry.value >= 0 ? "#be123c" : "#0f766e"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-rose-50/60 p-3">
                    <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-rose-800 uppercase">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Pushes Risk Up
                    </p>
                    {result.topRiskDrivers.length === 0 ? (
                      <p className="text-xs text-slate-500">None significant</p>
                    ) : (
                      <ul className="space-y-1 text-xs text-slate-700">
                        {result.topRiskDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] text-rose-700">
                              +{d.contributionLogOdds.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-lg bg-teal-50/60 p-3">
                    <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-teal-800 uppercase">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      Lowers Risk
                    </p>
                    {result.topRetentionDrivers.length === 0 ? (
                      <p className="text-xs text-slate-500">None significant</p>
                    ) : (
                      <ul className="space-y-1 text-xs text-slate-700">
                        {result.topRetentionDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] text-teal-700">
                              {d.contributionLogOdds.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* Retention Actions */}
              <div className="card-surface p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    Suggested Retention Actions
                  </h3>
                </div>
                <div className="space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900">
                          {rec.title}
                        </p>
                        <Badge
                          variant={
                            rec.priority === "High"
                              ? "high"
                              : rec.priority === "Medium"
                              ? "medium"
                              : "low"
                          }
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {rec.action}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Why: {rec.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
