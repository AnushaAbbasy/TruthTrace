
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer


# Create the VADER analyzer
analyzer = SentimentIntensityAnalyzer()


def analyze_sentiment(review):
    """
    Analyze a customer review and classify it as
    Positive, Negative, or Neutral.
    """

    # Step 1: Check input type
    if review is not None and not isinstance(review, str):
        raise TypeError("Review must be a string or None")

    # Step 2: Handle missing or empty reviews
    if review is None or review.strip() == "":
        return {
            "sentiment": "Neutral",
            "compound_score": 0.0
        }

    # Step 3: Get sentiment scores using VADER
    scores = analyzer.polarity_scores(review)

    # Step 4: Extract compound score
    compound = scores["compound"]

    # Step 5: Classify the review
    if compound >= 0.05:
        sentiment = "Positive"

    elif compound <= -0.05:
        sentiment = "Negative"

    else:
        sentiment = "Neutral"

    # Step 6: Return the result
    return {
        "sentiment": sentiment,
        "compound_score": compound
    }
