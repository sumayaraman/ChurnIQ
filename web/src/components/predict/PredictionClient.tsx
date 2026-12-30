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
import { GlassChartTooltipStyle } from "@/components/ui/GlassCard";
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

function ProbabilityGauge({
  probability,
  riskLevel,
}: {
  probability: number;
  riskLevel: PredictionResult["riskLevel"];
}) {
  const clamped = Math.max(0, Math.min(1, probability));
  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);
  const strokeColor =
    riskLevel === "High"
      ? "#fb7185"
      : riskLevel === "Medium"
      ? "#f5b864"
      : "#62dde0";
  const glowColor =
    riskLevel === "High"
      ? "rgba(251, 113, 133, 0.5)"
      : riskLevel === "Medium"
      ? "rgba(245, 184, 100, 0.45)"
      : "rgba(98, 221, 224, 0.55)";

  return (
    <div className="relative flex flex-col items-center">
      <svg
        width="232"
        height="132"
        viewBox="0 0 232 132"
        role="img"
        aria-label={`Predicted churn probability ${(clamped * 100).toFixed(1)} percent, ${riskLevel} risk`}
      >
        <path
          d="M 32 114 A 84 84 0 0 1 200 114"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 32 114 A 84 84 0 0 1 200 114"
          fill="none"
          stroke={strokeColor}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            filter: `drop-shadow(0 0 10px ${glowColor})`,
            transition:
              "stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease",
          }}
        />
        <text
          x="116"
          y="94"
          textAnchor="middle"
          className="fill-[#f3fafa] text-[34px] font-semibold tracking-[-0.03em] tabular-nums"
        >
          {(clamped * 100).toFixed(1)}%
        </text>
        <text
          x="116"
          y="116"
          textAnchor="middle"
          className="fill-[#89a7ac] text-[11px] font-medium"
        >
          Predicted Churn Probability
        </text>
      </svg>
      <div className="mt-1 flex w-[188px] justify-between text-[10px] font-medium text-[#78989e] tabular-nums">
        <span>0%</span>
        <span>30%</span>
        <span>60%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

export function PredictionClient() {
  const tooltipStyle = GlassChartTooltipStyle();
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
        eyebrow="Inference Workspace"
        title="Prediction"
        description="Evaluate any subscriber profile using the exact trained Logistic Regression weights and StandardScaler pipeline exported from scikit-learn."
        badge={
          <Badge variant="aqua">
            <ShieldCheck className="h-3.5 w-3.5" />
            Real Trained Model
          </Badge>
        }
      />

      {/* Preset Glass Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[12px] font-medium text-[#89a7ac]">
          Sample profiles:
        </span>
        {PRESETS.map((p) => {
          const isActive = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id, p.data)}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] backdrop-blur-md transition-all ${
                isActive
                  ? "glass-nav-active"
                  : "border-white/[0.14] bg-white/[0.05] text-[#a4bfc3] hover:border-white/[0.26] hover:text-[#f3fafa]"
              }`}
            >
              <span className="font-semibold">{p.label}</span>
              <span className="ml-1.5 opacity-75">· {p.desc}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Form Glass Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="card-surface min-w-0 p-6 lg:col-span-7"
        >
          <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#f3fafa]">
                Customer Profile Inputs
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#89a7ac]">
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
              className="btn-secondary px-3 py-1.5 text-[12px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {fieldError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-rose-300/35 bg-rose-500/15 px-4 py-3 text-[12.5px] text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{fieldError}</span>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.1em] text-[#62dde0] uppercase">
                Demographics &amp; Household
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-gender"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
                  >
                    Gender
                  </label>
                  <select
                    id="p-gender"
                    value={form.gender}
                    onChange={(e) =>
                      updateField("gender", e.target.value as PredictionInput["gender"])
                    }
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-senior"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
                  >
                    Senior Citizen
                  </label>
                  <select
                    id="p-senior"
                    value={String(form.SeniorCitizen)}
                    onChange={(e) =>
                      updateField("SeniorCitizen", Number(e.target.value))
                    }
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-partner"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
                  >
                    Partner
                  </label>
                  <select
                    id="p-partner"
                    value={form.Partner}
                    onChange={(e) =>
                      updateField("Partner", e.target.value as PredictionInput["Partner"])
                    }
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-dependents"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-white/[0.08] pt-6">
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.1em] text-[#62dde0] uppercase">
                Subscribed Services
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-phone"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-internet"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No internet service</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-security"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px] disabled:opacity-45"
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
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px] disabled:opacity-45"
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
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#a0f0ec] hover:text-[#f3fafa]"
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
                  <div className="glass-inset mt-3 grid gap-4 p-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="p-multi"
                        className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                        className="form-control w-full px-3 py-2 text-[13px] disabled:opacity-45"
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
                          className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                          className="form-control w-full px-3 py-2 text-[13px] disabled:opacity-45"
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

            <div className="border-t border-white/[0.08] pt-6">
              <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.1em] text-[#62dde0] uppercase">
                Contract, Billing &amp; Tenure
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-contract"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-payment"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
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
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control w-full px-3 py-2.5 text-[13.5px]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="p-tenure"
                      className="text-[12px] font-medium text-[#b8d0d4]"
                    >
                      Tenure (months)
                    </label>
                    <span className="tabular-nums text-[12px] font-semibold text-[#a0f0ec]">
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
                    className="form-control tabular-nums w-full px-3 py-2.5 text-[13.5px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="p-monthly"
                    className="mb-1.5 block text-[12px] font-medium text-[#b8d0d4]"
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
                    className="form-control tabular-nums w-full px-3 py-2.5 text-[13.5px]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="p-total"
                      className="text-[12px] font-medium text-[#b8d0d4]"
                    >
                      Total Charges ($)
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#89a7ac]">
                      <input
                        type="checkbox"
                        checked={autoTotal}
                        onChange={(e) => setAutoTotal(e.target.checked)}
                        className="accent-[#62dde0]"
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
                    className="form-control tabular-nums w-full px-3 py-2.5 text-[13.5px]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-end border-t border-white/[0.08] pt-5">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full px-6 py-3 text-[13.5px] sm:w-auto"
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

        {/* Sticky Glass Results Panel */}
        <div className="min-w-0 space-y-5 lg:sticky lg:top-[88px] lg:col-span-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-300/35 bg-rose-500/15 p-4 text-[13px] text-rose-100 backdrop-blur-xl"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          {!result ? (
            <div className="card-surface flex min-h-[360px] flex-col items-center justify-center p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a0f0ec]/30 bg-[#62dde0]/[0.12] text-[#a0f0ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                <Activity className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-[16px] font-semibold text-[#f3fafa]">
                Ready to score customer risk
              </h2>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#9bb4b8]">
                Select a sample profile or customize inputs, then click{" "}
                <strong className="font-medium text-[#f3fafa]">
                  Predict Churn Risk
                </strong>{" "}
                to evaluate via{" "}
                <code className="font-mono text-[11.5px] text-[#a0f0ec]">
                  /api/predict
                </code>
                .
              </p>
            </div>
          ) : (
            <div className="animate-fade-in space-y-5">
              {/* Gauge Glass Card */}
              <div
                className={`card-surface p-6 ${
                  result.riskLevel === "Low" ? "glass-card-aqua" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.1em] text-[#89a7ac] uppercase">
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

                <div className="glass-inset mt-4 grid grid-cols-3 divide-x divide-white/[0.08] py-3 text-center">
                  <div>
                    <p className="text-[11px] text-[#89a7ac]">Decision</p>
                    <p className="mt-0.5 text-[13.5px] font-semibold text-[#f3fafa]">
                      {result.binaryPrediction === 1 ? "Churn" : "Retain"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#89a7ac]">Log-Odds</p>
                    <p className="tabular-nums mt-0.5 font-mono text-[13.5px] font-semibold text-[#f3fafa]">
                      {result.logOdds >= 0 ? "+" : ""}
                      {result.logOdds.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#89a7ac]">Threshold</p>
                    <p className="tabular-nums mt-0.5 text-[13.5px] font-semibold text-[#f3fafa]">
                      50.0%
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-[#89a7ac]">
                  Low (&lt;30%) · Medium (30–59.9%) · High (≥60%) · Binary
                  threshold 0.50 on{" "}
                  <code className="font-mono text-[#a0f0ec]">
                    {result.modelName}
                  </code>
                  .
                </p>
              </div>

              {/* Drivers Chart Card */}
              <div className="card-surface min-w-0 p-6">
                <div className="mb-4">
                  <h3 className="text-[15px] font-semibold text-[#f3fafa]">
                    Main Prediction Drivers
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#89a7ac]">
                    Log-odds shift vs. training mean (rose raises risk, aqua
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
                          width={168}
                          interval={0}
                          tick={<SingleLineYAxisTick />}
                          axisLine={false}
                          tickLine={false}
                        />
                        <ReferenceLine x={0} stroke="rgba(255,255,255,0.3)" />
                        <Tooltip
                          formatter={(val: number) => [
                            `${val >= 0 ? "+" : ""}${val.toFixed(3)} log-odds`,
                            "Impact",
                          ]}
                          contentStyle={tooltipStyle}
                        />
                        <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                          {contribChartData.map((entry, idx) => (
                            <Cell
                              key={idx}
                              fill={entry.value >= 0 ? "#fb7185" : "#62dde0"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-rose-300/25 bg-rose-400/[0.08] p-3.5">
                    <p className="mb-2 flex items-center gap-1 text-[10.5px] font-semibold tracking-wide text-rose-300 uppercase">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Risk Drivers
                    </p>
                    {result.topRiskDrivers.length === 0 ? (
                      <p className="text-[12px] text-[#89a7ac]">None significant</p>
                    ) : (
                      <ul className="space-y-1.5 text-[12px] text-[#e6f3f4]">
                        {result.topRiskDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] font-semibold text-rose-300">
                              +{d.contributionLogOdds.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#a0f0ec]/25 bg-[#62dde0]/[0.08] p-3.5">
                    <p className="mb-2 flex items-center gap-1 text-[10.5px] font-semibold tracking-wide text-[#a0f0ec] uppercase">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      Retention Factors
                    </p>
                    {result.topRetentionDrivers.length === 0 ? (
                      <p className="text-[12px] text-[#89a7ac]">None significant</p>
                    ) : (
                      <ul className="space-y-1.5 text-[12px] text-[#e6f3f4]">
                        {result.topRetentionDrivers.slice(0, 3).map((d) => (
                          <li key={d.feature} className="flex justify-between gap-2">
                            <span className="truncate">{d.label}</span>
                            <span className="tabular-nums font-mono text-[11px] font-semibold text-[#62dde0]">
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
              <div className="card-surface p-6">
                <div className="mb-3.5 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-[#62dde0]" />
                  <h3 className="text-[15px] font-semibold text-[#f3fafa]">
                    Suggested Retention Actions
                  </h3>
                </div>
                <div className="space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <div key={i} className="glass-inset p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12.5px] font-semibold text-[#f3fafa]">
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
                      <p className="mt-1.5 text-[12px] leading-relaxed text-[#a4bfc3]">
                        {rec.action}
                      </p>
                      <p className="mt-1 text-[11px] text-[#78989e]">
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
