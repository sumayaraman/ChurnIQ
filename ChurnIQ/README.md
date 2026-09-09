# ChurnIQ — Customer Churn Intelligence Platform

An end-to-end customer churn analytics and prediction application built on the
IBM/Kaggle Telco Customer Churn dataset (7,043 customers, 21 features).

I took raw customer data, cleaned and analyzed it, queried it using SQL,
trained and compared multiple machine-learning models, explained predictions
using SHAP, and built an interactive analytics dashboard.

## Live features

- **Overview dashboard** — KPIs and top-line churn charts
- **Customer Analytics** — filterable churn breakdowns by contract, internet
  service, payment method, gender, and tenure
- **EDA** — saved exploratory analysis charts
- **Churn Prediction** — enter a customer's details and get a live churn
  probability from the trained model
- **Model Performance** — comparison table, confusion matrix, ROC curve
- **Explainability & Insights** — global and individual SHAP explanations,
  plus written business recommendations

## Tech stack

Python · Pandas · Scikit-learn · SQLite · SHAP · Streamlit · Plotly

## Project structure

```
ChurnIQ/
├── data/
│   ├── raw/                  # original, untouched dataset
│   └── processed/            # cleaned dataset
├── src/                      # data cleaning, EDA, SQL, ML, SHAP scripts
├── sql/                      # churn_analysis.sql
├── models/                   # saved model, scaler, feature names
├── dashboard/                # Streamlit app
├── images/                   # EDA + SHAP chart outputs
├── tests/                    # pytest test suite
└── requirements.txt
```

## Running it

```bash
pip install -r requirements.txt

# Rebuild the data/model pipeline (already pre-run, but reproducible):
python3 src/data_processing.py
python3 src/eda.py
python3 src/database.py
python3 src/run_sql_analysis.py
PYTHONPATH=src python3 src/model.py
PYTHONPATH=src python3 src/explainability.py

# Run the dashboard
streamlit run dashboard/app.py --server.port 5000 --server.address 0.0.0.0
```

Then open the app in your browser at the printed local URL.

### Running tests

```bash
PYTHONPATH=. pytest tests/ -v
```

## Key findings

- **Contract type** is the single biggest churn driver: 42.7% churn on
  month-to-month contracts vs. 2.8% on two-year contracts.
- **Fiber optic** internet customers churn at 41.9%, nearly double DSL (19.0%).
- **Electronic check** payers churn at 45.3% — far above automatic payment
  methods (~15–17%).
- The highest-risk segment is **month-to-month + fiber optic** customers:
  54.6% churn rate, 2,128 customers.
- SHAP confirms `tenure` as the strongest predictor of churn, more than twice
  as influential as any other single feature.
- **Logistic Regression** outperformed Decision Tree and Random Forest on
  F1-score and ROC-AUC, despite being the simplest model — a reminder that
  more complex models aren't automatically better on smaller, fairly linear
  datasets.

## Model performance (test set)

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---|---|---|---|---|
| **Logistic Regression** | 80.6% | 65.9% | 55.9% | **60.5%** | **84.2%** |
| Decision Tree | 72.5% | 48.3% | 47.9% | 48.1% | 64.6% |
| Random Forest | 78.5% | 61.9% | 49.5% | 55.0% | 82.5% |

## Limitations

- This is a public dataset that may not perfectly represent every real
  company's customer base.
- Churn classes are imbalanced (~26.5% churn), so accuracy alone is a
  misleading metric — precision, recall, F1, and ROC-AUC are used instead.
- Correlation shown in this analysis does not imply causation.
- SHAP explains model behavior, not real-world causal drivers.
- A predicted churn probability is not a certainty — it's decision support,
  not a guarantee.

## Future improvements

- Hyperparameter tuning and cross-validation
- Gradient-boosted models (XGBoost/LightGBM)
- Customer segmentation (clustering)
- AI-generated natural-language business summaries grounded in verified
  metrics
- Support for uploading a custom, schema-compatible customer CSV
