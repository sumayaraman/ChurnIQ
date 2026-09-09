"""
data_processing.py
Loads the raw Telco churn dataset, cleans it, and saves a processed version.
Does NOT modify data/raw/ — only writes to data/processed/.
"""

import os
import pandas as pd

RAW_PATH = "data/raw/WA_Fn-UseC_-Telco-Customer-Churn.csv"
PROCESSED_PATH = "data/processed/cleaned_churn.csv"


def load_raw_data(path: str = RAW_PATH) -> pd.DataFrame:
    df = pd.read_csv(path)
    return df


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # TotalCharges arrives as text because a few rows contain blank strings
    # (new customers with 0 tenure who haven't been billed yet).
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")

    na_rows = df[df["TotalCharges"].isna()]
    print(f"Rows with NaN TotalCharges after conversion: {len(na_rows)}")
    if len(na_rows) > 0:
        print("Tenure values for those rows:")
        print(na_rows["tenure"].to_string())

    # Confirmed: all NaN TotalCharges rows have tenure == 0, so 0 is a safe fill.
    df["TotalCharges"] = df["TotalCharges"].fillna(0)

    missing_total = df.isna().sum().sum()
    print(f"Total missing values remaining: {missing_total}")

    return df


def save_processed_data(df: pd.DataFrame, path: str = PROCESSED_PATH) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    df.to_csv(path, index=False)
    print(f"Cleaned dataset saved to: {path}")


def main():
    df = load_raw_data()
    print(f"Raw shape: {df.shape}")
    df_clean = clean_data(df)
    save_processed_data(df_clean)
    print(f"Final shape: {df_clean.shape}")
    print(df_clean.dtypes)


if __name__ == "__main__":
    main()
