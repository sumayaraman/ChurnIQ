import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ChurnIQLogo } from "@/components/ChurnIQLogo";
import { Badge } from "@/components/ui/Badge";
import { modelMetrics, shapData, sqlInsights } from "@/lib/data";
import { formatNumber, formatPct, formatRatioPct } from "@/lib/format";

export default function LandingPage() {
  const { datasetSummary, models, bestModelName } = modelMetrics;
  const bestModel = models.find((m) => m.isBest) ?? models[0];

  const contractRows =
    sqlInsights.find((s) => s.label.includes("Contract"))?.rows ?? [];
  const topShap = shapData.globalImportance.slice(0, 4);

  const capabilities = [
    {
      href: "/dashboard",
      icon: BarChart3,
      title: "Interactive Analytics Dashboard",
      description:
        "Slice all 7,043 IBM Telco records by contract, internet service, payment method, gender, and tenure with live KPI recalculation.",
    },
    {
      href: "/predict",
      icon: Activity,
      title: "Live ML Risk Prediction",
      description:
        "Score customer profiles through the exact trained Logistic Regression weights and StandardScaler pipeline exported from Python.",
    },
    {
      href: "/explainability",
      icon: Sparkles,
      title: "SHAP Explainable AI",
      description:
        "Inspect global feature importance, beeswarm distributions, and individual high-risk waterfall breakdowns computed with SHAP.",
    },
    {
      href: "/customers",
      icon: Users,
      title: "Customer Explorer",
      description:
        "Search, filter, sort, and inspect all 7,043 customers with actual churn status, predicted probability, and feature-level drivers.",
    },
    {
      href: "/model",
      icon: ShieldCheck,
      title: "Model Performance & ROC",
      description:
        "Review verified test-set comparisons across Logistic Regression, Decision Tree, and Random Forest with confusion matrices.",
    },
    {
      href: "/dataset",
      icon: FileSpreadsheet,
      title: "Dataset Explorer & Batch Scoring",
      description:
        "Upload schema-compatible CSV files to validate columns, audit missing values, run batch churn scoring, and export results.",
    },
  ];

  const pipelineSteps = [
    {
      step: "01",
      title: "Data Cleaning & SQLite",
      detail: `${datasetSummary.missingTotalChargesImputed} blank TotalCharges rows (tenure = 0) imputed to 0 and loaded into SQLite for structured segment queries.`,
    },
    {
      step: "02",
      title: "Encoding & Scaling",
      detail: `One-hot encoding (drop_first=True) yields ${datasetSummary.featureCountEncoded} features, stratified 80/20 split, and StandardScaler on numeric columns.`,
    },
    {
      step: "03",
      title: "Model Selection",
      detail: `Three classifiers evaluated on ${formatNumber(datasetSummary.testSize)} test rows. ${bestModelName} won on F1 (${formatRatioPct(bestModel.f1)}) and ROC-AUC (${formatRatioPct(bestModel.rocAuc)}).`,
    },
    {
      step: "04",
      title: "SHAP & Web Deployment",
      detail:
        "Global and local SHAP attributions plus exact exported model weights run natively inside Next.js API routes on Vercel.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus-visible:rounded-md">
            <ChurnIQLogo />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/predict" className="hover:text-slate-900">
              Prediction
            </Link>
            <Link href="/customers" className="hover:text-slate-900">
              Customers
            </Link>
            <Link href="/model" className="hover:text-slate-900">
              Model
            </Link>
            <Link href="/explainability" className="hover:text-slate-900">
              Explainability
            </Link>
            <Link href="/about" className="hover:text-slate-900">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/predict"
              className="hidden rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex"
            >
              Try Prediction
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-[#f6f8fb]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-22">
            <div className="lg:col-span-7">
              <Badge variant="indigo" className="mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                Verified ML · SHAP Explainability · IBM Telco Dataset
              </Badge>

              <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.1]">
                Predict Customer Churn Before It Happens.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                ChurnIQ transforms raw telecom subscriber data into actionable
                retention intelligence. Explore verified churn patterns across{" "}
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatNumber(datasetSummary.totalCustomers)}
                </span>{" "}
                customers, score risk using the trained scikit-learn model, and
                understand every driver with SHAP.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
                >
                  <span>Explore Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/predict"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <Activity className="h-4 w-4 text-indigo-600" />
                  <span>Try Churn Prediction</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                  Real exported sklearn weights
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                  Zero fabricated metrics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                  Vercel-ready TypeScript stack
                </span>
              </div>
            </div>

            {/* Right-hand Verified Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="card-surface overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Verified Project Snapshot
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Source: SQLite &amp; SHAP outputs
                    </p>
                  </div>
                  <Badge variant="low">Live Artifacts</Badge>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Churn Rate by Contract (SQL)</span>
                      <span className="text-slate-400">% churned</span>
                    </div>
                    <div className="space-y-2.5">
                      {contractRows.map((row) => {
                        const rate = Number(row.churn_rate_pct);
                        const barColor =
                          rate > 30
                            ? "bg-rose-600"
                            : rate > 10
                            ? "bg-indigo-600"
                            : "bg-teal-600";
                        return (
                          <div key={String(row.Contract)}>
                            <div className="mb-1 flex justify-between text-xs">
                              <span className="text-slate-700">
                                {String(row.Contract)}
                              </span>
                              <span className="tabular-nums font-semibold text-slate-900">
                                {rate.toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${Math.min(rate * 2, 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Top Global SHAP Drivers</span>
                      <span className="text-slate-400">Mean |SHAP|</span>
                    </div>
                    <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                      {topShap.map((item) => (
                        <div
                          key={item.feature}
                          className="flex items-center justify-between px-3 py-2 text-xs"
                        >
                          <span className="truncate font-medium text-slate-800">
                            {item.label}
                          </span>
                          <span className="tabular-nums ml-3 font-mono text-[11px] text-indigo-700">
                            {item.meanAbsShap.toFixed(4)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Verified Key Metrics Strip */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0">
            <div className="px-6 py-7">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Customer Records
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-semibold text-slate-900 sm:text-3xl">
                {formatNumber(datasetSummary.totalCustomers)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                IBM Telco dataset
              </p>
            </div>
            <div className="px-6 py-7">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Observed Churn Rate
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-semibold text-rose-700 sm:text-3xl">
                {formatPct(datasetSummary.churnRatePct)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {formatNumber(datasetSummary.churnedCustomers)} churned accounts
              </p>
            </div>
            <div className="px-6 py-7">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Best Model Accuracy
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-semibold text-slate-900 sm:text-3xl">
                {formatRatioPct(bestModel.accuracy)}
              </p>
              <p className="mt-1 text-xs text-slate-500">{bestModelName}</p>
            </div>
            <div className="px-6 py-7">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Test ROC-AUC Score
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-semibold text-indigo-700 sm:text-3xl">
                {formatRatioPct(bestModel.rocAuc)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                F1 {formatRatioPct(bestModel.f1)} · n={formatNumber(datasetSummary.testSize)}
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              End-to-end churn intelligence in one workspace
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Every chart, score, and explanation is backed directly by your
              original Python preprocessing, SQLite queries, scikit-learn
              evaluation, and SHAP artifacts.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="card-surface card-surface-hover group flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                    Open module
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Workflow Section */}
        <section className="border-y border-slate-200 bg-[#f6f8fb]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                  ML Engineering Workflow
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  From raw CSV and SQLite to explainable predictions
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-800"
              >
                <BookOpen className="h-4 w-4" />
                Read methodology
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pipelineSteps.map((s) => (
                <div key={s.step} className="card-surface p-5">
                  <span className="tabular-nums font-mono text-xs font-semibold text-indigo-600">
                    STEP {s.step}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-slate-900 px-8 py-12 text-white lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-indigo-300">
                <Database className="h-4 w-4" />
                <span>Understand Churn. Predict Risk. Retain Customers.</span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Ready to explore customer risk in real time?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Inspect all 7,043 records, evaluate model trade-offs, or test
                custom subscriber profiles with instant SHAP-aligned drivers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/predict"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
              >
                Try Churn Prediction
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-700"
              >
                Explore Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <ChurnIQLogo />
            <p className="mt-2 text-xs text-slate-500">
              Understand Churn. Predict Risk. Retain Customers.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <Link href="/dashboard" className="hover:text-slate-900">
              Analytics Dashboard
            </Link>
            <Link href="/predict" className="hover:text-slate-900">
              Churn Prediction
            </Link>
            <Link href="/customers" className="hover:text-slate-900">
              Customer Explorer
            </Link>
            <Link href="/model" className="hover:text-slate-900">
              Model Performance
            </Link>
            <Link href="/explainability" className="hover:text-slate-900">
              Explainable AI
            </Link>
            <Link href="/dataset" className="hover:text-slate-900">
              Dataset Explorer
            </Link>
            <Link href="/about" className="hover:text-slate-900">
              About Project
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
