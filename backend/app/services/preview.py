"""Build a preview of an uploaded review CSV.

This is the workflow the API calls. It connects table cleaning, text
preprocessing, and the rating baseline. It does not save anything to MySQL.
"""

from __future__ import annotations

import math
from typing import BinaryIO, TextIO

import pandas as pd

from app.nlp.analyzer import analyze_reviews
from app.nlp.preprocessing import preprocess_reviews
from app.processing.reviews import RATING_COLUMN, clean_reviews, load_reviews_csv

# The response shows a few cleaned rows so a caller can see real output
# without downloading the whole table.
PREVIEW_ROW_LIMIT = 5


def build_review_preview(source: str | TextIO | BinaryIO, filename: str) -> dict:
    """Load one CSV and return a JSON-ready summary of real processing."""
    raw_reviews = load_reviews_csv(source)
    cleaned, summary = clean_reviews(raw_reviews)
    analysis = analyze_reviews(cleaned)
    # Preprocess after row cleaning so blank and duplicate rows are not tokenized.
    processed = preprocess_reviews(cleaned)

    return {
        "filename": filename,
        "summary": summary,
        "analysis": analysis,
        "preview": _preview_rows(processed),
    }


def _preview_rows(reviews: pd.DataFrame) -> list[dict]:
    """Convert the first few processed rows into plain Python values."""
    rows: list[dict] = []
    subset = reviews.head(PREVIEW_ROW_LIMIT)
    for record in subset.to_dict(orient="records"):
        item = {
            "review_text": record.get("review_text", ""),
            "cleaned_text": record.get("cleaned_text", ""),
            "tokens": list(record.get("tokens", [])),
        }
        if "product_name" in record and not _is_missing(record["product_name"]):
            item["product_name"] = str(record["product_name"])
        if RATING_COLUMN in reviews.columns:
            item["rating"] = _json_number(record.get(RATING_COLUMN))
        rows.append(item)
    return rows


def _json_number(value: object) -> float | None:
    """Return a float, or None when the rating cell is missing."""
    if value is None or _is_missing(value):
        return None
    return float(value)


def _is_missing(value: object) -> bool:
    """True for None and NaN. Other values, including 0, are present."""
    if value is None:
        return True
    if isinstance(value, float) and math.isnan(value):
        return True
    try:
        missing = pd.isna(value)
    except (TypeError, ValueError):
        return False
    # pd.isna can return an array for list-like values. Those are not ratings.
    if not isinstance(missing, bool):
        return False
    return missing
