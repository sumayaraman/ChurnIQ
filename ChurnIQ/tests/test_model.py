import joblib
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))
from preprocessing import get_prepared_data


def test_model_predictions_are_valid_probabilities():
    model = joblib.load("models/churn_model.pkl")
    _, X_test, _, _, _, _ = get_prepared_data()
    probs = model.predict_proba(X_test)[:, 1]
    assert (probs >= 0).all() and (probs <= 1).all()


def test_model_file_exists():
    assert os.path.exists("models/churn_model.pkl")
    assert os.path.exists("models/scaler.pkl")
    assert os.path.exists("models/feature_names.pkl")
