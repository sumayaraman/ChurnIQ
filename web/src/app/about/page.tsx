import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { modelMetrics } from "@/lib/data";
import { formatNumber, formatPct, formatRatioPct } from "@/lib/format";

export const metadata = {
  title: "About Project",
};

export default function AboutPage() {
  const { datasetSummary, models, bestModelName } = modelMetrics;
  const best = models.find((m) => m.isBest) ?? models[0];

  const stack = [
    { group: "Data & ML", items: ["Python", "Pandas", "NumPy", "Scikit-learn", "Joblib"] },
    { group: "Explainability", items: ["SHAP (PermutationExplainer)", "Linear log-odds attributions", "Matplotlib"] },
    { group: "Data Storage & SQL", items: ["SQLite (churn.db)", "Structured analytical SQL queries"] },
    { group: "Web Platform", items: ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Recharts", "PapaParse", "Zod"] },
    { group: "Original Prototype", items: ["Streamlit", "Plotly", "Pytest suite"] },
    { group: "Deployment", items: ["Vercel Serverless", "Zero-Python native inference", "Static CDN assets"] },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="About ChurnIQ"
          description="Understand Churn. Predict Risk. Retain Customers. — An end-to-end machine learning portfolio application built on the IBM Telco Customer Churn dataset."
          badge={<Badge variant="indigo">Portfolio Case Study</Badge>}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface space-y-4 p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900">
              The Business Problem
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Acquiring a new telecom subscriber costs significantly more than
              retaining an existing one. With roughly{" "}
              <strong className="text-slate-900">
                {formatPct(datasetSummary.churnRatePct)}
              </strong>{" "}
              of customers leaving each cycle in this benchmark dataset (
              {formatNumber(datasetSummary.churnedCustomers)} accounts), revenue
              teams need more than a static report — they need early risk
              detection paired with clear explanations of <em>why</em> an account
              is at risk.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              ChurnIQ bridges the gap between an offline Jupyter/Python ML
              pipeline and a production-ready SaaS interface: analysts can filter
              segments, product engineers can inspect evaluation trade-offs, and
              customer success teams can score individual or batch profiles with
              instant SHAP-consistent reasoning.
            </p>

            <h2 className="pt-2 text-base font-semibold text-slate-900">
              Dataset Overview
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              {[
                ["Dataset", "IBM Telco Churn"],
                ["Records", formatNumber(datasetSummary.totalCustomers)],
                ["Raw Columns", String(datasetSummary.featureCountRaw)],
                ["Encoded Features", String(datasetSummary.featureCountEncoded)],
                ["Train / Test Split", `${formatNumber(datasetSummary.trainSize)} / ${formatNumber(datasetSummary.testSize)}`],
                ["Missing Imputed", `${datasetSummary.missingTotalChargesImputed} TotalCharges → 0`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                >
                  <p className="text-slate-500">{k}</p>
                  <p className="tabular-nums mt-0.5 font-semibold text-slate-900">
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface space-y-4 p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Production Architecture
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              The winning scikit-learn model in the original project is{" "}
              <strong className="text-slate-900">{bestModelName}</strong> (F1{" "}
              {formatRatioPct(best.f1)}, ROC-AUC {formatRatioPct(best.rocAuc)}).
              Instead of relying on a heavyweight Python cold-start runtime on
              Vercel, ChurnIQ exports the exact trained coefficients, intercept,
              and <code className="font-mono text-[11px]">StandardScaler</code>{" "}
              parameters into TypeScript.
            </p>
            <ul className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Verified mathematical parity against{" "}
                  <code className="font-mono text-[11px]">
                    sklearn.predict_proba
                  </code>{" "}
                  (max absolute error &lt; 10⁻¹²).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Global &amp; sample waterfall SHAP values precomputed via the
                  exact original{" "}
                  <code className="font-mono text-[11px]">shap.Explainer</code>{" "}
                  pipeline.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
                <span>
                  SQLite segment queries verified directly against{" "}
                  <code className="font-mono text-[11px]">data/churn.db</code>.
                </span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                href="/predict"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Try the live prediction API
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <section className="card-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <Code2 className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Technology Stack
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stack.map((s) => (
              <div
                key={s.group}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {s.group}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {s.items.map((item) => (
                    <Badge key={item} variant="neutral">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Academic / Portfolio Context */}
        <section className="card-surface p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Original Repository &amp; Project Context
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            ChurnIQ started as an end-to-end Python &amp; Streamlit machine
            learning project covering raw CSV cleaning, SQLite analytical
            querying, exploratory visualization, multi-model classification,
            pytest verification, and SHAP explainability. This Next.js web
            application preserves all original working artifacts untouched while
            delivering a responsive, Vercel-deployable product showcase.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
