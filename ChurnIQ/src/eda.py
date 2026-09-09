"""
eda.py
Exploratory data analysis on the cleaned churn dataset.
Prints business-relevant churn breakdowns and saves charts to images/eda/.
"""

import os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

CLEANED_PATH = "data/processed/cleaned_churn.csv"
IMG_DIR = "images/eda"


def churn_rate_by(df, col):
    rate = df.groupby(col)["Churn"].apply(lambda s: (s == "Yes").mean() * 100)
    return rate.sort_values(ascending=False)


def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    df = pd.read_csv(CLEANED_PATH)

    overall_rate = (df["Churn"] == "Yes").mean() * 100
    print(f"Overall churn rate: {overall_rate:.2f}%")

    by_contract = churn_rate_by(df, "Contract")
    print("\nChurn rate by Contract type:")
    print(by_contract.round(2))

    by_internet = churn_rate_by(df, "InternetService")
    print("\nChurn rate by InternetService type:")
    print(by_internet.round(2))

    tenure_by_churn = df.groupby("Churn")["tenure"].mean()
    print("\nAverage tenure by churn status:")
    print(tenure_by_churn.round(2))

    charges_by_churn = df.groupby("Churn")["MonthlyCharges"].mean()
    print("\nAverage MonthlyCharges by churn status:")
    print(charges_by_churn.round(2))

    by_payment = churn_rate_by(df, "PaymentMethod")
    print("\nChurn rate by PaymentMethod:")
    print(by_payment.round(2))

    # --- Charts ---
    plt.figure(figsize=(6, 4))
    by_contract.plot(kind="bar", color="#4C9AFF")
    plt.title("Churn Rate by Contract Type")
    plt.ylabel("Churn Rate (%)")
    plt.xlabel("Contract Type")
    plt.xticks(rotation=0)
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/churn_rate_by_contract.png")
    plt.close()

    plt.figure(figsize=(6, 4))
    by_internet.plot(kind="bar", color="#36B37E")
    plt.title("Churn Rate by Internet Service Type")
    plt.ylabel("Churn Rate (%)")
    plt.xlabel("Internet Service Type")
    plt.xticks(rotation=0)
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/churn_rate_by_internet_service.png")
    plt.close()

    plt.figure(figsize=(7, 4))
    by_payment.plot(kind="bar", color="#FFAB00")
    plt.title("Churn Rate by Payment Method")
    plt.ylabel("Churn Rate (%)")
    plt.xlabel("Payment Method")
    plt.xticks(rotation=20, ha="right")
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/churn_rate_by_payment_method.png")
    plt.close()

    plt.figure(figsize=(7, 4))
    plt.hist(df[df["Churn"] == "No"]["tenure"], bins=30, alpha=0.6, label="No Churn", color="#4C9AFF")
    plt.hist(df[df["Churn"] == "Yes"]["tenure"], bins=30, alpha=0.6, label="Churned", color="#FF5630")
    plt.title("Tenure Distribution by Churn Status")
    plt.xlabel("Tenure (months)")
    plt.ylabel("Number of Customers")
    plt.legend()
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/tenure_distribution_by_churn.png")
    plt.close()

    plt.figure(figsize=(6, 4))
    df.boxplot(column="MonthlyCharges", by="Churn")
    plt.title("Monthly Charges by Churn Status")
    plt.suptitle("")
    plt.xlabel("Churn Status")
    plt.ylabel("Monthly Charges")
    plt.tight_layout()
    plt.savefig(f"{IMG_DIR}/monthly_charges_by_churn.png")
    plt.close()

    print(f"\nSaved 5 charts to {IMG_DIR}/")


if __name__ == "__main__":
    main()
