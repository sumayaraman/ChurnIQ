"""
database.py
Loads the cleaned dataset into a local SQLite database for SQL analysis.
"""

import sqlite3
import pandas as pd

CLEANED_PATH = "data/processed/cleaned_churn.csv"
DB_PATH = "data/churn.db"


def main():
    df = pd.read_csv(CLEANED_PATH)
    conn = sqlite3.connect(DB_PATH)
    df.to_sql("customers", conn, if_exists="replace", index=False)

    row_count = conn.execute("SELECT COUNT(*) FROM customers").fetchone()[0]
    print(f"SQLite database created at: {DB_PATH}")
    print(f"Table 'customers' row count: {row_count}")

    conn.close()


if __name__ == "__main__":
    main()
