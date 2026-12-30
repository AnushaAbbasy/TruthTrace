
import sys
from pathlib import Path

import pandas as pd
import pytest

# Allow Python to find statistics.py inside nlp-engine
project_root = Path(__file__).resolve().parents[2]
nlp_engine_path = project_root / "nlp-engine"
sys.path.insert(0, str(nlp_engine_path))


from review_statistics import calculate_review_statistics

# ==========================================
# STAGE 4: REVIEW STATISTICS TESTS
# ==========================================


# Test 1: Check correct total review count
def test_total_review_count():

    data = pd.DataFrame({
        "review": [
            "Amazing product",
            "Very poor quality",
            None,
            "   ",
            "Average quality"
        ],
        "rating": [5, 1, 3, 4, 3]
    })

    result = calculate_review_statistics(data)

    assert result["total_reviews"] == 3


# Test 2: Check correct average rating
def test_average_rating():

    data = pd.DataFrame({
        "review": [
            "Great product",
            "Very poor",
            "Average quality"
        ],
        "rating": [5, 1, 3]
    })

    result = calculate_review_statistics(data)

    assert result["average_rating"] == 3.0


# Test 3: Check highest and lowest rating
def test_highest_and_lowest_rating():

    data = pd.DataFrame({
        "review": [
            "Excellent",
            "Terrible",
            "Average"
        ],
        "rating": [5, 1, 3]
    })

    result = calculate_review_statistics(data)

    assert result["highest_rating"] == 5
    assert result["lowest_rating"] == 1


# Test 4: Check rating distribution
def test_rating_distribution():

    data = pd.DataFrame({
        "review": [
            "Poor",
            "Average",
            "Excellent",
            "Excellent again"
        ],
        "rating": [1, 3, 5, 5]
    })

    result = calculate_review_statistics(data)

    expected_distribution = {
        1: 1,
        2: 0,
        3: 1,
        4: 0,
        5: 2
    }

    assert result["rating_distribution"] == expected_distribution


# Test 5: Handle an empty dataset
def test_empty_dataset():

    data = pd.DataFrame({
        "review": [],
        "rating": []
    })

    result = calculate_review_statistics(data)

    assert result["total_reviews"] == 0
    assert result["average_rating"] is None
    assert result["highest_rating"] is None
    assert result["lowest_rating"] is None

    assert result["rating_distribution"] == {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
    }


#Test 6: Handle Missing Ratings
def test_missing_ratings():

    data = pd.DataFrame({
        "review": [
            "Amazing product",
            "Poor quality",
            "Average product",
            "Good product"
        ],
        "rating": [5, None, "", 1]
    })

    result = calculate_review_statistics(data)

    assert result["total_reviews"] == 4
    assert result["average_rating"] == 3.0
    assert result["highest_rating"] == 5
    assert result["lowest_rating"] == 1

    assert result["rating_distribution"] == {
        1: 1,
        2: 0,
        3: 0,
        4: 0,
        5: 1
    }


# Test 7: Invalid ratings should raise an error
def test_invalid_rating():

    invalid_ratings = [0, 6, -2, 10, "invalid"]

    for rating in invalid_ratings:

        data = pd.DataFrame({
            "review": ["Bad product"],
            "rating": [rating]
        })

        with pytest.raises(ValueError):
            calculate_review_statistics(data)
