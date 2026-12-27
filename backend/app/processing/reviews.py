"""Load and clean review tables.

This module works on rows and columns (the spreadsheet side of a review file).
It does not interpret the meaning of the text. Text cleaning lives in
``app.nlp.preprocessing``.
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import BinaryIO, TextIO

import pandas as pd

# Column names TruthTrace understands. Only review_text is required.
REVIEW_TEXT_COLUMN = "review_text"
RATING_COLUMN = "rating"
KNOWN_COLUMNS = ("product_name", "rating", "review_text", "review_date")


class ReviewDataError(ValueError):
    """Raised when a review file cannot be read or does not have the required column."""


def load_reviews_csv(source: str | Path | TextIO | BinaryIO) -> pd.DataFrame:
    """Read a CSV into a DataFrame.

    ``source`` may be a file path or an open file (used by the upload endpoint).
    The caller receives the raw table. Call ``clean_reviews`` before analysis.
    """
    try:
        reviews = pd.read_csv(source, encoding="utf-8-sig")
    except pd.errors.EmptyDataError as error:
        raise ReviewDataError(
            "The CSV file is empty. Add a header row and at least one review."
        ) from error
    except pd.errors.ParserError as error:
        raise ReviewDataError(f"The file is not a valid CSV: {error}") from error
    except FileNotFoundError as error:
        raise ReviewDataError(f"Could not find the review file: {source}") from error
    except OSError as error:
        raise ReviewDataError(f"Could not read the review file: {error}") from error

    return _standardize_columns(reviews)


def validate_review_columns(reviews: pd.DataFrame) -> None:
    """Check that the table has a review_text column.

    A rating column is optional. Other columns (product name, date) are kept
    when they are present, but they are not required.
    """
    if REVIEW_TEXT_COLUMN not in reviews.columns:
        found = ", ".join(str(column) for column in reviews.columns) or "(none)"
        raise ReviewDataError(
            "The CSV is missing the required 'review_text' column. "
            f"Columns found: {found}."
        )


def clean_reviews(reviews: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Drop unusable rows and return the cleaned table plus a summary.

    What is removed:
    - Rows with no review text (blank or missing).
    - Exact duplicate rows after the text is trimmed. The first copy is kept.

    Two reviews that share the same words but differ in rating, product, or
    date are NOT removed here. Spotting copied text that is not an exact
    duplicate is a later stage.

    The original wording is only trimmed. Lowercasing and lemmatization happen
    later and are stored in new columns, not in ``review_text``.
    """
    validate_review_columns(reviews)

    working = reviews.copy()
    original_rows = len(working)

    working[REVIEW_TEXT_COLUMN] = working[REVIEW_TEXT_COLUMN].map(_trim_text)
    empty_mask = working[REVIEW_TEXT_COLUMN].eq("")
    empty_reviews_removed = int(empty_mask.sum())
    working = working.loc[~empty_mask].copy()

    invalid_ratings = 0
    if RATING_COLUMN in working.columns:
        working[RATING_COLUMN], invalid_ratings = _coerce_ratings(working[RATING_COLUMN])

    before_duplicates = len(working)
    # keep="first" retains the earliest copy of a fully identical row.
    working = working.drop_duplicates(keep="first").reset_index(drop=True)
    duplicate_rows_removed = before_duplicates - len(working)

    summary = summarize_dataset(
        working,
        original_rows=original_rows,
        empty_reviews_removed=empty_reviews_removed,
        duplicate_rows_removed=duplicate_rows_removed,
        invalid_ratings=invalid_ratings,
    )
    return working, summary


def summarize_dataset(
    reviews: pd.DataFrame,
    *,
    original_rows: int,
    empty_reviews_removed: int,
    duplicate_rows_removed: int,
    invalid_ratings: int = 0,
) -> dict:
    """Describe the table after cleaning. This is not a sentiment summary."""
    has_rating = RATING_COLUMN in reviews.columns
    missing_ratings = 0
    if has_rating:
        missing_ratings = int(reviews[RATING_COLUMN].isna().sum())

    return {
        "original_rows": int(original_rows),
        "cleaned_rows": int(len(reviews)),
        "empty_reviews_removed": int(empty_reviews_removed),
        "duplicate_rows_removed": int(duplicate_rows_removed),
        "columns": [str(column) for column in reviews.columns],
        "has_rating": has_rating,
        "missing_ratings": missing_ratings,
        "invalid_ratings": int(invalid_ratings),
    }


def _standardize_columns(reviews: pd.DataFrame) -> pd.DataFrame:
    """Rename known headers so 'Review_Text' and ' review_text ' both work."""
    rename_map = {}
    for column in reviews.columns:
        normalized = str(column).strip().lower()
        if normalized in KNOWN_COLUMNS:
            rename_map[column] = normalized
    return reviews.rename(columns=rename_map)


def _trim_text(value: object) -> str:
    """Return stripped text, or an empty string when the cell is missing."""
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return ""
    if pd.isna(value):
        return ""
    return str(value).strip()


def _coerce_ratings(ratings: pd.Series) -> tuple[pd.Series, int]:
    """Turn the rating column into numbers.

    Non-numeric values and numbers outside 1 to 5 become missing (NaN).
    The row is kept, because the written review is still usable. Those
    ratings are excluded from the average later.
    """
    numeric = pd.to_numeric(ratings, errors="coerce")
    # A value that was present but is not a number from 1 to 5 is invalid.
    was_present = ratings.notna() & ratings.astype(str).str.strip().ne("")
    out_of_range = numeric.notna() & ((numeric < 1) | (numeric > 5))
    invalid = int((was_present & numeric.isna()).sum() + out_of_range.sum())
    numeric = numeric.mask(out_of_range)
    return numeric, invalid
