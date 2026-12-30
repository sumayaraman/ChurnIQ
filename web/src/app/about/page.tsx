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
    { group: "SQL & Storage", items: ["SQLite (churn.db)", "Analytical SQL queries"] },
    { group: "Web Platform", items: ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Recharts", "PapaParse", "Zod"] },
    { group: "Original Prototype", items: ["Streamlit", "Plotly", "Pytest suite"] },
    { group: "Deployment", items: ["Vercel Serverless", "Zero-Python native inference", "Static CDN assets"] },
  ];

  return (
    <AppShell>
      <div className="space-y-7">
        <PageHeader
          eyebrow="Documentation"
          title="About ChurnIQ"
          description="Understand Churn. Predict Risk. Retain Customers. — An end-to-end machine learning SaaS application grounded in the IBM Telco Customer Churn dataset."
          badge={<Badge variant="emerald">Portfolio Case Study</Badge>}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface space-y-5 p-7 lg:col-span-7">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#101828]">
                The Business Problem
              </h2>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#475467]">
                Acquiring a new telecom subscriber costs far more than retaining
                an existing one. With{" "}
                <strong className="font-semibold text-[#101828]">
                  {formatPct(datasetSummary.churnRatePct)}
                </strong>{" "}
                churn across this benchmark dataset (
                {formatNumber(datasetSummary.churnedCustomers)} customers),
                retention teams need early warning scores paired with clear
                explanations of why an account is at risk.
              </p>
              <p className="mt-3 text-[14px] leading-[1.7] text-[#475467]">
                ChurnIQ bridges offline Python data science with a clean SaaS
                interface: analysts filter real cohorts, engineers review
                evaluation metrics, and customer teams score individual or batch
                CSV profiles with SHAP-aligned reasoning.
              </p>
            </div>

            <div className="border-t border-[#f2f4f7] pt-5">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#101828]">
                Dataset Snapshot
              </h2>
              <div className="mt-3.5 grid grid-cols-2 gap-3 text-[12.5px] sm:grid-cols-3">
                {[
                  ["Dataset", "IBM Telco Churn"],
                  ["Records", formatNumber(datasetSummary.totalCustomers)],
                  ["Raw Columns", String(datasetSummary.featureCountRaw)],
                  ["Encoded Features", String(datasetSummary.featureCountEncoded)],
                  ["Train / Test", `${formatNumber(datasetSummary.trainSize)} / ${formatNumber(datasetSummary.testSize)}`],
                  ["Missing Imputed", `${datasetSummary.missingTotalChargesImputed} → 0`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-3.5"
                  >
                    <p className="text-[11px] text-[#667085]">{k}</p>
                    <p className="tabular-nums mt-0.5 font-semibold text-[#101828]">
                      {v}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-surface flex flex-col justify-between space-y-5 p-7 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-emerald-700">
                  <Layers className="h-4 w-4" />
                </div>
                <h2 className="text-[16px] font-semibold text-[#101828]">
                  Production Architecture
                </h2>
              </div>
              <p className="text-[13px] leading-relaxed text-[#475467]">
                The winning model is{" "}
                <strong className="font-semibold text-[#101828]">
                  {bestModelName}
                </strong>{" "}
                (F1 {formatRatioPct(best.f1)}, ROC-AUC{" "}
                {formatRatioPct(best.rocAuc)}). Rather than running a slow
                Python cold-start server on Vercel, ChurnIQ exports the exact
                trained weights, intercept, and{" "}
                <code className="font-mono text-[11.5px] text-[#344054]">
                  StandardScaler
                </code>{" "}
                parameters directly into TypeScript.
              </p>
              <ul className="space-y-3 text-[13px] text-[#344054]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Verified parity with{" "}
                    <code className="font-mono text-[11.5px]">
                      sklearn.predict_proba
                    </code>{" "}
                    (max diff &lt; 10⁻¹⁵).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Global and waterfall SHAP values exported directly from the
                    original Python explainer.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#475467]" />
                  <span>
                    SQLite segment queries verified against{" "}
                    <code className="font-mono text-[11.5px]">
                      data/churn.db
                    </code>
                    .
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-2">
              <Link
                href="/predict"
                className="btn-primary px-4 py-2.5 text-[13px]"
              >
                Try the live prediction API
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <section className="card-surface p-7">
          <div className="mb-5 flex items-center gap-2.5">
            <Code2 className="h-4 w-4 text-emerald-600" />
            <h2 className="text-[15.5px] font-semibold text-[#101828]">
              Technology Stack
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stack.map((s) => (
              <div
                key={s.group}
                className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4"
              >
                <p className="text-[11px] font-semibold tracking-[0.07em] text-[#98a2b3] uppercase">
                  {s.group}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {s.items.map((item) => (
                    <Badge key={item} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Project Context */}
        <section className="card-surface p-7">
          <h2 className="text-[15.5px] font-semibold text-[#101828]">
            Repository &amp; Project Context
          </h2>
          <p className="mt-2.5 max-w-3xl text-[13.5px] leading-[1.7] text-[#475467]">
            ChurnIQ began as an end-to-end Python &amp; Streamlit machine
            learning project inside{" "}
            <code className="font-mono text-[12px] text-[#344054]">
              ChurnIQ/
            </code>
            . This Next.js web application lives alongside it inside{" "}
            <code className="font-mono text-[12px] text-[#344054]">web/</code>,
            preserving all original models, notebooks, SQLite scripts, and
            tests completely untouched while presenting a polished, commercial
            SaaS interface.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
