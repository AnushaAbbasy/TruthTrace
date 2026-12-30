
import pytest
import sys
from pathlib import Path

# Allow Python to find sentiment.py
sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[1])
)

# Import function from sentiment.py
from sentiment import analyze_sentiment


# TEST 1: Positive sentiment
def test_positive_sentiment():
    result = analyze_sentiment(
        "I absolutely love this product!"
    )

    assert result["sentiment"] == "Positive"


# TEST 2: Negative sentiment
def test_negative_sentiment():
    result = analyze_sentiment(
        "This is terrible and disappointing."
    )

    assert result["sentiment"] == "Negative"


# TEST 3: Neutral sentiment
def test_neutral_sentiment():
    result = analyze_sentiment(
        "The product arrived yesterday."
    )

    assert result["sentiment"] == "Neutral"


# TEST 4: Negation handling
def test_negation_handling():
    result = analyze_sentiment(
        "This product is not good at all."
    )

    assert result["sentiment"] == "Negative"


# TEST 5: Empty review
def test_empty_review():
    result = analyze_sentiment("")

    assert result["sentiment"] == "Neutral"
    assert result["compound_score"] == 0.0


# TEST 6: Long review
def test_long_review():
    review = (
        "This product is amazing and I love it. "
        * 100
    )

    result = analyze_sentiment(review)

    assert result["sentiment"] == "Positive"
    assert -1.0 <= result["compound_score"] <= 1.0


# TEST 7: Output format
def test_output_format():
    result = analyze_sentiment(
        "The product is excellent!"
    )

    assert isinstance(result, dict)
    assert "sentiment" in result
    assert "compound_score" in result

    assert result["sentiment"] in [
        "Positive",
        "Negative",
        "Neutral"
    ]


# TEST 8: Score range
def test_score_range():
    result = analyze_sentiment(
        "I really love this product!"
    )

    assert -1.0 <= result["compound_score"] <= 1.0


# TEST 9: Missing review
def test_missing_review():
    result = analyze_sentiment(None)

    assert result["sentiment"] == "Neutral"
    assert result["compound_score"] == 0.0


# TEST 10: Consistent results
def test_consistent_results():
    review = "This product is wonderful!"

    result1 = analyze_sentiment(review)
    result2 = analyze_sentiment(review)

    assert result1 == result2


# TEST 11: Invalid input
def test_invalid_input():
    with pytest.raises(TypeError):
        analyze_sentiment(123)
