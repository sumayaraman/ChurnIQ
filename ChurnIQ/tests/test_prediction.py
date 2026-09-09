import joblib
import pandas as pd
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))
from preprocessing import get_prepared_data


def test_model_can_process_a_valid_customer():
    model = joblib.load("models/churn_model.pkl")
    _, X_test, _, _, _, _ = get_prepared_data()
    sample = X_test.iloc[[0]]
    prediction = model.predict(sample)
    assert prediction[0] in (0, 1)
