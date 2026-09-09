"""
model.py
Trains three classification models, compares them, and saves the best
performer (by F1-score) along with its scaler and feature names.
"""

import os
import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
)

from preprocessing import get_prepared_data

MODELS_DIR = "models"


def evaluate(name, model, X_test, y_test):
    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]
    return {
        "Model": name,
        "Accuracy": accuracy_score(y_test, preds),
        "Precision": precision_score(y_test, preds),
        "Recall": recall_score(y_test, preds),
        "F1 Score": f1_score(y_test, preds),
        "ROC AUC": roc_auc_score(y_test, probs),
    }


def main():
    X_train, X_test, y_train, y_test, scaler, feature_names = get_prepared_data()

    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Decision Tree": DecisionTreeClassifier(random_state=42),
        "Random Forest": RandomForestClassifier(random_state=42),
    }

    results = []
    fitted_models = {}
    for name, model in models.items():
        model.fit(X_train, y_train)
        fitted_models[name] = model
        results.append(evaluate(name, model, X_test, y_test))

    results_df = pd.DataFrame(results).set_index("Model").round(4)
    print("Model comparison table:")
    print(results_df)

    best_model_name = results_df["F1 Score"].idxmax()
    best_model = fitted_models[best_model_name]
    print(f"\nBest model by F1 Score: {best_model_name}")

    os.makedirs(MODELS_DIR, exist_ok=True)
    joblib.dump(best_model, f"{MODELS_DIR}/churn_model.pkl")
    joblib.dump(scaler, f"{MODELS_DIR}/scaler.pkl")
    joblib.dump(feature_names, f"{MODELS_DIR}/feature_names.pkl")
    joblib.dump(best_model_name, f"{MODELS_DIR}/best_model_name.pkl")
    results_df.to_csv(f"{MODELS_DIR}/model_comparison.csv")
    print(f"\nSaved model, scaler, feature names, and comparison table to {MODELS_DIR}/")


if __name__ == "__main__":
    main()
