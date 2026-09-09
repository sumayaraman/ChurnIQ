"""
run_sql_analysis.py
Runs the queries in sql/churn_analysis.sql against data/churn.db and
prints readable, labeled results.
"""

import sqlite3
import pandas as pd

DB_PATH = "data/churn.db"
SQL_PATH = "sql/churn_analysis.sql"

LABELS = [
    "1. Overall churn rate (%)",
    "2. Churn rate by Contract",
    "3. Churn rate by InternetService",
    "4. Average tenure and MonthlyCharges by Churn",
    "5. Top 5 customer segments by Contract and InternetService",
]


def main():
    with open(SQL_PATH) as f:
        raw = f.read()

    queries = [q.strip() for q in raw.split(";") if q.strip()]

    conn = sqlite3.connect(DB_PATH)
    for label, query in zip(LABELS, queries):
        print(f"\n{label}")
        df = pd.read_sql_query(query, conn)
        print(df.to_string(index=False))

    conn.close()


if __name__ == "__main__":
    main()
