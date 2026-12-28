"""First TruthTrace review analysis script.

This version uses the star rating and simple keyword checks.
It does not perform real NLP sentiment analysis.
"""

import re
import sys
from pathlib import Path

import pandas as pd


# This file lives in nlp-engine/, so the project root is the folder above it.
# Building the path from this file means the script works from any terminal folder.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = PROJECT_ROOT / "data" / "raw" / "product_reviews.csv"

REQUIRED_COLUMNS = ["product_name", "rating", "review_text", "review_date"]

# Negative reviews (ratings 1 and 2) are checked for these words.
# A review is counted once per category, even if several keywords match.
COMPLAINT_KEYWORDS = {
    "Battery": ["battery", "charging", "power"],
    "Sound": ["sound", "audio", "volume"],
    "Delivery": ["delivery", "shipping", "late"],
    "Build Quality": ["broken", "damaged", "plastic", "material"],
}


def load_reviews(csv_path):
    """Read the review CSV. Raise a clear error if the file or columns are missing."""
        # Convert string paths into Path objects
    csv_path = Path(csv_path)
    if not csv_path.is_file():
        raise FileNotFoundError(
            "Could not find the review file:\n"
            f"  {csv_path}\n"
            "Place product_reviews.csv in the data/raw folder of the project."
        )

    try:
        reviews = pd.read_csv(csv_path)
    except pd.errors.EmptyDataError:
        raise ValueError(f"The review file is empty:\n  {csv_path}")
    except pd.errors.ParserError as error:
        raise ValueError(f"The review file is not a valid CSV:\n  {error}")

    missing_columns = [name for name in REQUIRED_COLUMNS if name not in reviews.columns]
    if missing_columns:
        missing_list = ", ".join(missing_columns)
        expected_list = ", ".join(REQUIRED_COLUMNS)
        raise ValueError(
            f"The review file is missing required columns: {missing_list}\n"
            f"Expected columns: {expected_list}"
        )

    return reviews


def calculate_basic_stats(reviews):
    """Return the total, average, highest, and lowest ratings."""
    ratings = pd.to_numeric(reviews["rating"], errors="coerce")
    if ratings.isna().any():
        raise ValueError(
            "Every rating must be a number from 1 to 5. "
            "At least one rating is missing or not numeric."
        )

    return {
        "total_reviews": len(reviews),
        "average_rating": ratings.mean(),
        "highest_rating": int(ratings.max()),
        "lowest_rating": int(ratings.min()),
    }


def sentiment_from_rating(rating):
    """Label one rating. This is rating-based, not NLP sentiment analysis.

    4-5 = Positive, 3 = Neutral, 1-2 = Negative.
    """
    if rating >= 4:
        return "Positive"
    if rating == 3:
        return "Neutral"
    return "Negative"


def count_sentiments(reviews):
    """Count Positive, Neutral, and Negative reviews from the rating column."""
    ratings = pd.to_numeric(reviews["rating"], errors="coerce")
    labels = ratings.map(sentiment_from_rating)
    return {
        "Positive": int((labels == "Positive").sum()),
        "Neutral": int((labels == "Neutral").sum()),
        "Negative": int((labels == "Negative").sum()),
    }


def normalize_review_text(review_text):
    """Lowercase the text and collapse extra spaces so copies can be compared."""
    text = "" if pd.isna(review_text) else str(review_text)
    text = text.lower()
    text = re.sub(r"\s+", " ", text).strip()
    return text


def find_duplicate_reviews(reviews):
    """Find review texts that appear more than once.

    Comparison ignores capitalization and extra spaces. The original text from
    the first copy is kept for display.
    """
    working = reviews.copy()
    working["normalized_text"] = working["review_text"].map(normalize_review_text)
    working = working[working["normalized_text"] != ""]

    duplicates = []
    for normalized_text, group in working.groupby("normalized_text"):
        if len(group) > 1:
            duplicates.append(
                {
                    "text": group.iloc[0]["review_text"],
                    "count": len(group),
                }
            )

    # Show the most repeated text first.
    duplicates.sort(key=lambda item: item["count"], reverse=True)
    reviews_in_duplicate_groups = sum(item["count"] for item in duplicates)
    return duplicates, reviews_in_duplicate_groups


def text_mentions_keyword(review_text, keyword):
    """Return True when keyword appears as a whole word, ignoring letter case."""
    normalized = normalize_review_text(review_text)
    pattern = r"\b" + re.escape(keyword.lower()) + r"\b"
    return re.search(pattern, normalized) is not None


def count_complaints(reviews):
    """Count negative reviews (ratings 1-2) that mention each complaint category."""
    ratings = pd.to_numeric(reviews["rating"], errors="coerce")
    negative_reviews = reviews[ratings.isin([1, 2])]

    counts = {}
    for category, keywords in COMPLAINT_KEYWORDS.items():
        mentions = 0
        for review_text in negative_reviews["review_text"]:
            if any(text_mentions_keyword(review_text, keyword) for keyword in keywords):
                mentions += 1
        counts[category] = mentions

    return counts, len(negative_reviews)


def print_report(csv_path, stats, sentiments, duplicates, duplicate_review_count, complaints, negative_count):
    """Print the analysis in labeled sections."""
    print("TruthTrace review analysis")
    print(f"Dataset: {csv_path}")
    print()
    print("Sentiment below is based only on the star rating.")
    print("It is not actual NLP sentiment analysis of the review text.")
    print("  4-5 = Positive    3 = Neutral    1-2 = Negative")
    print()

    print("Basic statistics")
    print("----------------")
    print(f"Total reviews:  {stats['total_reviews']}")
    print(f"Average rating: {stats['average_rating']:.2f}")
    print(f"Highest rating: {stats['highest_rating']}")
    print(f"Lowest rating:  {stats['lowest_rating']}")
    print()

    print("Sentiment counts (from ratings)")
    print("-------------------------------")
    print(f"Positive: {sentiments['Positive']}")
    print(f"Neutral:  {sentiments['Neutral']}")
    print(f"Negative: {sentiments['Negative']}")
    print()

    print("Duplicate reviews")
    print("-----------------")
    print("Texts are compared with capitalization and extra spaces ignored.")
    if not duplicates:
        print("No exact duplicate review texts were found.")
    else:
        print(f"Duplicate texts found: {len(duplicates)}")
        print(f"Reviews that share a duplicate text: {duplicate_review_count}")
        print()
        for number, item in enumerate(duplicates, start=1):
            print(f"{number}. Appears {item['count']} times:")
            print(f"   {item['text']}")
            print()

    print("Common complaints in negative reviews")
    print("-------------------------------------")
    print(f"Negative reviews checked (ratings 1-2): {negative_count}")
    print("A review can count in more than one category.")
    for category, count in complaints.items():
        print(f"{category}: {count}")


def main():
    try:
        reviews = load_reviews(DATASET_PATH)
        stats = calculate_basic_stats(reviews)
        sentiments = count_sentiments(reviews)
        duplicates, duplicate_review_count = find_duplicate_reviews(reviews)
        complaints, negative_count = count_complaints(reviews)
    except (FileNotFoundError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print_report(
        DATASET_PATH,
        stats,
        sentiments,
        duplicates,
        duplicate_review_count,
        complaints,
        negative_count,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
