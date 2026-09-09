import streamlit as st
import pandas as pd
import plotly.express as px

DATA_PATH = "data/processed/cleaned_churn.csv"


@st.cache_data
def load_data():
    return pd.read_csv(DATA_PATH)


def render():
    st.title("📊 Customer Analytics")

    df = load_data()

    st.sidebar.markdown("### Filters")
    contract_filter = st.sidebar.multiselect(
        "Contract", options=df["Contract"].unique(), default=list(df["Contract"].unique())
    )
    internet_filter = st.sidebar.multiselect(
        "Internet Service", options=df["InternetService"].unique(), default=list(df["InternetService"].unique())
    )
    payment_filter = st.sidebar.multiselect(
        "Payment Method", options=df["PaymentMethod"].unique(), default=list(df["PaymentMethod"].unique())
    )
    gender_filter = st.sidebar.multiselect(
        "Gender", options=df["gender"].unique(), default=list(df["gender"].unique())
    )
    tenure_range = st.sidebar.slider(
        "Tenure (months)", int(df["tenure"].min()), int(df["tenure"].max()),
        (int(df["tenure"].min()), int(df["tenure"].max()))
    )

    filtered = df[
        df["Contract"].isin(contract_filter)
        & df["InternetService"].isin(internet_filter)
        & df["PaymentMethod"].isin(payment_filter)
        & df["gender"].isin(gender_filter)
        & df["tenure"].between(tenure_range[0], tenure_range[1])
    ]

    st.caption(f"Showing {len(filtered):,} of {len(df):,} customers")

    if len(filtered) == 0:
        st.warning("No customers match the current filters.")
        return

    c1, c2 = st.columns(2)
    with c1:
        rate_by_internet = (
            filtered.groupby("InternetService")["Churn"]
            .apply(lambda s: (s == "Yes").mean() * 100)
            .reset_index(name="Churn Rate (%)")
        )
        fig = px.bar(rate_by_internet, x="InternetService", y="Churn Rate (%)",
                     title="Churn Rate by Internet Service", color="Churn Rate (%)",
                     color_continuous_scale="Greens")
        st.plotly_chart(fig, use_container_width=True)

    with c2:
        rate_by_payment = (
            filtered.groupby("PaymentMethod")["Churn"]
            .apply(lambda s: (s == "Yes").mean() * 100)
            .reset_index(name="Churn Rate (%)")
        )
        fig2 = px.bar(rate_by_payment, x="PaymentMethod", y="Churn Rate (%)",
                      title="Churn Rate by Payment Method", color="Churn Rate (%)",
                      color_continuous_scale="Oranges")
        st.plotly_chart(fig2, use_container_width=True)

    fig3 = px.histogram(filtered, x="tenure", color="Churn", barmode="overlay",
                         title="Tenure Distribution", nbins=30,
                         color_discrete_map={"No": "#4C9AFF", "Yes": "#FF5630"})
    st.plotly_chart(fig3, use_container_width=True)
