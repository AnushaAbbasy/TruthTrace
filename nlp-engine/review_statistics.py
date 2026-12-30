
import pandas as pd


def calculate_review_statistics(data):
    """
    Calculates statistics for a product review dataset.

    Rules:
    1. Count reviews with actual text.
    2. Calculate rating statistics using available ratings.
    3. Ignore missing review text and missing ratings.
    4. Raise an error for invalid ratings.
    5. Do not modify the original DataFrame.
    """

    # Step 1: Check that input is a DataFrame
    if not isinstance(data, pd.DataFrame):
        raise ValueError("Input must be a pandas DataFrame.")

    # Step 2: Check required columns
    required_columns = ["review", "rating"]

    for column in required_columns:
        if column not in data.columns:
            raise ValueError(
                f"Missing required column: {column}"
            )

    # Step 3: Identify missing review text
    missing_review = (
        data["review"].isna()
        | data["review"].apply(
            lambda value: isinstance(value, str)
            and not value.strip()
        )
    )

    # Step 4: Identify missing ratings
    missing_rating = (
        data["rating"].isna()
        | data["rating"].apply(
            lambda value: isinstance(value, str)
            and not value.strip()
        )
    )

    # Step 5: Check all available ratings
    available_ratings = data.loc[
        ~missing_rating, "rating"
    ]

    numeric_ratings = pd.to_numeric(
        available_ratings,
        errors="coerce"
    )

    # Step 6: Identify invalid ratings
    invalid_ratings = (
        numeric_ratings.isna()
        | (numeric_ratings < 1)
        | (numeric_ratings > 5)
    )

    if invalid_ratings.any():
        raise ValueError(
            "Invalid rating found. Ratings must be between 1 and 5."
        )

    # Step 7: Count reviews with actual text
    valid_reviews = data.loc[~missing_review]

    total_reviews = len(valid_reviews)

    # Step 8: Get ratings belonging to valid reviews
    valid_review_ratings = data.loc[
        ~missing_review & ~missing_rating,
        "rating"
    ]

    rating_values = pd.to_numeric(
        valid_review_ratings
    ).tolist()

    # Step 9: Calculate rating statistics
    if rating_values:

        average_rating = float(
            sum(rating_values) / len(rating_values)
        )

        highest_rating = max(rating_values)
        lowest_rating = min(rating_values)

    else:
        average_rating = None
        highest_rating = None
        lowest_rating = None

    # Step 10: Calculate rating distribution
    rating_distribution = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
    }

    for rating in rating_values:

        rating_distribution[rating] = (
            rating_distribution.get(rating, 0) + 1
        )

    # Step 11: Return all calculated statistics
    return {
        "total_reviews": total_reviews,
        "average_rating": average_rating,
        "highest_rating": highest_rating,
        "lowest_rating": lowest_rating,
        "rating_distribution": rating_distribution
    }
