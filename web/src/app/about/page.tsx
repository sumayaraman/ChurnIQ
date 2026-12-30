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
  title: "About",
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
      <div className="space-y-6">
        <PageHeader
          eyebrow="Product Information"
          title="About ChurnIQ"
          description="Understand Churn. Predict Risk. Retain Customers. — An end-to-end machine learning platform grounded in the IBM Telco Customer Churn dataset."
          badge={<Badge variant="aqua">Portfolio Case Study</Badge>}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface space-y-5 p-7 lg:col-span-7">
            <div>
              <h2 className="text-[16px] font-semibold text-[#f3fafa]">
                The Business Problem
              </h2>
              <p className="mt-2.5 text-[14px] leading-[1.72] text-[#a4bfc3]">
                Acquiring a new telecom subscriber costs far more than retaining
                an existing one. With{" "}
                <strong className="font-semibold text-[#f3fafa]">
                  {formatPct(datasetSummary.churnRatePct)}
                </strong>{" "}
                churn across this benchmark dataset (
                {formatNumber(datasetSummary.churnedCustomers)} accounts),
                retention teams need early risk scoring paired with transparent
                explanations of why each customer may leave.
              </p>
              <p className="mt-3 text-[14px] leading-[1.72] text-[#a4bfc3]">
                ChurnIQ pairs offline Python machine learning with a refined
                Liquid Glass interface — allowing teams to filter cohorts,
                review model trade-offs, and score single or batch CSV profiles
                with SHAP-aligned reasoning.
              </p>
            </div>

            <div className="border-t border-white/[0.08] pt-5">
              <h2 className="text-[16px] font-semibold text-[#f3fafa]">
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
                  <div key={k} className="glass-inset p-3.5">
                    <p className="text-[11px] text-[#78989e]">{k}</p>
                    <p className="tabular-nums mt-0.5 font-semibold text-[#f3fafa]">
                      {v}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-surface glass-card-aqua flex flex-col justify-between space-y-5 p-7 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#a0f0ec]/30 bg-[#62dde0]/[0.15] text-[#a0f0ec]">
                  <Layers className="h-4 w-4" />
                </div>
                <h2 className="text-[16px] font-semibold text-[#f3fafa]">
                  Production Architecture
                </h2>
              </div>
              <p className="text-[13px] leading-relaxed text-[#b8d0d4]">
                The winning classifier is{" "}
                <strong className="font-semibold text-[#f3fafa]">
                  {bestModelName}
                </strong>{" "}
                (F1 {formatRatioPct(best.f1, 2)}, ROC-AUC{" "}
                {formatRatioPct(best.rocAuc, 2)}). Exporting its exact weights,
                intercept, and{" "}
                <code className="font-mono text-[11.5px] text-[#a0f0ec]">
                  StandardScaler
                </code>{" "}
                parameters allows instant native inference on Vercel with zero
                Python cold starts.
              </p>
              <ul className="space-y-3 text-[13px] text-[#d1e5e7]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#62dde0]" />
                  <span>
                    Verified parity with{" "}
                    <code className="font-mono text-[11.5px] text-[#a0f0ec]">
                      sklearn.predict_proba
                    </code>{" "}
                    (max diff &lt; 10⁻¹⁵).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#62dde0]" />
                  <span>
                    Global and waterfall SHAP values exported directly from the
                    original Python explainer.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#a0f0ec]" />
                  <span>
                    SQLite segment queries verified against{" "}
                    <code className="font-mono text-[11.5px] text-[#a0f0ec]">
                      data/churn.db
                    </code>
                    .
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-2">
              <Link href="/predict" className="btn-primary px-5 py-2.5 text-[13px]">
                Try the live prediction API
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <section className="card-surface p-7">
          <div className="mb-5 flex items-center gap-2.5">
            <Code2 className="h-4 w-4 text-[#62dde0]" />
            <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
              Technology Stack
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stack.map((s) => (
              <div key={s.group} className="glass-inset p-4">
                <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#78989e] uppercase">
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

        {/* Repository Context */}
        <section className="card-surface p-7">
          <h2 className="text-[15.5px] font-semibold text-[#f3fafa]">
            Repository &amp; Project Context
          </h2>
          <p className="mt-2.5 max-w-3xl text-[13.5px] leading-[1.7] text-[#a4bfc3]">
            ChurnIQ started as an end-to-end Python &amp; Streamlit machine
            learning project inside{" "}
            <code className="font-mono text-[12px] text-[#a0f0ec]">
              ChurnIQ/
            </code>
            . This Liquid Glass Next.js application lives alongside it inside{" "}
            <code className="font-mono text-[12px] text-[#a0f0ec]">web/</code>,
            keeping all original models, SQLite scripts, notebooks, and tests
            completely untouched.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
