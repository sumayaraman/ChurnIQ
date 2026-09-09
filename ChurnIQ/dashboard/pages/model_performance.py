import streamlit as st
import pandas as pd
import joblib
import plotly.express as px
from sklearn.metrics import confusion_matrix, roc_curve, auc
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "src")))
from preprocessing import get_prepared_data

MODELS_DIR = "models"


def render():
    st.title("🧠 Model Performance")

    comparison = pd.read_csv(f"{MODELS_DIR}/model_comparison.csv").set_index("Model")
    best_model_name = joblib.load(f"{MODELS_DIR}/best_model_name.pkl")

    st.subheader("Model Comparison")
    st.dataframe(comparison.style.highlight_max(axis=0, color="#264653"), use_container_width=True)
    st.caption(f"Best model selected (by F1 Score): **{best_model_name}**")

    model = joblib.load(f"{MODELS_DIR}/churn_model.pkl")
    X_train, X_test, y_train, y_test, scaler, feature_names = get_prepared_data()

    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]

    c1, c2 = st.columns(2)

    with c1:
        st.subheader("Confusion Matrix")
        cm = confusion_matrix(y_test, preds)
        fig = px.imshow(
            cm, text_auto=True,
            labels=dict(x="Predicted", y="Actual", color="Count"),
            x=["Stay", "Churn"], y=["Stay", "Churn"],
            color_continuous_scale="Blues",
        )
        st.plotly_chart(fig, use_container_width=True)

    with c2:
        st.subheader("ROC Curve")
        fpr, tpr, _ = roc_curve(y_test, probs)
        roc_auc = auc(fpr, tpr)
        fig2 = px.area(x=fpr, y=tpr, title=f"ROC Curve (AUC = {roc_auc:.3f})",
                        labels=dict(x="False Positive Rate", y="True Positive Rate"))
        fig2.add_shape(type="line", line=dict(dash="dash"), x0=0, x1=1, y0=0, y1=1)
        st.plotly_chart(fig2, use_container_width=True)
