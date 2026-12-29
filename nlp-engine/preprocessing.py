#Stage 1
import re


def clean_review(text):
    """
    Cleans a product review before NLP analysis.

    Steps:
    1. Handles None and empty values.
    2. Converts text to lowercase.
    3. Removes HTML tags.
    4. Removes unnecessary punctuation.
    5. Removes extra spaces.
    """

    # Step 1: Handle None values
    if text is None:
        return ""

    # Step 2: Convert input to string and lowercase
    text = str(text).lower()

    # Step 3: Remove HTML tags but keep the text inside them
    text = re.sub(r'<[^>]+>', '', text)

    # Step 4: Remove punctuation while preserving letters,
    # numbers, and spaces.
    # This keeps words like not, no, and never.
    text = re.sub(r'[^\w\s]', '', text)

    # Step 5: Remove unnecessary leading, trailing,
    # and multiple spaces
    text = re.sub(r'\s+', ' ', text).strip()

    return text



#Stage 2
import pandas as pd


def handle_missing_reviews(data):
    """
    Handles missing and invalid values in uploaded review data.

    Rules:
    1. Required columns must exist.
    2. Missing review text is excluded.
    3. Missing ratings are allowed.
    4. Invalid ratings raise an error.
    5. Original data is not modified.
    """

    # Step 1: Check that the input is a DataFrame
    if not isinstance(data, pd.DataFrame):
        raise ValueError("Input must be a pandas DataFrame.")

    # Step 2: Check that required columns exist
    required_columns = ["review", "rating"]

    for column in required_columns:
        if column not in data.columns:
            raise ValueError(
                f"Missing required column: {column}"
            )

    # Step 3: Make a copy of the uploaded data
    result = data.copy(deep=True)

    # Step 4: Identify missing review text
    # This includes None, NaN, empty strings and spaces
    missing_review = (
        result["review"].isna()
        | result["review"].apply(
            lambda value: isinstance(value, str) and not value.strip()
        )
    )

    # Step 5: Identify missing ratings
    # None, NaN and empty strings count as missing
    missing_rating = (
        result["rating"].isna()
        | result["rating"].apply(
            lambda value: isinstance(value, str) and not value.strip()
        )
    )

    # Step 6: Check ratings that are present
    available_ratings = result.loc[
        ~missing_rating, "rating"
    ]

    # Convert ratings temporarily for validation
    numeric_ratings = pd.to_numeric(
        available_ratings,
        errors="coerce"
    )

    # Step 7: Identify invalid ratings
    invalid_rating = (
        numeric_ratings.isna()
        | (numeric_ratings < 1)
        | (numeric_ratings > 5)
    )

    # Step 8: Raise an error if an invalid rating exists
    if invalid_rating.any():
        raise ValueError(
            "Invalid rating found. Ratings must be between 1 and 5."
        )

    # Step 9: Exclude rows with missing review text
    result = result.loc[~missing_review].copy()

    # Step 10: Return the cleaned DataFrame
    return result
