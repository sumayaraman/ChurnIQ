"""
explainability.py
Generates global and individual SHAP explanations for the saved model.
"""

import joblib
import numpy as np
import pandas as pd
import shap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from preprocessing import get_prepared_data

MODELS_DIR = "models"
IMG_DIR = "images"


def main():
    model = joblib.load(f"{MODELS_DIR}/churn_model.pkl")
    feature_names = joblib.load(f"{MODELS_DIR}/feature_names.pkl")

    X_train, X_test, y_train, y_test, scaler, _ = get_prepared_data()

    background = shap.utils.sample(X_train, 100, random_state=42)
    explainer = shap.Explainer(model.predict_proba, background, feature_names=feature_names)
    shap_values = explainer(X_test[:200])  # subset for speed

    # Global summary
    plt.figure()
    shap.summary_plot(shap_values[..., 1], X_test[:200], show=False)
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/shap_summary.png", bbox_inches="tight")
    plt.close()

    mean_abs_shap = np.abs(shap_values.values[..., 1]).mean(axis=0)
    importance = pd.Series(mean_abs_shap, index=feature_names).sort_values(ascending=False)
    print("Top 5 most important features by average absolute SHAP value:")
    print(importance.head(5))

    # Individual example: pick a high-risk customer
    probs = model.predict_proba(X_test)[:, 1]
    high_risk_idx = np.where(probs > 0.7)[0]
    if len(high_risk_idx) > 0:
        idx = high_risk_idx[0]
        row_id = X_test.index[idx]
        print(f"\nIndividual example test row: {row_id}")
        print(f"Individual churn probability: {probs[idx]:.4f}")

        plt.figure()
        shap.plots.waterfall(shap_values[idx, :, 1], show=False)
        plt.tight_layout()
        plt.savefig(f"{IMG_DIR}/shap_individual_example.png", bbox_inches="tight")
        plt.close()

    print(f"\nSaved images to {IMG_DIR}/shap_summary.png and {IMG_DIR}/shap_individual_example.png")


if __name__ == "__main__":
    main()
