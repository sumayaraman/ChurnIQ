import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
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
      title: "Analytics Dashboard",
      description:
        "Slice all 7,043 IBM Telco records by contract, internet service, payment method, gender, and tenure with real-time KPIs.",
    },
    {
      href: "/predict",
      icon: Activity,
      title: "Churn Prediction",
      description:
        "Run live predictions through the exact exported Logistic Regression weights and StandardScaler pipeline from Python.",
    },
    {
      href: "/customers",
      icon: Users,
      title: "Customer Explorer",
      description:
        "Search, sort, and inspect every subscriber with actual churn outcome, model probability, and feature-level drivers.",
    },
    {
      href: "/model",
      icon: ShieldCheck,
      title: "Model Performance",
      description:
        "Compare Logistic Regression, Decision Tree, and Random Forest using verified hold-out confusion matrices and ROC curves.",
    },
    {
      href: "/explainability",
      icon: Sparkles,
      title: "Explainable AI (SHAP)",
      description:
        "Explore global feature importance, beeswarm distributions, and individual high-risk waterfall explanations.",
    },
    {
      href: "/dataset",
      icon: FileSpreadsheet,
      title: "Dataset Explorer",
      description:
        "Upload schema-compatible CSV files to validate columns, audit missing values, score rows in bulk, and export results.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Clean & Structure",
      body: `${datasetSummary.missingTotalChargesImputed} blank TotalCharges entries (tenure = 0) imputed and indexed in SQLite for verified segment queries.`,
    },
    {
      num: "02",
      title: "Encode & Scale",
      body: `One-hot encoding creates ${datasetSummary.featureCountEncoded} features, stratified 80/20 split, and StandardScaler on numeric attributes.`,
    },
    {
      num: "03",
      title: "Evaluate & Select",
      body: `${bestModelName} led on F1 (${formatRatioPct(bestModel.f1)}) and ROC-AUC (${formatRatioPct(bestModel.rocAuc)}) across ${formatNumber(datasetSummary.testSize)} test rows.`,
    },
    {
      num: "04",
      title: "Explain & Ship",
      body: "Verified SHAP attributions and exact exported model parameters power zero-cold-start inference in Next.js.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#101828]">
      {/* Minimal Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#eaecf0]/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus-visible:rounded-md">
            <ChurnIQLogo />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-7 text-[13.5px] font-medium text-[#475467] md:flex"
          >
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[#101828]"
            >
              Dashboard
            </Link>
            <Link
              href="/predict"
              className="transition-colors hover:text-[#101828]"
            >
              Prediction
            </Link>
            <Link
              href="/customers"
              className="transition-colors hover:text-[#101828]"
            >
              Customers
            </Link>
            <Link
              href="/model"
              className="transition-colors hover:text-[#101828]"
            >
              Model
            </Link>
            <Link
              href="/explainability"
              className="transition-colors hover:text-[#101828]"
            >
              Explainability
            </Link>
            <Link
              href="/about"
              className="transition-colors hover:text-[#101828]"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/predict"
              className="btn-secondary hidden px-3.5 py-2 text-[12.5px] sm:inline-flex"
            >
              Try Prediction
            </Link>
            <Link
              href="/dashboard"
              className="btn-primary px-4 py-2 text-[12.5px]"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Airy Light Minimal Hero */}
        <section className="hero-grid-bg relative overflow-hidden border-b border-[#eaecf0] bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-emerald-50/45 to-transparent"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-6">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-[12px] font-medium text-emerald-800">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                <span>Verified ML · SHAP Explainability · IBM Telco</span>
              </div>

              <h1 className="text-[38px] leading-[1.08] font-semibold tracking-[-0.035em] text-[#101828] sm:text-[50px]">
                Predict Customer Churn Before It Happens.
              </h1>

              <p className="mt-5 max-w-xl text-[16px] leading-[1.65] text-[#475467]">
                ChurnIQ turns raw telecom subscriber data into clear retention
                decisions. Explore verified churn patterns across{" "}
                <span className="tabular-nums font-medium text-[#101828]">
                  {formatNumber(datasetSummary.totalCustomers)}
                </span>{" "}
                customers, run real scikit-learn predictions, and understand
                every risk factor with SHAP.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/dashboard"
                  className="btn-primary px-5 py-3 text-[14px]"
                >
                  <span>Explore Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/predict"
                  className="btn-secondary px-5 py-3 text-[14px]"
                >
                  <Activity className="h-4 w-4 text-emerald-600" />
                  <span>Try Churn Prediction</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#667085]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Real exported sklearn weights
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Zero fabricated metrics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Live on Vercel
                </span>
              </div>
            </div>

            {/* Clean SaaS Product Preview Card */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#eaecf0] bg-white shadow-[0_20px_50px_-20px_rgba(16,24,40,0.12)]">
                {/* Browser-style minimal window bar */}
                <div className="flex items-center justify-between border-b border-[#eaecf0] bg-[#f9fafb] px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ec]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ec]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ec]" />
                  </div>
                  <span className="rounded-md border border-[#eaecf0] bg-white px-3 py-0.5 text-[11px] font-medium text-[#667085]">
                    churniq / verified-snapshot
                  </span>
                  <Badge variant="emerald">Live</Badge>
                </div>

                <div className="grid gap-5 p-6 sm:grid-cols-2">
                  {/* Mini KPI tiles */}
                  <div className="rounded-xl border border-[#eaecf0] bg-[#fafafa] p-4">
                    <p className="text-[11px] font-medium text-[#667085]">
                      Retention Rate
                    </p>
                    <p className="tabular-nums mt-1.5 text-[24px] font-semibold tracking-[-0.025em] text-[#101828]">
                      {formatPct(datasetSummary.retentionRatePct)}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-emerald-700">
                      {formatNumber(datasetSummary.retainedCustomers)} retained
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#eaecf0] bg-[#fafafa] p-4">
                    <p className="text-[11px] font-medium text-[#667085]">
                      Model ROC-AUC
                    </p>
                    <p className="tabular-nums mt-1.5 text-[24px] font-semibold tracking-[-0.025em] text-[#101828]">
                      {formatRatioPct(bestModel.rocAuc)}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#475467]">
                      {bestModelName}
                    </p>
                  </div>
                </div>

                <div className="space-y-5 border-t border-[#eaecf0] px-6 py-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#101828]">
                        Churn Rate by Contract (SQLite)
                      </span>
                      <span className="text-[#98a2b3]">% churned</span>
                    </div>
                    <div className="space-y-3">
                      {contractRows.map((row) => {
                        const rate = Number(row.churn_rate_pct);
                        const barColor =
                          rate > 30
                            ? "bg-rose-500"
                            : rate > 10
                            ? "bg-[#667085]"
                            : "bg-emerald-500";
                        return (
                          <div key={String(row.Contract)}>
                            <div className="mb-1.5 flex justify-between text-[12px]">
                              <span className="font-medium text-[#344054]">
                                {String(row.Contract)}
                              </span>
                              <span className="tabular-nums font-semibold text-[#101828]">
                                {rate.toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#f2f4f7]">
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

                  <div className="border-t border-[#f2f4f7] pt-4">
                    <div className="mb-2.5 flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#101828]">
                        Top Global SHAP Drivers
                      </span>
                      <span className="text-[#98a2b3]">Mean |SHAP|</span>
                    </div>
                    <div className="divide-y divide-[#f2f4f7] rounded-xl border border-[#eaecf0]">
                      {topShap.map((item) => (
                        <div
                          key={item.feature}
                          className="flex items-center justify-between px-3.5 py-2 text-[12px]"
                        >
                          <span className="truncate font-medium text-[#344054]">
                            {item.label}
                          </span>
                          <span className="tabular-nums ml-3 font-mono text-[11px] font-medium text-emerald-700">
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

        {/* Clean Verified Metrics Strip */}
        <section className="border-b border-[#eaecf0] bg-[#fafafa]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#eaecf0] sm:grid-cols-4 sm:divide-y-0">
            {[
              {
                label: "Customer Records",
                value: formatNumber(datasetSummary.totalCustomers),
                note: "IBM Telco dataset",
                tone: "text-[#101828]",
              },
              {
                label: "Observed Churn Rate",
                value: formatPct(datasetSummary.churnRatePct),
                note: `${formatNumber(datasetSummary.churnedCustomers)} churned accounts`,
                tone: "text-rose-600",
              },
              {
                label: "Model Accuracy",
                value: formatRatioPct(bestModel.accuracy),
                note: bestModelName,
                tone: "text-[#101828]",
              },
              {
                label: "Test ROC-AUC",
                value: formatRatioPct(bestModel.rocAuc),
                note: `F1 ${formatRatioPct(bestModel.f1)} · n=${formatNumber(datasetSummary.testSize)}`,
                tone: "text-emerald-700",
              },
            ].map((stat) => (
              <div key={stat.label} className="px-6 py-8 sm:px-8">
                <p className="text-[12px] font-medium text-[#667085]">
                  {stat.label}
                </p>
                <p
                  className={`tabular-nums mt-2 text-[28px] font-semibold tracking-[-0.03em] sm:text-[32px] ${stat.tone}`}
                >
                  {stat.value}
                </p>
                <p className="mt-1 text-[12px] text-[#98a2b3]">{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11.5px] font-semibold tracking-[0.08em] text-emerald-700 uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-2.5 text-[28px] font-semibold tracking-[-0.03em] text-[#101828] sm:text-[32px]">
              Everything you need to understand and prevent churn
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#667085]">
              Every metric, chart, and explanation connects directly to your
              original Python pipeline, SQLite database, and SHAP outputs.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="card-surface card-surface-hover group flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#eaecf0] bg-[#f9fafb] text-[#475467] transition-colors group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-5 text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#667085]">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#344054] transition-colors group-hover:text-emerald-700">
                    Open module
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Minimal Workflow Band */}
        <section className="border-y border-[#eaecf0] bg-[#fafafa]">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11.5px] font-semibold tracking-[0.08em] text-emerald-700 uppercase">
                  How ChurnIQ Works
                </p>
                <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-[#101828]">
                  From raw dataset to explainable predictions
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700 hover:text-emerald-800"
              >
                Read methodology
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s) => (
                <div key={s.num} className="card-surface p-6">
                  <span className="tabular-nums inline-flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200/70 bg-emerald-50 font-mono text-[11px] font-semibold text-emerald-700">
                    {s.num}
                  </span>
                  <h3 className="mt-4 text-[14.5px] font-semibold text-[#101828]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Light Minimal Closing CTA */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#eaecf0] bg-[#f9fafb] px-8 py-12 sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-[11.5px] font-semibold tracking-[0.08em] text-emerald-700 uppercase">
                Understand Churn. Predict Risk. Retain Customers.
              </p>
              <h2 className="mt-2.5 text-[26px] font-semibold tracking-[-0.03em] text-[#101828] sm:text-[30px]">
                Explore customer risk in real time
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#667085]">
                Inspect all 7,043 verified records, compare ML evaluation
                trade-offs, or score custom subscriber profiles instantly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/predict"
                className="btn-primary px-5 py-3 text-[13.5px]"
              >
                Try Churn Prediction
              </Link>
              <Link
                href="/dashboard"
                className="btn-secondary px-5 py-3 text-[13.5px]"
              >
                Explore Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Clean SaaS Footer */}
      <footer className="border-t border-[#eaecf0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <ChurnIQLogo />
            <p className="mt-2 text-[12.5px] text-[#667085]">
              Understand Churn. Predict Risk. Retain Customers.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] font-medium text-[#667085]">
            <Link href="/dashboard" className="hover:text-[#101828]">
              Dashboard
            </Link>
            <Link href="/predict" className="hover:text-[#101828]">
              Prediction
            </Link>
            <Link href="/customers" className="hover:text-[#101828]">
              Customers
            </Link>
            <Link href="/model" className="hover:text-[#101828]">
              Model
            </Link>
            <Link href="/explainability" className="hover:text-[#101828]">
              Explainability
            </Link>
            <Link href="/dataset" className="hover:text-[#101828]">
              Dataset
            </Link>
            <Link href="/about" className="hover:text-[#101828]">
              About
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
