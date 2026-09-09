import streamlit as st
import os

IMG_DIR = "images"


def render():
    st.title("🔎 Explainability & Business Insights")

    st.subheader("Global Feature Importance (SHAP)")
    st.caption("What generally influences the model's churn predictions?")
    path = f"{IMG_DIR}/shap_summary.png"
    if os.path.exists(path):
        st.image(path, use_container_width=True)
    else:
        st.info("Run src/explainability.py to generate this chart.")

    st.divider()

    st.subheader("Individual Prediction Example")
    st.caption("Why did the model flag this specific customer as high-risk?")
    path2 = f"{IMG_DIR}/shap_individual_example.png"
    if os.path.exists(path2):
        st.image(path2, use_container_width=True)
    else:
        st.info("Run src/explainability.py to generate this chart.")

    st.divider()

    st.subheader("Business Recommendations")
    st.markdown("""
    Based on the analytics, SQL queries, and model explainability results:

    - **Target new, month-to-month, fiber-optic customers first.** This segment has the
      highest observed churn rate (~55%) and represents the single largest at-risk group.
    - **Promote contract upgrades.** Churn drops from ~43% (month-to-month) to ~11%
      (one-year) and ~3% (two-year). Incentivizing longer contracts is likely to have an
      outsized impact on retention.
    - **Investigate the Electronic Check payment segment.** This group churns at 45%,
      far above other payment methods — worth exploring whether this reflects a billing
      friction issue or a correlated customer profile.
    - **Watch the first few months of tenure closely.** Both EDA and SHAP confirm tenure
      is the single strongest predictor of churn — early-lifecycle engagement programs
      may have the highest ROI.

    ---
    **Limitations:** This is a public dataset that may not fully represent a specific
    company's customer base. Correlation shown here does not imply causation, and SHAP
    explains model behavior rather than establishing causal drivers. Predictions are
    probabilities, not certainties, and should support — not replace — human judgment
    in retention decisions.
    """)
