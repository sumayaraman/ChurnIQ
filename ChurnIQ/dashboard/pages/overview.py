import streamlit as st
import pandas as pd
import plotly.express as px

DATA_PATH = "data/processed/cleaned_churn.csv"


@st.cache_data
def load_data():
    return pd.read_csv(DATA_PATH)


def render():
    st.title("ChurnIQ — Customer Intelligence Overview")

    df = load_data()

    total_customers = len(df)
    churn_rate = (df["Churn"] == "Yes").mean() * 100
    churned = (df["Churn"] == "Yes").sum()
    avg_charges = df["MonthlyCharges"].mean()
    avg_tenure = df["tenure"].mean()

    col1, col2, col3, col4, col5 = st.columns(5)
    col1.metric("Total Customers", f"{total_customers:,}")
    col2.metric("Churn Rate", f"{churn_rate:.1f}%")
    col3.metric("Churned Customers", f"{churned:,}")
    col4.metric("Avg Monthly Charges", f"${avg_charges:.2f}")
    col5.metric("Avg Tenure", f"{avg_tenure:.1f} mo")

    st.divider()

    c1, c2 = st.columns(2)

    with c1:
        churn_counts = df["Churn"].value_counts().reset_index()
        churn_counts.columns = ["Churn", "Count"]
        fig = px.pie(
            churn_counts, names="Churn", values="Count",
            title="Customer Churn Distribution",
            color="Churn", color_discrete_map={"No": "#4C9AFF", "Yes": "#FF5630"},
            hole=0.4,
        )
        st.plotly_chart(fig, use_container_width=True)

    with c2:
        rate_by_contract = (
            df.groupby("Contract")["Churn"]
            .apply(lambda s: (s == "Yes").mean() * 100)
            .reset_index(name="Churn Rate (%)")
            .sort_values("Churn Rate (%)", ascending=False)
        )
        fig2 = px.bar(
            rate_by_contract, x="Contract", y="Churn Rate (%)",
            title="Churn Rate by Contract Type",
            color="Churn Rate (%)", color_continuous_scale="Blues",
        )
        st.plotly_chart(fig2, use_container_width=True)
