import streamlit as st
import pandas as pd
import joblib

MODELS_DIR = "models"
NUMERIC_COLS = ["tenure", "MonthlyCharges", "TotalCharges"]


@st.cache_resource
def load_artifacts():
    model = joblib.load(f"{MODELS_DIR}/churn_model.pkl")
    scaler = joblib.load(f"{MODELS_DIR}/scaler.pkl")
    feature_names = joblib.load(f"{MODELS_DIR}/feature_names.pkl")
    return model, scaler, feature_names


def build_input_row(inputs, feature_names, scaler):
    row = pd.DataFrame([{col: 0 for col in feature_names}])

    row["SeniorCitizen"] = inputs["SeniorCitizen"]
    row["tenure"] = inputs["tenure"]
    row["MonthlyCharges"] = inputs["MonthlyCharges"]
    row["TotalCharges"] = inputs["TotalCharges"]

    onehot_selections = {
        "gender": inputs["gender"],
        "Partner": inputs["Partner"],
        "Dependents": inputs["Dependents"],
        "PhoneService": inputs["PhoneService"],
        "MultipleLines": inputs["MultipleLines"],
        "InternetService": inputs["InternetService"],
        "OnlineSecurity": inputs["OnlineSecurity"],
        "OnlineBackup": inputs["OnlineBackup"],
        "DeviceProtection": inputs["DeviceProtection"],
        "TechSupport": inputs["TechSupport"],
        "StreamingTV": inputs["StreamingTV"],
        "StreamingMovies": inputs["StreamingMovies"],
        "Contract": inputs["Contract"],
        "PaperlessBilling": inputs["PaperlessBilling"],
        "PaymentMethod": inputs["PaymentMethod"],
    }

    for prefix, value in onehot_selections.items():
        col_name = f"{prefix}_{value}"
        if col_name in row.columns:
            row[col_name] = 1

    row[NUMERIC_COLS] = scaler.transform(row[NUMERIC_COLS])
    return row


def render():
    st.title("🤖 Churn Prediction")
    st.caption("Enter a customer's details to estimate their churn risk.")

    model, scaler, feature_names = load_artifacts()

    with st.form("prediction_form"):
        c1, c2, c3 = st.columns(3)

        with c1:
            gender = st.selectbox("Gender", ["Male", "Female"])
            senior = st.selectbox("Senior Citizen", ["No", "Yes"])
            partner = st.selectbox("Partner", ["No", "Yes"])
            dependents = st.selectbox("Dependents", ["No", "Yes"])
            tenure = st.slider("Tenure (months)", 0, 72, 12)

        with c2:
            phone = st.selectbox("Phone Service", ["Yes", "No"])
            multiple_lines = st.selectbox("Multiple Lines", ["No", "Yes", "No phone service"])
            internet = st.selectbox("Internet Service", ["DSL", "Fiber optic", "No"])
            online_security = st.selectbox("Online Security", ["No", "Yes", "No internet service"])
            online_backup = st.selectbox("Online Backup", ["No", "Yes", "No internet service"])

        with c3:
            device_protection = st.selectbox("Device Protection", ["No", "Yes", "No internet service"])
            tech_support = st.selectbox("Tech Support", ["No", "Yes", "No internet service"])
            streaming_tv = st.selectbox("Streaming TV", ["No", "Yes", "No internet service"])
            streaming_movies = st.selectbox("Streaming Movies", ["No", "Yes", "No internet service"])
            contract = st.selectbox("Contract", ["Month-to-month", "One year", "Two year"])

        c4, c5, c6 = st.columns(3)
        with c4:
            paperless = st.selectbox("Paperless Billing", ["Yes", "No"])
        with c5:
            payment = st.selectbox(
                "Payment Method",
                ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
            )
        with c6:
            monthly_charges = st.number_input("Monthly Charges ($)", 0.0, 200.0, 70.0)

        total_charges = st.number_input("Total Charges ($)", 0.0, 10000.0, monthly_charges * tenure)

        submitted = st.form_submit_button("Predict Churn Risk", type="primary")

    if submitted:
        inputs = {
            "gender": gender, "SeniorCitizen": 1 if senior == "Yes" else 0,
            "Partner": partner, "Dependents": dependents, "tenure": tenure,
            "PhoneService": phone, "MultipleLines": multiple_lines,
            "InternetService": internet, "OnlineSecurity": online_security,
            "OnlineBackup": online_backup, "DeviceProtection": device_protection,
            "TechSupport": tech_support, "StreamingTV": streaming_tv,
            "StreamingMovies": streaming_movies, "Contract": contract,
            "PaperlessBilling": paperless, "PaymentMethod": payment,
            "MonthlyCharges": monthly_charges, "TotalCharges": total_charges,
        }

        row = build_input_row(inputs, feature_names, scaler)
        prob = model.predict_proba(row)[0][1]

        st.divider()
        if prob >= 0.5:
            st.error(f"🔴 HIGH RISK — Churn Probability: {prob*100:.1f}%")
        else:
            st.success(f"🟢 LOW RISK — Churn Probability: {prob*100:.1f}%")

        st.progress(min(prob, 1.0))
