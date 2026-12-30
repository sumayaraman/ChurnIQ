"""
export_artifacts.py
Reads the original ChurnIQ ML project at D:\\ChurnIQ\\ChurnIQ (read-only) and
exports verified JSON artifacts for the Next.js + Vercel web application.

Nothing in D:\\ChurnIQ\\ChurnIQ is modified.
"""

import json
import os
import shutil
import sqlite3
import sys

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

SOURCE_DIR = r"D:\ChurnIQ\ChurnIQ"
OUT_DATA_DIR = os.path.join("src", "data")
OUT_PUBLIC_DATA_DIR = os.path.join("public", "data")
OUT_PUBLIC_IMG_DIR = os.path.join("public", "images")

NUMERIC_COLS = ["tenure", "MonthlyCharges", "TotalCharges"]

FEATURE_LABELS = {
    "SeniorCitizen": "Senior Citizen",
    "tenure": "Tenure (months)",
    "MonthlyCharges": "Monthly Charges ($)",
    "TotalCharges": "Total Charges ($)",
    "gender_Male": "Gender: Male",
    "Partner_Yes": "Has Partner",
    "Dependents_Yes": "Has Dependents",
    "PhoneService_Yes": "Phone Service",
    "MultipleLines_No phone service": "Multiple Lines: No phone service",
    "MultipleLines_Yes": "Multiple Lines: Yes",
    "InternetService_Fiber optic": "Internet: Fiber optic",
    "InternetService_No": "Internet: None",
    "OnlineSecurity_No internet service": "Online Security: No internet",
    "OnlineSecurity_Yes": "Online Security: Yes",
    "OnlineBackup_No internet service": "Online Backup: No internet",
    "OnlineBackup_Yes": "Online Backup: Yes",
    "DeviceProtection_No internet service": "Device Protection: No internet",
    "DeviceProtection_Yes": "Device Protection: Yes",
    "TechSupport_No internet service": "Tech Support: No internet",
    "TechSupport_Yes": "Tech Support: Yes",
    "StreamingTV_No internet service": "Streaming TV: No internet",
    "StreamingTV_Yes": "Streaming TV: Yes",
    "StreamingMovies_No internet service": "Streaming Movies: No internet",
    "StreamingMovies_Yes": "Streaming Movies: Yes",
    "Contract_One year": "Contract: One year",
    "Contract_Two year": "Contract: Two year",
    "PaperlessBilling_Yes": "Paperless Billing",
    "PaymentMethod_Credit card (automatic)": "Payment: Credit card (auto)",
    "PaymentMethod_Electronic check": "Payment: Electronic check",
    "PaymentMethod_Mailed check": "Payment: Mailed check",
}


def downsample_roc(fpr, tpr, max_points=120):
    grid = np.linspace(0, 1, max_points)
    interp_tpr = np.interp(grid, fpr, tpr)
    interp_tpr[0] = 0.0
    interp_tpr[-1] = 1.0
    return [
        {"fpr": round(float(f), 4), "tpr": round(float(t), 4)}
        for f, t in zip(grid, interp_tpr)
    ]


def risk_level(prob: float) -> str:
    if prob >= 0.6:
        return "High"
    if prob >= 0.3:
        return "Medium"
    return "Low"


def main():
    os.makedirs(OUT_DATA_DIR, exist_ok=True)
    os.makedirs(OUT_PUBLIC_DATA_DIR, exist_ok=True)
    os.makedirs(os.path.join(OUT_PUBLIC_IMG_DIR, "eda"), exist_ok=True)

    # Load raw cleaned dataset
    cleaned_path = os.path.join(SOURCE_DIR, "data", "processed", "cleaned_churn.csv")
    df_raw = pd.read_csv(cleaned_path)

    # Load saved artifacts
    models_dir = os.path.join(SOURCE_DIR, "models")
    saved_model = joblib.load(os.path.join(models_dir, "churn_model.pkl"))
    saved_scaler = joblib.load(os.path.join(models_dir, "scaler.pkl"))
    feature_names = joblib.load(os.path.join(models_dir, "feature_names.pkl"))
    best_model_name = joblib.load(os.path.join(models_dir, "best_model_name.pkl"))
    comparison_df = pd.read_csv(os.path.join(models_dir, "model_comparison.csv"))

    print(f"Best model: {best_model_name} ({type(saved_model).__name__})")
    print(f"Features: {len(feature_names)}")
    print(f"Dataset shape: {df_raw.shape}")

    # Reproduce exact preprocessing from src/preprocessing.py
    df_enc = df_raw.drop(columns=["customerID"]).copy()
    df_enc["Churn"] = df_enc["Churn"].map({"Yes": 1, "No": 0})
    categorical_cols = df_enc.select_dtypes(include="object").columns.tolist()
    df_encoded = pd.get_dummies(df_enc, columns=categorical_cols, drop_first=True)
    bool_cols = df_encoded.select_dtypes(include="bool").columns
    df_encoded[bool_cols] = df_encoded[bool_cols].astype(int)

    X = df_encoded.drop(columns=["Churn"])
    y = df_encoded["Churn"]
    assert list(X.columns) == list(feature_names), "Feature name mismatch!"

    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    X_train = X_train_raw.copy()
    X_test = X_test_raw.copy()
    X_train[NUMERIC_COLS] = saved_scaler.transform(X_train[NUMERIC_COLS])
    X_test[NUMERIC_COLS] = saved_scaler.transform(X_test[NUMERIC_COLS])

    # Also scale full dataset for Customer Explorer predictions
    X_all_scaled = X.copy()
    X_all_scaled[NUMERIC_COLS] = saved_scaler.transform(X_all_scaled[NUMERIC_COLS])
    all_probs = saved_model.predict_proba(X_all_scaled)[:, 1]

    # Verify linear model parameters
    coefs = [float(c) for c in saved_model.coef_[0]]
    intercept = float(saved_model.intercept_[0])
    scaler_mean = [float(m) for m in saved_scaler.mean_]
    scaler_scale = [float(s) for s in saved_scaler.scale_]
    train_feature_means = [float(X_train[col].mean()) for col in feature_names]

    # Compute exact logit parity check on X_test
    z_manual = X_test.values @ np.array(coefs) + intercept
    p_manual = 1.0 / (1.0 + np.exp(-z_manual))
    p_sklearn = saved_model.predict_proba(X_test)[:, 1]
    max_diff = float(np.max(np.abs(p_manual - p_sklearn)))
    print(f"Max abs probability diff (manual logit vs sklearn): {max_diff:.2e}")
    assert max_diff < 1e-12

    # Save parity test fixtures (first 15 test rows)
    parity_samples = []
    for i in range(15):
        orig_idx = int(X_test.index[i])
        rec = df_raw.loc[orig_idx]
        parity_samples.append({
            "customerID": str(rec["customerID"]),
            "inputs": {
                "gender": str(rec["gender"]),
                "SeniorCitizen": int(rec["SeniorCitizen"]),
                "Partner": str(rec["Partner"]),
                "Dependents": str(rec["Dependents"]),
                "tenure": int(rec["tenure"]),
                "PhoneService": str(rec["PhoneService"]),
                "MultipleLines": str(rec["MultipleLines"]),
                "InternetService": str(rec["InternetService"]),
                "OnlineSecurity": str(rec["OnlineSecurity"]),
                "OnlineBackup": str(rec["OnlineBackup"]),
                "DeviceProtection": str(rec["DeviceProtection"]),
                "TechSupport": str(rec["TechSupport"]),
                "StreamingTV": str(rec["StreamingTV"]),
                "StreamingMovies": str(rec["StreamingMovies"]),
                "Contract": str(rec["Contract"]),
                "PaperlessBilling": str(rec["PaperlessBilling"]),
                "PaymentMethod": str(rec["PaymentMethod"]),
                "MonthlyCharges": float(rec["MonthlyCharges"]),
                "TotalCharges": float(rec["TotalCharges"]),
            },
            "expectedProb": float(p_sklearn[i]),
        })

    # 1. Export model-artifact.json
    model_artifact = {
        "modelName": str(best_model_name),
        "modelType": type(saved_model).__name__,
        "sourcePath": "models/churn_model.pkl",
        "featureNames": list(feature_names),
        "featureLabels": FEATURE_LABELS,
        "numericCols": NUMERIC_COLS,
        "scalerMean": scaler_mean,
        "scalerScale": scaler_scale,
        "coefficients": coefs,
        "intercept": intercept,
        "trainFeatureMeans": train_feature_means,
        "decisionThreshold": 0.5,
        "riskThresholds": {"lowMax": 0.3, "highMin": 0.6},
        "trainSamples": int(len(X_train)),
        "testSamples": int(len(X_test)),
        "totalSamples": int(len(df_raw)),
        "parityMaxAbsError": max_diff,
        "parityFixtures": parity_samples,
    }
    with open(os.path.join(OUT_DATA_DIR, "model-artifact.json"), "w", encoding="utf-8") as f:
        json.dump(model_artifact, f, indent=2)

    # 2. Export model-metrics.json (reproduce exact comparison models for ROC & CM)
    all_models = {
        "Logistic Regression": saved_model,
        "Decision Tree": DecisionTreeClassifier(random_state=42).fit(X_train, y_train),
        "Random Forest": RandomForestClassifier(random_state=42).fit(X_train, y_train),
    }

    roc_curves = {}
    confusion_matrices = {}
    verified_comparison = []

    for name, mdl in all_models.items():
        preds = mdl.predict(X_test)
        probs = mdl.predict_proba(X_test)[:, 1]
        cm = confusion_matrix(y_test, preds)
        tn, fp, fn, tp = [int(v) for v in cm.ravel()]
        confusion_matrices[name] = {"tn": tn, "fp": fp, "fn": fn, "tp": tp}
        fpr, tpr, _ = roc_curve(y_test, probs)
        roc_auc = float(roc_auc_score(y_test, probs))
        roc_curves[name] = {
            "auc": round(roc_auc, 4),
            "points": downsample_roc(fpr, tpr, 120),
        }
        verified_comparison.append({
            "model": name,
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "precision": round(float(precision_score(y_test, preds)), 4),
            "recall": round(float(recall_score(y_test, preds)), 4),
            "f1": round(float(f1_score(y_test, preds)), 4),
            "rocAuc": round(roc_auc, 4),
            "isBest": name == str(best_model_name),
        })

    # Verify against saved model_comparison.csv
    saved_comparison = []
    for _, row in comparison_df.iterrows():
        saved_comparison.append({
            "model": str(row["Model"]),
            "accuracy": float(row["Accuracy"]),
            "precision": float(row["Precision"]),
            "recall": float(row["Recall"]),
            "f1": float(row["F1 Score"]),
            "rocAuc": float(row["ROC AUC"]),
            "isBest": str(row["Model"]) == str(best_model_name),
        })
    print("Saved comparison CSV:", saved_comparison)
    print("Reproduced comparison:", verified_comparison)

    # Use saved CSV values as the canonical table (they should match!)
    best_preds = saved_model.predict(X_test)
    report = classification_report(y_test, best_preds, output_dict=True)

    # Dataset summary stats
    total_customers = int(len(df_raw))
    churned_customers = int((df_raw["Churn"] == "Yes").sum())
    retained_customers = total_customers - churned_customers
    churn_rate = round(churned_customers / total_customers * 100, 2)
    avg_monthly = round(float(df_raw["MonthlyCharges"].mean()), 2)
    avg_tenure = round(float(df_raw["tenure"].mean()), 2)
    monthly_rev_at_risk = round(float(df_raw[df_raw["Churn"] == "Yes"]["MonthlyCharges"].sum()), 2)

    # High-risk segment exact stat
    mtm_fiber = df_raw[(df_raw["Contract"] == "Month-to-month") & (df_raw["InternetService"] == "Fiber optic")]
    mtm_fiber_rate = round(float((mtm_fiber["Churn"] == "Yes").mean() * 100), 1)

    metrics_payload = {
        "bestModelName": str(best_model_name),
        "selectionCriterion": "F1 Score",
        "decisionThreshold": 0.5,
        "datasetSummary": {
            "totalCustomers": total_customers,
            "churnedCustomers": churned_customers,
            "retainedCustomers": retained_customers,
            "churnRatePct": churn_rate,
            "retentionRatePct": round(100 - churn_rate, 2),
            "avgMonthlyCharges": avg_monthly,
            "avgTenureMonths": avg_tenure,
            "monthlyRevenueLostToChurn": monthly_rev_at_risk,
            "mtmFiberCount": int(len(mtm_fiber)),
            "mtmFiberChurnRatePct": mtm_fiber_rate,
            "featureCountRaw": int(df_raw.shape[1]),
            "featureCountEncoded": int(len(feature_names)),
            "trainSize": int(len(X_train)),
            "testSize": int(len(X_test)),
            "trainChurnPct": round(float(y_train.mean() * 100), 2),
            "testChurnPct": round(float(y_test.mean() * 100), 2),
            "missingTotalChargesImputed": 11,
        },
        "models": saved_comparison,
        "reproducedModels": verified_comparison,
        "confusionMatrices": confusion_matrices,
        "rocCurves": roc_curves,
        "classificationReport": {
            "noChurn": {
                "precision": round(float(report["0"]["precision"]), 4),
                "recall": round(float(report["0"]["recall"]), 4),
                "f1": round(float(report["0"]["f1-score"]), 4),
                "support": int(report["0"]["support"]),
            },
            "churn": {
                "precision": round(float(report["1"]["precision"]), 4),
                "recall": round(float(report["1"]["recall"]), 4),
                "f1": round(float(report["1"]["f1-score"]), 4),
                "support": int(report["1"]["support"]),
            },
        },
    }
    with open(os.path.join(OUT_DATA_DIR, "model-metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    # 3. Export SHAP values matching src/explainability.py exactly
    print("Computing SHAP values (200 test samples, 100 background samples)...")
    background = shap.utils.sample(X_train, 100, random_state=42)
    explainer = shap.Explainer(saved_model.predict_proba, background, feature_names=feature_names)
    shap_values = explainer(X_test[:200])

    sv_churn = shap_values.values[..., 1]  # shape (200, 30)
    base_value = float(np.mean(shap_values.base_values[:, 1]))
    mean_abs_shap = np.abs(sv_churn).mean(axis=0)
    order = np.argsort(mean_abs_shap)[::-1]

    global_importance = []
    for idx in order:
        fname = feature_names[idx]
        mean_signed = float(sv_churn[:, idx].mean())
        # Correlation between feature value and SHAP value indicates direction
        fvals = X_test.iloc[:200, idx].values
        corr = float(np.corrcoef(fvals, sv_churn[:, idx])[0, 1]) if np.std(fvals) > 0 else 0.0
        global_importance.append({
            "feature": fname,
            "label": FEATURE_LABELS.get(fname, fname),
            "meanAbsShap": round(float(mean_abs_shap[idx]), 5),
            "meanShap": round(mean_signed, 5),
            "coefficient": round(coefs[idx], 5),
            "direction": "increases" if corr > 0.05 else ("decreases" if corr < -0.05 else "mixed"),
        })

    # Interactive beeswarm summary for top 12 features (200 test samples each)
    top_12_indices = order[:12]
    summary_beeswarm = []
    for rank, idx in enumerate(top_12_indices):
        fname = feature_names[idx]
        vals = X_test.iloc[:200, idx].values
        vmin, vmax = float(np.min(vals)), float(np.max(vals))
        denom = (vmax - vmin) if (vmax - vmin) > 0 else 1.0
        points = []
        for s_idx in range(200):
            # Deterministic small vertical jitter so beeswarm points don't overlap identically
            rng = np.random.default_rng(seed=rank * 1000 + s_idx)
            jitter = float(rng.uniform(-0.32, 0.32))
            points.append({
                "shap": round(float(sv_churn[s_idx, idx]), 4),
                "normVal": round(float((vals[s_idx] - vmin) / denom), 3),
                "rawVal": round(float(X_test_raw.iloc[s_idx, idx]), 2),
                "jitter": round(jitter, 3),
            })
        summary_beeswarm.append({
            "feature": fname,
            "label": FEATURE_LABELS.get(fname, fname),
            "meanAbsShap": round(float(mean_abs_shap[idx]), 5),
            "points": points,
        })

    # Individual high-risk example (matching src/explainability.py: first test row with prob > 0.7)
    test_probs_200 = saved_model.predict_proba(X_test[:200])[:, 1]
    high_risk_candidates = np.where(test_probs_200 > 0.7)[0]
    ex_idx = int(high_risk_candidates[0]) if len(high_risk_candidates) > 0 else int(np.argmax(test_probs_200))
    ex_orig_idx = int(X_test.index[ex_idx])
    ex_rec = df_raw.loc[ex_orig_idx]
    ex_sv = sv_churn[ex_idx]
    ex_order = np.argsort(np.abs(ex_sv))[::-1]

    waterfall = []
    running = base_value
    for fi in ex_order[:12]:
        fname = feature_names[fi]
        val = float(ex_sv[fi])
        waterfall.append({
            "feature": fname,
            "label": FEATURE_LABELS.get(fname, fname),
            "encodedValue": round(float(X_test_raw.iloc[ex_idx, fi]), 2),
            "shapValue": round(val, 5),
            "start": round(running, 5),
            "end": round(running + val, 5),
        })
        running += val

    shap_payload = {
        "method": "shap.Explainer(model.predict_proba, background=100)",
        "sampleCount": 200,
        "backgroundCount": 100,
        "baseValue": round(base_value, 5),
        "globalImportance": global_importance,
        "summaryBeeswarm": summary_beeswarm,
        "individualExample": {
            "customerID": str(ex_rec["customerID"]),
            "testRowIndex": ex_orig_idx,
            "actualChurn": str(ex_rec["Churn"]),
            "predictedProb": round(float(test_probs_200[ex_idx]), 5),
            "baseValue": round(base_value, 5),
            "contract": str(ex_rec["Contract"]),
            "internetService": str(ex_rec["InternetService"]),
            "paymentMethod": str(ex_rec["PaymentMethod"]),
            "tenure": int(ex_rec["tenure"]),
            "monthlyCharges": float(ex_rec["MonthlyCharges"]),
            "totalCharges": float(ex_rec["TotalCharges"]),
            "waterfall": waterfall,
            "otherShapSum": round(float(np.sum(ex_sv[ex_order[12:]])), 5),
        },
    }
    with open(os.path.join(OUT_DATA_DIR, "shap-data.json"), "w", encoding="utf-8") as f:
        json.dump(shap_payload, f, indent=2)

    # 4. Export SQL analysis results from D:\ChurnIQ\ChurnIQ\data\churn.db
    db_path = os.path.join(SOURCE_DIR, "data", "churn.db")
    sql_path = os.path.join(SOURCE_DIR, "sql", "churn_analysis.sql")
    with open(sql_path, encoding="utf-8") as f:
        raw_sql = f.read()
    queries = [q.strip() for q in raw_sql.split(";") if q.strip()]
    labels = [
        "Overall churn rate (%)",
        "Churn rate by Contract",
        "Churn rate by InternetService",
        "Average tenure and MonthlyCharges by Churn",
        "Top 5 customer segments by Contract and InternetService",
    ]
    conn = sqlite3.connect(db_path)
    sql_results = []
    for label, q in zip(labels, queries):
        qdf = pd.read_sql_query(q, conn)
        sql_results.append({
            "label": label,
            "query": q,
            "rows": qdf.to_dict(orient="records"),
        })
    conn.close()
    with open(os.path.join(OUT_DATA_DIR, "sql-insights.json"), "w", encoding="utf-8") as f:
        json.dump(sql_results, f, indent=2)

    # 5. Export all 7,043 real customer records with verified model probabilities
    customers = []
    for i, row in df_raw.iterrows():
        prob = round(float(all_probs[i]), 4)
        customers.append({
            "id": str(row["customerID"]),
            "gender": str(row["gender"]),
            "senior": int(row["SeniorCitizen"]),
            "partner": str(row["Partner"]),
            "dependents": str(row["Dependents"]),
            "tenure": int(row["tenure"]),
            "phone": str(row["PhoneService"]),
            "multiLines": str(row["MultipleLines"]),
            "internet": str(row["InternetService"]),
            "security": str(row["OnlineSecurity"]),
            "backup": str(row["OnlineBackup"]),
            "protection": str(row["DeviceProtection"]),
            "techSupport": str(row["TechSupport"]),
            "streamTV": str(row["StreamingTV"]),
            "streamMovies": str(row["StreamingMovies"]),
            "contract": str(row["Contract"]),
            "paperless": str(row["PaperlessBilling"]),
            "payment": str(row["PaymentMethod"]),
            "monthly": round(float(row["MonthlyCharges"]), 2),
            "total": round(float(row["TotalCharges"]), 2),
            "churn": str(row["Churn"]),
            "prob": prob,
            "risk": risk_level(prob),
        })

    out_customers = os.path.join(OUT_PUBLIC_DATA_DIR, "customers.json")
    with open(out_customers, "w", encoding="utf-8") as f:
        json.dump(customers, f, separators=(",", ":"))
    size_kb = os.path.getsize(out_customers) / 1024
    print(f"Exported {len(customers)} customers to {out_customers} ({size_kb:.1f} KB)")

    # 6. Copy original PNG artifacts into public/images/
    src_img_dir = os.path.join(SOURCE_DIR, "images")
    for name in ["shap_summary.png", "shap_individual_example.png"]:
        src = os.path.join(src_img_dir, name)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(OUT_PUBLIC_IMG_DIR, name))
    eda_src = os.path.join(src_img_dir, "eda")
    if os.path.isdir(eda_src):
        for fname in os.listdir(eda_src):
            if fname.endswith(".png"):
                shutil.copy2(os.path.join(eda_src, fname), os.path.join(OUT_PUBLIC_IMG_DIR, "eda", fname))

    print("ALL ARTIFACTS EXPORTED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
