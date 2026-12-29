#Stage 1
import sys
from pathlib import Path

# Add the nlp-engine folder to Python's search path
project_root = Path(__file__).resolve().parents[2]
nlp_engine_path = project_root / "nlp-engine"

sys.path.insert(0, str(nlp_engine_path))

# Import the cleaning function
from preprocessing import clean_review


# Test 1: Check lowercase conversion
def test_lowercase():
    assert clean_review("GREAT PRODUCT") == "great product"


# Test 2: Check extra spaces
def test_extra_spaces():
    assert clean_review("   good product   ") == "good product"


# Test 3: Check HTML removal
def test_remove_html():
    assert clean_review("<b>Very good</b> product") == "very good product"


# Test 4: Check punctuation removal
def test_remove_punctuation():
    assert clean_review("Amazing product!!!") == "amazing product"


# Test 5: Check empty and None values
def test_empty_and_none():
    assert clean_review("") == ""
    assert clean_review(None) == ""


# Test 6: Check important negative words
def test_preserve_negative_words():
    assert clean_review("This is NOT good, never buy it!") == "this is not good never buy it"







#Stage 2 
import sys
from pathlib import Path

import pandas as pd
import pytest

# Allow Python to find preprocessing.py inside nlp-engine
project_root = Path(__file__).resolve().parents[2]
nlp_engine_path = project_root / "nlp-engine"
sys.path.insert(0, str(nlp_engine_path))

from preprocessing import clean_review, handle_missing_reviews


# Test 1: Missing review text should be excluded
def test_missing_review_text():

    data = pd.DataFrame({
        "review": [
            "Amazing product",
            None,
            "Good quality",
            "   ",
            ""
        ],
        "rating": [5, 3, 4, 2, 1]
    })

    result = handle_missing_reviews(data)

    assert len(result) == 2

    assert result["review"].tolist() == [
        "Amazing product",
        "Good quality"
    ]


# Test 2: Missing rating should not remove a valid review
def test_missing_rating():

    data = pd.DataFrame({
        "review": [
            "Very poor quality",
            "Amazing product",
            "Good product"
        ],
        "rating": [None, float("nan"), 5]
    })

    result = handle_missing_reviews(data)

    assert len(result) == 3

    assert result.iloc[0]["review"] == "Very poor quality"
    assert pd.isna(result.iloc[0]["rating"])

    assert result.iloc[1]["review"] == "Amazing product"
    assert pd.isna(result.iloc[1]["rating"])

    assert result.iloc[2]["rating"] == 5


# Test 3: Both review and rating missing
def test_both_missing():

    data = pd.DataFrame({
        "review": [None, "   ", "Good product"],
        "rating": [None, "", 4]
    })

    result = handle_missing_reviews(data)

    assert len(result) == 1

    assert result.iloc[0]["review"] == "Good product"
    assert result.iloc[0]["rating"] == 4


# Test 4: Valid review data should remain unchanged
def test_valid_review_unchanged():

    data = pd.DataFrame({
        "review": ["Amazing product"],
        "rating": [5]
    })

    original = data.copy(deep=True)

    result = handle_missing_reviews(data)

    # Check that valid data remains unchanged
    assert result.iloc[0]["review"] == "Amazing product"
    assert result.iloc[0]["rating"] == 5

    # Check that the original DataFrame was not modified
    pd.testing.assert_frame_equal(data, original)

    # Check that a separate DataFrame was returned
    assert result is not data


# Test 5: Invalid ratings should raise an error
def test_invalid_rating():

    invalid_ratings = [0, 6, -2, 10, "invalid"]

    for rating in invalid_ratings:

        data = pd.DataFrame({
            "review": ["Bad product"],
            "rating": [rating]
        })

        with pytest.raises(ValueError):
            handle_missing_reviews(data)


# Test 6: Missing required columns should raise an error
def test_missing_column():

    # Case 1: Rating column is missing
    data_without_rating = pd.DataFrame({
        "review": ["Amazing product"]
    })

    with pytest.raises(ValueError):
        handle_missing_reviews(data_without_rating)

    # Case 2: Review column is missing
    data_without_review = pd.DataFrame({
        "rating": [5]
    })

    with pytest.raises(ValueError):
        handle_missing_reviews(data_without_review)

