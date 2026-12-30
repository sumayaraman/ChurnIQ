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
        "Slice all 7,043 IBM Telco records by contract, internet service, payment method, gender, and tenure in real time.",
    },
    {
      href: "/predict",
      icon: Activity,
      title: "Churn Prediction",
      description:
        "Score subscriber profiles using the exact trained Logistic Regression weights and StandardScaler pipeline from Python.",
    },
    {
      href: "/customers",
      icon: Users,
      title: "Customer Explorer",
      description:
        "Search, sort, and inspect every customer with actual churn outcomes, predicted risk, and feature-level drivers.",
    },
    {
      href: "/model",
      icon: ShieldCheck,
      title: "Model Performance",
      description:
        "Compare Logistic Regression, Decision Tree, and Random Forest via verified confusion matrices and ROC curves.",
    },
    {
      href: "/explainability",
      icon: Sparkles,
      title: "Explainability (SHAP)",
      description:
        "Inspect global feature importance, beeswarm distributions, and individual high-risk waterfall breakdowns.",
    },
    {
      href: "/dataset",
      icon: FileSpreadsheet,
      title: "Dataset & Batch Scoring",
      description:
        "Upload schema-compatible CSV files to validate columns, audit missing values, score rows in bulk, and export.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Clean & Structure",
      body: `${datasetSummary.missingTotalChargesImputed} blank TotalCharges entries (tenure = 0) imputed and queried in SQLite.`,
    },
    {
      num: "02",
      title: "Encode & Scale",
      body: `One-hot encoding builds ${datasetSummary.featureCountEncoded} features with stratified 80/20 split and StandardScaler.`,
    },
    {
      num: "03",
      title: "Evaluate & Select",
      body: `${bestModelName} led on F1 (${formatRatioPct(bestModel.f1)}) and ROC-AUC (${formatRatioPct(bestModel.rocAuc)}) across ${formatNumber(datasetSummary.testSize)} test rows.`,
    },
    {
      num: "04",
      title: "Explain & Deploy",
      body: "Verified SHAP attributions and exact exported weights run natively in Next.js serverless routes.",
    },
  ];

  return (
    <div className="relative z-10 min-h-screen px-3 py-3 sm:px-5 sm:py-5">
      {/* Floating Glass Navbar */}
      <header className="glass-chrome sticky top-3 z-40 mx-auto flex h-[64px] max-w-7xl items-center justify-between rounded-full px-5 sm:px-6">
        <Link href="/" className="focus-visible:rounded-lg">
          <ChurnIQLogo />
        </Link>

        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-6 text-[13.5px] font-medium text-[#9bb4b8] md:flex"
        >
          <Link href="/dashboard" className="transition-colors hover:text-[#f3fafa]">
            Dashboard
          </Link>
          <Link href="/customers" className="transition-colors hover:text-[#f3fafa]">
            Customers
          </Link>
          <Link href="/predict" className="transition-colors hover:text-[#f3fafa]">
            Prediction
          </Link>
          <Link href="/model" className="transition-colors hover:text-[#f3fafa]">
            Model
          </Link>
          <Link href="/explainability" className="transition-colors hover:text-[#f3fafa]">
            Explainability
          </Link>
          <Link href="/about" className="transition-colors hover:text-[#f3fafa]">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/predict"
            className="btn-secondary hidden px-4 py-2 text-[12.5px] sm:inline-flex"
          >
            Try Prediction
          </Link>
          <Link href="/dashboard" className="btn-primary px-4 py-2 text-[12.5px]">
            <span>Open Dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl">
        {/* Hero */}
        <section className="ocean-grid-whisper relative mt-6 overflow-hidden rounded-[32px] border border-white/[0.1] bg-white/[0.018] px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge variant="aqua" className="mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-[#62dde0] shadow-[0_0_8px_rgba(98,221,224,0.9)]" />
                Verified ML · SHAP Explainability · IBM Telco
              </Badge>

              <h1 className="text-[40px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#f3fafa] sm:text-[54px]">
                Predict Customer Churn Before It Happens.
              </h1>

              <p className="mt-5 max-w-xl text-[16px] leading-[1.68] text-[#9bb4b8]">
                ChurnIQ transforms raw telecom subscriber data into crystal-clear
                retention intelligence. Explore verified patterns across{" "}
                <span className="tabular-nums font-medium text-[#f3fafa]">
                  {formatNumber(datasetSummary.totalCustomers)}
                </span>{" "}
                customers, score risk through the real scikit-learn model, and
                explain every factor with SHAP.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/dashboard" className="btn-primary px-6 py-3 text-[14px]">
                  <span>Explore Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/predict" className="btn-secondary px-6 py-3 text-[14px]">
                  <Activity className="h-4 w-4 text-[#a0f0ec]" />
                  <span>Try Churn Prediction</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#89a7ac]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#62dde0]" />
                  Real exported sklearn weights
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#62dde0]" />
                  Zero fabricated metrics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#62dde0]" />
                  SHAP Explainable AI
                </span>
              </div>
            </div>

            {/* Layered Liquid Glass Preview Window */}
            <div className="lg:col-span-6">
              <div className="card-surface overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.1] bg-white/[0.04] px-5 py-3.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </div>
                  <span className="rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-0.5 text-[11px] font-medium text-[#9bb4b8]">
                    churniq / verified-snapshot
                  </span>
                  <Badge variant="aqua">Live</Badge>
                </div>

                <div className="grid gap-4 p-6 sm:grid-cols-2">
                  <div className="glass-inset p-4">
                    <p className="text-[11px] font-medium text-[#89a7ac]">
                      Retention Rate
                    </p>
                    <p className="tabular-nums mt-1.5 text-[28px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                      {formatPct(datasetSummary.retentionRatePct)}
                    </p>
                    <p className="mt-1 text-[11.5px] font-medium text-[#62dde0]">
                      {formatNumber(datasetSummary.retainedCustomers)} retained
                    </p>
                  </div>
                  <div className="glass-inset p-4">
                    <p className="text-[11px] font-medium text-[#89a7ac]">
                      Test ROC-AUC
                    </p>
                    <p className="tabular-nums mt-1.5 text-[28px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                      {formatRatioPct(bestModel.rocAuc, 2)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#9bb4b8]">
                      {bestModelName}
                    </p>
                  </div>
                </div>

                <div className="space-y-5 border-t border-white/[0.08] px-6 py-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#f3fafa]">
                        Churn Rate by Contract (SQLite)
                      </span>
                      <span className="text-[#78989e]">% churned</span>
                    </div>
                    <div className="space-y-3">
                      {contractRows.map((row) => {
                        const rate = Number(row.churn_rate_pct);
                        const barClass =
                          rate > 30
                            ? "bg-gradient-to-r from-rose-400/70 to-rose-300"
                            : rate > 10
                            ? "bg-gradient-to-r from-[#62dde0]/45 to-[#a0f0ec]/70"
                            : "bg-gradient-to-r from-emerald-400/70 to-[#62dde0]";
                        return (
                          <div key={String(row.Contract)}>
                            <div className="mb-1.5 flex justify-between text-[12px]">
                              <span className="font-medium text-[#c8dce0]">
                                {String(row.Contract)}
                              </span>
                              <span className="tabular-nums font-semibold text-[#f3fafa]">
                                {rate.toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                              <div
                                className={`h-full rounded-full ${barClass}`}
                                style={{ width: `${Math.min(rate * 2, 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.08] pt-4">
                    <div className="mb-2.5 flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#f3fafa]">
                        Top Global SHAP Drivers
                      </span>
                      <span className="text-[#78989e]">Mean |SHAP|</span>
                    </div>
                    <div className="glass-inset divide-y divide-white/[0.08]">
                      {topShap.map((item) => (
                        <div
                          key={item.feature}
                          className="flex items-center justify-between px-3.5 py-2 text-[12px]"
                        >
                          <span className="truncate font-medium text-[#d1e5e7]">
                            {item.label}
                          </span>
                          <span className="tabular-nums ml-3 font-mono text-[11px] text-[#a0f0ec]">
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

        {/* Verified KPI Strip */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Customers",
              value: formatNumber(datasetSummary.totalCustomers),
              note: "IBM Telco dataset",
              highlight: false,
            },
            {
              label: "Churn Rate",
              value: formatPct(datasetSummary.churnRatePct),
              note: `${formatNumber(datasetSummary.churnedCustomers)} churned accounts`,
              highlight: false,
            },
            {
              label: "Model Accuracy",
              value: formatRatioPct(bestModel.accuracy, 2),
              note: bestModelName,
              highlight: true,
            },
            {
              label: "ROC-AUC",
              value: formatRatioPct(bestModel.rocAuc, 2),
              note: `F1 ${formatRatioPct(bestModel.f1, 2)} · n=${formatNumber(datasetSummary.testSize)}`,
              highlight: true,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`card-surface card-surface-hover p-6 ${
                stat.highlight ? "glass-card-aqua" : ""
              }`}
            >
              <p className="text-[12px] font-medium text-[#9bb4b8]">
                {stat.label}
              </p>
              <p className="tabular-nums mt-2.5 text-[30px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                {stat.value}
              </p>
              <p className="mt-1.5 text-[12px] text-[#89a7ac]">{stat.note}</p>
            </div>
          ))}
        </section>

        {/* Capabilities Grid */}
        <section className="py-20">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#62dde0] uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-2.5 text-[28px] font-semibold tracking-[-0.03em] text-[#f3fafa] sm:text-[34px]">
              Layered intelligence across every stage of retention
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#9bb4b8]">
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
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#a0f0ec]/25 bg-[#62dde0]/[0.12] text-[#a0f0ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors group-hover:bg-[#62dde0]/[0.2]">
                      <Icon className="h-[19px] w-[19px]" strokeWidth={1.7} />
                    </div>
                    <h3 className="mt-5 text-[16px] font-semibold tracking-[-0.01em] text-[#f3fafa]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#9bb4b8]">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#a0f0ec]">
                    Open module
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Workflow */}
        <section className="pb-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#62dde0] uppercase">
                ML Architecture
              </p>
              <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                From raw dataset to explainable glass analytics
              </h2>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#a0f0ec] hover:text-[#f3fafa]"
            >
              Read methodology
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="card-surface p-6">
                <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#a0f0ec]/30 bg-[#62dde0]/14 font-mono text-[11px] font-semibold text-[#a0f0ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  {s.num}
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-[#f3fafa]">
                  {s.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#9bb4b8]">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Glass CTA */}
        <section className="pb-16">
          <div className="card-surface glass-card-aqua flex flex-col items-start justify-between gap-8 px-8 py-12 sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#a0f0ec] uppercase">
                Understand Churn. Predict Risk. Retain Customers.
              </p>
              <h2 className="mt-2.5 text-[28px] font-semibold tracking-[-0.03em] text-[#f3fafa]">
                Experience real-time churn intelligence
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#a4bfc3]">
                Inspect all 7,043 records, evaluate model trade-offs, or test
                custom subscriber profiles with instant SHAP-aligned drivers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/predict" className="btn-primary px-6 py-3 text-[13.5px]">
                Try Churn Prediction
              </Link>
              <Link href="/dashboard" className="btn-secondary px-6 py-3 text-[13.5px]">
                Explore Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Glass Footer */}
      <footer className="glass-chrome mx-auto flex max-w-7xl flex-col gap-6 rounded-[24px] px-7 py-8 md:flex-row md:items-center md:justify-between">
        <div>
          <ChurnIQLogo />
          <p className="mt-2 text-[12.5px] text-[#89a7ac]">
            Understand Churn. Predict Risk. Retain Customers.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] font-medium text-[#9bb4b8]">
          <Link href="/dashboard" className="hover:text-[#f3fafa]">
            Dashboard
          </Link>
          <Link href="/customers" className="hover:text-[#f3fafa]">
            Customers
          </Link>
          <Link href="/predict" className="hover:text-[#f3fafa]">
            Prediction
          </Link>
          <Link href="/model" className="hover:text-[#f3fafa]">
            Model
          </Link>
          <Link href="/explainability" className="hover:text-[#f3fafa]">
            Explainability
          </Link>
          <Link href="/dataset" className="hover:text-[#f3fafa]">
            Dataset
          </Link>
          <Link href="/about" className="hover:text-[#f3fafa]">
            About
          </Link>
        </div>
      </footer>
    </div>
  );
}
