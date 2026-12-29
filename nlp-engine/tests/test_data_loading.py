
import sys
from pathlib import Path

import pandas as pd
import pytest

# Allow us to import analyze_reviews.py
sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[1])
)

from analyze_reviews import load_reviews


# Test 1: Check whether the CSV loads successfully
def test_load_reviews_successfully(tmp_path):
    csv_file = tmp_path / "test_reviews.csv"

    data = {
        "product_name": ["Headphones A", "Headphones A"],
        "rating": [5, 2],
        "review_text": [
            "Amazing sound quality",
            "Poor battery life"
        ],
        "review_date": ["2026-12-20", "2026-12-21"]
    }

    pd.DataFrame(data).to_csv(csv_file, index=False)

    result = load_reviews(csv_file)

    assert isinstance(result, pd.DataFrame)
    assert len(result) == 2


# Test 2: Check whether all required columns exist
def test_csv_has_required_columns(tmp_path):
    csv_file = tmp_path / "test_reviews.csv"

    data = {
        "product_name": ["Headphones A"],
        "rating": [5],
        "review_text": ["Amazing headphones"],
        "review_date": ["2026-12-20"]
    }

    pd.DataFrame(data).to_csv(csv_file, index=False)

    result = load_reviews(csv_file)

    expected_columns = [
        "product_name",
        "rating",
        "review_text",
        "review_date"
    ]

    assert all(
        column in result.columns
        for column in expected_columns
    )


# Test 3: Check whether review text is loaded correctly
def test_review_text_is_loaded(tmp_path):
    csv_file = tmp_path / "test_reviews.csv"

    data = {
        "product_name": ["Headphones A"],
        "rating": [5],
        "review_text": ["Amazing sound quality"],
        "review_date": ["2026-12-20"]
    }

    pd.DataFrame(data).to_csv(csv_file, index=False)

    result = load_reviews(csv_file)

    assert result["review_text"].iloc[0] == "Amazing sound quality"


# Test 4: Check whether an empty CSV is handled
def test_empty_csv(tmp_path):
    csv_file = tmp_path / "empty_reviews.csv"

    pd.DataFrame(
        columns=[
            "product_name",
            "rating",
            "review_text",
            "review_date"
        ]
    ).to_csv(csv_file, index=False)

    result = load_reviews(csv_file)

    assert isinstance(result, pd.DataFrame)
    assert len(result) == 0


# Test 5: Check whether a missing file raises an error
def test_missing_csv_file():
    missing_file = "nonexistent_reviews.csv"

    with pytest.raises(FileNotFoundError):
        load_reviews(missing_file)
