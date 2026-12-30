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

const PRESETS: { id: string; label: string; desc: string; data: PredictionInput }[] = [
  {
    id: "high",
    label: "High-Risk Profile",
    desc: "New fiber · MTM · e-check",
    data: DEFAULT_INPUT,
  },
  {
    id: "medium",
    label: "Medium-Risk Profile",
    desc: "18m DSL · MTM · security",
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
    id: "low",
    label: "Loyal Customer",
    desc: "60m two-year · auto-pay",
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

function ProbabilityGauge({
  probability,
  riskLevel,
}: {
  probability: number;
  riskLevel: PredictionResult["riskLevel"];
}) {
  const clamped = Math.max(0, Math.min(1, probability));
  const radius = 82;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);
  const strokeColor =
    riskLevel === "High"
      ? "#e11d48"
      : riskLevel === "Medium"
      ? "#d97706"
      : "#059669";

  return (
    <div className="relative flex flex-col items-center">
      <svg
        width="224"
        height="126"
        viewBox="0 0 224 126"
        role="img"
        aria-label={`Predicted churn probability ${(clamped * 100).toFixed(1)} percent, ${riskLevel} risk`}
      >
        <path
          d="M 30 110 A 82 82 0 0 1 194 110"
          fill="none"
          stroke="#f2f4f7"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 30 110 A 82 82 0 0 1 194 110"
          fill="none"
          stroke={strokeColor}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease" }}
        />
        <text
          x="112"
          y="91"
          textAnchor="middle"
          className="fill-[#101828] text-[32px] font-semibold tracking-[-0.03em] tabular-nums"
        >
          {(clamped * 100).toFixed(1)}%
        </text>
        <text
          x="112"
          y="112"
          textAnchor="middle"
          className="fill-[#667085] text-[11px] font-medium"
        >
          Predicted Churn Risk
        </text>
      </svg>
      <div className="mt-0.5 flex w-[184px] justify-between text-[10px] font-medium text-[#98a2b3] tabular-nums">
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
  const [activePreset, setActivePreset] = useState<string | null>("high");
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
    setActivePreset(null);
    setForm((prev) => {
      const next: PredictionInput = { ...prev, [key]: value };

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
      } else if (
        key === "InternetService" &&
        value !== "No" &&
        prev.InternetService === "No"
      ) {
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

  const applyPreset = (id: string, preset: PredictionInput) => {
    setForm(preset);
    setActivePreset(id);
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
        name: c.label,
        value: c.contributionLogOdds,
      }))
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inference"
        title="Customer Churn Prediction"
        description="Evaluate any subscriber profile using the exact trained Logistic Regression weights and StandardScaler pipeline exported from scikit-learn."
        badge={
          <Badge variant="emerald">
            <ShieldCheck className="h-3.5 w-3.5" />
            Real Trained Model
          </Badge>
        }
      />

      {/* Preset Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[12px] font-medium text-[#667085]">
          Sample profiles:
        </span>
        {PRESETS.map((p) => {
          const isActive = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id, p.data)}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] transition-colors ${
                isActive
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-[#eaecf0] bg-white text-[#475467] hover:border-[#d0d5dd] hover:text-[#101828]"
              }`}
            >
              <span className="font-semibold">{p.label}</span>
              <span className="ml-1.5 opacity-75">· {p.desc}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="card-surface p-6 lg:col-span-7"
        >
          <div className="mb-6 flex items-center justify-between border-b border-[#f2f4f7] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#101828]">
                Customer Profile Inputs
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#667085]">
                Preserves exact 30-feature encoding from the original model.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(DEFAULT_INPUT);
                setActivePreset("high");
                setAutoTotal(true);
                setResult(null);
                setError(null);
                setFieldError(null);
              }}
              className="btn-secondary px-2.5 py-1.5 text-[12px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {fieldError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fieldError}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Demographics */}
            <div>
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                Demographics &amp; Household
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-gender"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
                  >
                    Gender
                  </label>
                  <select
                    id="p-gender"
                    value={form.gender}
                    onChange={(e) =>
                      updateField("gender", e.target.value as PredictionInput["gender"])
                    }
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-senior"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
                  >
                    Senior Citizen
                  </label>
                  <select
                    id="p-senior"
                    value={String(form.SeniorCitizen)}
                    onChange={(e) =>
                      updateField("SeniorCitizen", Number(e.target.value))
                    }
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-partner"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
                  >
                    Partner
                  </label>
                  <select
                    id="p-partner"
                    value={form.Partner}
                    onChange={(e) =>
                      updateField("Partner", e.target.value as PredictionInput["Partner"])
                    }
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-dependents"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="border-t border-[#f2f4f7] pt-6">
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                Subscribed Services
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-phone"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-internet"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No internet service</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-security"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px] disabled:bg-[#f4f5f7] disabled:text-[#98a2b3]"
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
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px] disabled:bg-[#f4f5f7] disabled:text-[#98a2b3]"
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

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-700 hover:text-emerald-800"
                >
                  {showAdvanced ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  {showAdvanced
                    ? "Hide additional service features"
                    : "Show 5 additional model features"}
                </button>

                {showAdvanced && (
                  <div className="mt-3 grid gap-4 rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="p-multi"
                        className="mb-1.5 block text-[12px] font-medium text-[#344054]"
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
                        className="form-control w-full px-3 py-2 text-[13px] disabled:bg-[#f2f4f7]"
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
                          className="mb-1.5 block text-[12px] font-medium text-[#344054]"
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
                          className="form-control w-full px-3 py-2 text-[13px] disabled:bg-[#f2f4f7]"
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
            <div className="border-t border-[#f2f4f7] pt-6">
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                Contract, Billing &amp; Tenure
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-contract"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-payment"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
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
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control w-full px-3 py-2 text-[13.5px]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="p-tenure"
                      className="text-[12.5px] font-medium text-[#344054]"
                    >
                      Tenure (months)
                    </label>
                    <span className="tabular-nums text-[12px] font-semibold text-emerald-700">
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
                    className="form-control tabular-nums w-full px-3 py-2 text-[13.5px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="p-monthly"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#344054]"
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
                    className="form-control tabular-nums w-full px-3 py-2 text-[13.5px]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="p-total"
                      className="text-[12.5px] font-medium text-[#344054]"
                    >
                      Total Charges ($)
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#667085]">
                      <input
                        type="checkbox"
                        checked={autoTotal}
                        onChange={(e) => setAutoTotal(e.target.checked)}
                        className="accent-emerald-600"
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
                    className="form-control tabular-nums w-full px-3 py-2 text-[13.5px]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-end border-t border-[#f2f4f7] pt-5">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full px-6 py-2.5 text-[13.5px] sm:w-auto"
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

        {/* Sticky Results Panel */}
        <div className="min-w-0 space-y-5 lg:sticky lg:top-[84px] lg:col-span-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-[13px] text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!result ? (
            <div className="card-surface flex min-h-[360px] flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-200/70 bg-emerald-50 text-emerald-700">
                <Activity className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-[15.5px] font-semibold text-[#101828]">
                Ready to score customer risk
              </h2>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#667085]">
                Pick a sample profile or adjust any attribute, then click{" "}
                <strong className="font-medium text-[#344054]">
                  Predict Churn Risk
                </strong>{" "}
                to evaluate through the live model endpoint.
              </p>
            </div>
          ) : (
            <div className="animate-fade-in space-y-5">
              {/* Gauge Card */}
              <div className="card-surface p-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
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

                <div className="mt-4 grid grid-cols-3 divide-x divide-[#eaecf0] rounded-xl border border-[#eaecf0] bg-[#f9fafb] py-3 text-center">
                  <div>
                    <p className="text-[11px] text-[#667085]">Decision</p>
                    <p className="mt-0.5 text-[13px] font-semibold text-[#101828]">
                      {result.binaryPrediction === 1 ? "Churn" : "Retain"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#667085]">Log-Odds</p>
                    <p className="tabular-nums mt-0.5 font-mono text-[13px] font-semibold text-[#101828]">
                      {result.logOdds >= 0 ? "+" : ""}
                      {result.logOdds.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#667085]">Threshold</p>
                    <p className="tabular-nums mt-0.5 text-[13px] font-semibold text-[#101828]">
                      50.0%
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-[#667085]">
                  Bands: Low (&lt;30%), Medium (30–59.9%), High (≥60%). Binary
                  decision uses threshold 0.50 on{" "}
                  <code className="font-mono text-[#344054]">
                    {result.modelName}
                  </code>
                  .
                </p>
              </div>

              {/* Contribution Chart Card */}
              <div className="card-surface min-w-0 p-6">
                <div className="mb-3.5">
                  <h3 className="text-[14.5px] font-semibold text-[#101828]">
                    Main Prediction Drivers
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#667085]">
                    Log-odds shift vs. training mean (rose raises risk, emerald
                    lowers risk).
                  </p>
                </div>
                <div className="max-w-full overflow-x-auto">
                  <div className="h-[260px] w-full min-w-[380px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={contribChartData}
                      layout="vertical"
                      margin={{ left: 6, right: 16 }}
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
                        width={168}
                        tick={<SingleLineYAxisTick />}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ReferenceLine x={0} stroke="#98a2b3" />
                      <Tooltip
                        formatter={(val: number) => [
                          `${val >= 0 ? "+" : ""}${val.toFixed(3)} log-odds`,
                          "Impact",
                        ]}
                        contentStyle={TOOLTIP_STYLE}
                      />
                      <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                        {contribChartData.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={entry.value >= 0 ? "#e11d48" : "#10b981"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3.5">
                    <p className="mb-2 flex items-center gap-1 text-[10.5px] font-semibold tracking-wide text-rose-700 uppercase">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Risk Drivers
                    </p>
                    {result.topRiskDrivers.length === 0 ? (
                      <p className="text-[12px] text-[#667085]">None significant</p>
                    ) : (
                      <ul className="space-y-1.5 text-[12px] text-[#344054]">
                        {result.topRiskDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] font-semibold text-rose-600">
                              +{d.contributionLogOdds.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
                    <p className="mb-2 flex items-center gap-1 text-[10.5px] font-semibold tracking-wide text-emerald-700 uppercase">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      Retention Factors
                    </p>
                    {result.topRetentionDrivers.length === 0 ? (
                      <p className="text-[12px] text-[#667085]">None significant</p>
                    ) : (
                      <ul className="space-y-1.5 text-[12px] text-[#344054]">
                        {result.topRetentionDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] font-semibold text-emerald-700">
                              {d.contributionLogOdds.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* Retention Playbook */}
              <div className="card-surface p-6">
                <div className="mb-3.5 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-[14.5px] font-semibold text-[#101828]">
                    Suggested Retention Actions
                  </h3>
                </div>
                <div className="space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12.5px] font-semibold text-[#101828]">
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
                      <p className="mt-1.5 text-[12px] leading-relaxed text-[#475467]">
                        {rec.action}
                      </p>
                      <p className="mt-1 text-[11px] text-[#667085]">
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
