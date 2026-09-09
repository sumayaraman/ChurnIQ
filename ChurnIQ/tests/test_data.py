import pandas as pd

REQUIRED_COLUMNS = [
    "customerID", "gender", "SeniorCitizen", "Partner", "Dependents", "tenure",
    "PhoneService", "MultipleLines", "InternetService", "OnlineSecurity",
    "OnlineBackup", "DeviceProtection", "TechSupport", "StreamingTV",
    "StreamingMovies", "Contract", "PaperlessBilling", "PaymentMethod",
    "MonthlyCharges", "TotalCharges", "Churn",
]


def test_cleaned_data_has_required_columns():
    df = pd.read_csv("data/processed/cleaned_churn.csv")
    for col in REQUIRED_COLUMNS:
        assert col in df.columns


def test_cleaned_data_has_no_missing_values():
    df = pd.read_csv("data/processed/cleaned_churn.csv")
    assert df.isna().sum().sum() == 0


def test_total_charges_is_numeric():
    df = pd.read_csv("data/processed/cleaned_churn.csv")
    assert pd.api.types.is_numeric_dtype(df["TotalCharges"])
