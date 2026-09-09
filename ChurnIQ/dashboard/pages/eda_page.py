import streamlit as st
import os

IMG_DIR = "images/eda"


def render():
    st.title("🔬 Exploratory Data Analysis")
    st.caption("Static analysis charts generated during the data exploration phase.")

    charts = [
        ("churn_rate_by_contract.png", "Churn Rate by Contract Type"),
        ("churn_rate_by_internet_service.png", "Churn Rate by Internet Service"),
        ("churn_rate_by_payment_method.png", "Churn Rate by Payment Method"),
        ("tenure_distribution_by_churn.png", "Tenure Distribution by Churn"),
        ("monthly_charges_by_churn.png", "Monthly Charges by Churn"),
    ]

    cols = st.columns(2)
    for i, (filename, caption) in enumerate(charts):
        path = os.path.join(IMG_DIR, filename)
        col = cols[i % 2]
        with col:
            if os.path.exists(path):
                st.image(path, caption=caption, use_container_width=True)
            else:
                st.info(f"{caption} — chart not found. Run src/eda.py first.")
