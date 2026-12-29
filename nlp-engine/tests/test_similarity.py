
import sys
from pathlib import Path

# Allow Python to find similarity.py inside nlp-engine
project_root = Path(__file__).resolve().parents[2]
nlp_engine_path = project_root / "nlp-engine"
sys.path.insert(0, str(nlp_engine_path))

from similarity import find_duplicate_reviews


# ==========================================
# STAGE 3: DUPLICATE REVIEW DETECTION TESTS
# ==========================================


# Test 1: Two identical reviews should be detected
def test_identical_reviews():

    reviews = [
        "Amazing product, love it!",
        "Amazing product, love it!"
    ]

    result = find_duplicate_reviews(reviews)

    assert result == [(0, 1)]


# Test 2: Different reviews should not be detected
def test_different_reviews():

    reviews = [
        "Amazing product, love it!",
        "Terrible quality."
    ]

    result = find_duplicate_reviews(reviews)

    assert result == []


# Test 3: Empty reviews should be handled safely
def test_empty_reviews():

    reviews = [
        "",
        None,
        "   ",
        "Amazing product!"
    ]

    result = find_duplicate_reviews(reviews)

    assert result == []


# Test 4: Different capitalization should still match
def test_different_capitalization():

    reviews = [
        "AMAZING PRODUCT!",
        "amazing product!"
    ]

    result = find_duplicate_reviews(reviews)

    assert result == [(0, 1)]


# Test 5: Extra spaces should not affect matching
def test_extra_spaces():

    reviews = [
        "Amazing    product!",
        "  Amazing product!  "
    ]

    result = find_duplicate_reviews(reviews)

    assert result == [(0, 1)]


# Test 6: Dataset without duplicates should return no matches
def test_no_duplicates():

    reviews = [
        "Amazing product!",
        "Terrible quality.",
        "The delivery was very fast."
    ]

    result = find_duplicate_reviews(reviews)

    assert result == []
