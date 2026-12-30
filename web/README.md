# ChurnIQ — Customer Churn Intelligence Platform

**Understand Churn. Predict Risk. Retain Customers.**

ChurnIQ is a responsive, Vercel-ready SaaS web application built with **Next.js (App Router), TypeScript, Tailwind CSS, and Recharts** on top of the verified artifacts from the original **ChurnIQ** Python machine learning project (`D:\ChurnIQ\ChurnIQ`).

All metrics, SQL segment tables, SHAP attributions, and live predictions come directly from the real trained scikit-learn pipeline and the 7,043-record IBM Telco Customer Churn dataset — with **zero fabricated metrics or simulated predictions**.

---

## Features

- **Landing Page (`/`)** — Executive overview with verified dataset & model statistics, SQL/SHAP snapshot, capabilities, and workflow overview.
- **Analytics Dashboard (`/dashboard`)** — Interactive filters (Contract, Internet Service, Payment Method, Gender, Tenure) recalculating KPIs, 6 responsive Recharts visualizations, and SQLite-verified high-risk segment tables.
- **Customer Churn Prediction (`/predict`)** — Full 19-feature input form (with smart presets & validation) calling `POST /api/predict` powered by the exact exported `LogisticRegression` weights and `StandardScaler` parameters. Displays churn probability gauge, Low/Medium/High risk badge, exact log-odds feature contributions, and retention playbooks.
- **Customer Explorer (`/customers`)** — Searchable, filterable, sortable, paginated explorer across all 7,043 real IBM Telco subscribers with a slide-over detail drawer showing per-customer drivers and actual vs. predicted status.
- **Model Performance (`/model`)** — Verified hold-out test-set comparison (`Logistic Regression`, `Decision Tree`, `Random Forest`) from `models/model_comparison.csv`, interactive confusion matrices, multi-model ROC curves, and per-class classification report.
- **Explainable AI (`/explainability`)** — Interactive global Mean |SHAP| chart, beeswarm distribution plot (200 test samples, 100 background samples), individual high-risk waterfall explanation, and toggleable original Matplotlib SHAP PNGs.
- **Dataset Explorer (`/dataset`)** — Client-side CSV upload with PapaParse, IBM Telco schema validation, data quality audit, numeric summary stats, one-click 250-row sample loader, batch churn scoring using the real model, and CSV export.
- **About Project (`/about`)** — Business problem, dataset details, ML architecture, technology stack, and portfolio context.

---

## Why No Python Runtime Is Needed on Vercel

The best-performing model in `D:\ChurnIQ\ChurnIQ` is a `LogisticRegression` trained on 30 encoded features (`pd.get_dummies(..., drop_first=True)`) with `StandardScaler` on `tenure`, `MonthlyCharges`, and `TotalCharges`.

`scripts/export_artifacts.py` reads the original artifacts **read-only** and exports:

| Artifact | Purpose |
|----------|---------|
| `src/data/model-artifact.json` | Exact `coef_`, `intercept_`, `scaler.mean_`, `scaler.scale_`, feature order, and parity fixtures |
| `src/data/model-metrics.json` | Verified metrics from `model_comparison.csv`, confusion matrices, and ROC curves |
| `src/data/shap-data.json` | Global & individual SHAP values from `shap.Explainer(model.predict_proba, background)` |
| `src/data/sql-insights.json` | Live query results executed against `data/churn.db` (`sql/churn_analysis.sql`) |
| `public/data/customers.json` | All 7,043 cleaned IBM Telco records with precomputed model probabilities |
| `public/images/` | Unmodified original EDA & SHAP PNG exports |

Parity between TypeScript inference and `scikit-learn`'s `predict_proba` is verified by `npm run test:ml-parity` (max absolute difference `< 1e-12`).

---

## Verified Model Performance (Test Set, n = 1,409)

| Model | Accuracy | Precision | Recall | F1 Score | ROC-AUC |
|-------|----------|-----------|--------|----------|---------|
| **Logistic Regression (Deployed)** | 80.62% | 65.93% | 55.88% | **60.49%** | **84.22%** |
| Random Forest | 78.50% | 61.87% | 49.47% | 54.98% | 82.48% |
| Decision Tree | 72.53% | 48.25% | 47.86% | 48.05% | 64.60% |

---

## Local Setup

### Prerequisites
- Node.js `>= 20.0.0`
- (Optional) Python 3.10+ with `pandas`, `numpy`, `scikit-learn`, `joblib`, `shap` if re-exporting artifacts from `D:\ChurnIQ\ChurnIQ`

### Install & Run

```bash
npm install
npm run test:ml-parity
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npm run test:ml-parity   # Verify JS vs sklearn probability parity
npm run typecheck        # TypeScript strict check
npm run lint             # ESLint check
npm run build            # Production Next.js build
```

### Re-exporting Artifacts (Optional)

If you retrain the original Python model at `D:\ChurnIQ\ChurnIQ`, run:

```bash
python scripts/export_artifacts.py
npm run test:ml-parity
```

---

## API Routes

- `POST /api/predict` — Zod-validated endpoint scoring a 19-feature customer payload with the real trained model and returning probability, risk level, log-odds contributions, and retention actions.
- `GET /api/metrics` — Returns verified model metrics and SQLite insights.
- `GET /api/health` — Returns deployment health and active model metadata.

---

## Deploying to Vercel

No environment variables or external database credentials are required.

1. Push this directory (`churniq-web`) to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Confirm defaults:
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next`
4. Click **Deploy**.

### Security & Responsible AI Notes
- Zero secrets or API keys are used or exposed in frontend code.
- `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- Uploaded CSV files in `/dataset` are parsed and scored entirely client-side in the browser.
- Churn probabilities reflect historical patterns in the public IBM Telco dataset and serve as decision-support signals, not guarantees of causal outcomes.
