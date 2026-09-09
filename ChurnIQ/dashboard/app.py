import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

import streamlit as st

from pages import overview, analytics, eda_page, prediction, model_performance, explainability_page

st.set_page_config(page_title="ChurnIQ", page_icon="\U0001F4CA", layout="wide")

PAGES = {
    "🏠 Overview": overview,
    "📊 Customer Analytics": analytics,
    "🔬 EDA": eda_page,
    "🤖 Churn Prediction": prediction,
    "🧠 Model Performance": model_performance,
    "🔎 Explainability & Insights": explainability_page,
}

st.sidebar.title("ChurnIQ")
st.sidebar.caption("Customer Churn Intelligence Platform")
selection = st.sidebar.radio("Navigate", list(PAGES.keys()))

PAGES[selection].render()
