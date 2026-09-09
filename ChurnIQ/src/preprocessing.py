"""
preprocessing.py
Prepares the cleaned churn dataset for machine learning:
encoding, train/test split, and scaling.
"""

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

CLEANED_PATH = "data/processed/cleaned_churn.csv"
NUMERIC_COLS = ["tenure", "MonthlyCharges", "TotalCharges"]


def get_prepared_data():
    df = pd.read_csv(CLEANED_PATH)
    df = df.drop(columns=["customerID"])

    df["Churn"] = df["Churn"].map({"Yes": 1, "No": 0})

    categorical_cols = df.select_dtypes(include="object").columns.tolist()
    df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=True)
    bool_cols = df_encoded.select_dtypes(include="bool").columns
    df_encoded[bool_cols] = df_encoded[bool_cols].astype(int)

    X = df_encoded.drop(columns=["Churn"])
    y = df_encoded["Churn"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    scaler = StandardScaler()
    X_train[NUMERIC_COLS] = scaler.fit_transform(X_train[NUMERIC_COLS])
    X_test[NUMERIC_COLS] = scaler.transform(X_test[NUMERIC_COLS])

    return X_train, X_test, y_train, y_test, scaler, X.columns.tolist()


def main():
    X_train, X_test, y_train, y_test, scaler, feature_names = get_prepared_data()
    print("Training and test set shapes:")
    print(f"X_train: {X_train.shape}")
    print(f"X_test: {X_test.shape}")
    print(f"y_train: {y_train.shape}")
    print(f"y_test: {y_test.shape}")

    print("\nClass balance in y_train:")
    print(y_train.value_counts())
    print("\ny_train class percentages:")
    print((y_train.value_counts(normalize=True) * 100).round(2))

    print("\nClass balance in y_test:")
    print(y_test.value_counts())
    print("\ny_test class percentages:")
    print((y_test.value_counts(normalize=True) * 100).round(2))


if __name__ == "__main__":
    main()
