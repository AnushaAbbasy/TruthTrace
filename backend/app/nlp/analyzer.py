"""First-pass counts for a cleaned review table.

The groups in this file come from the star rating only. They are a baseline
we can compare against later, when a real sentiment model reads the text.
Do not describe these counts as NLP sentiment.
"""

from __future__ import annotations

import math

import numpy as np
import pandas as pd

from app.processing.reviews import RATING_COLUMN

# Shown in every result so API clients do not mistake this for a model score.
RATING_BASELINE_DISCLAIMER = (
    "Rating groups are a preliminary baseline from star ratings. "
    "They are not NLP sentiment predictions."
)


def rating_group(rating: float | None) -> str | None:
    """Map one star rating to positive, neutral, or negative.

    Rules (inclusive of the usual 1-to-5 review scale):
    - 4 or 5 -> positive
    - 3 up to but not including 4 -> neutral
    - 1 up to but not including 3 -> negative
    - missing or outside 1 to 5 -> None (unrated)

    This is not a reading of the review text.
    """
    if rating is None or (isinstance(rating, float) and math.isnan(rating)):
        return None
    try:
        if pd.isna(rating):
            return None
    except TypeError:
        return None

    value = float(rating)
    if value < 1 or value > 5:
        return None
    if value >= 4:
        return "positive"
    if value >= 3:
        return "neutral"
    return "negative"


def analyze_reviews(reviews: pd.DataFrame) -> dict:
    """Count reviews and, when a rating column exists, group them by stars.

    ``reviews`` should already have empty text and exact duplicate rows removed.
    Text columns are ignored on purpose. Sentiment of the written review is a
    later module.
    """
    total_reviews = int(len(reviews))
    has_rating = RATING_COLUMN in reviews.columns

    if not has_rating:
        average_rating = None
        counts = {"positive": 0, "neutral": 0, "negative": 0, "unrated": total_reviews}
    else:
        values = pd.to_numeric(reviews[RATING_COLUMN], errors="coerce").to_numpy(dtype=float)
        valid = values[~np.isnan(values)]
        # NumPy computes the mean of the numeric ratings only.
        average_rating = round(float(np.mean(valid)), 2) if valid.size else None
        labels = [_label_or_unrated(value) for value in values]
        counts = {
            "positive": labels.count("positive"),
            "neutral": labels.count("neutral"),
            "negative": labels.count("negative"),
            "unrated": labels.count("unrated"),
        }

    return {
        "total_reviews": total_reviews,
        "has_rating": has_rating,
        "average_rating": average_rating,
        "rating_groups": {
            "basis": "star_rating",
            "positive": counts["positive"],
            "neutral": counts["neutral"],
            "negative": counts["negative"],
            "unrated": counts["unrated"],
            "rules": {
                "positive": "rating >= 4 and rating <= 5",
                "neutral": "rating >= 3 and rating < 4",
                "negative": "rating >= 1 and rating < 3",
                "unrated": "rating is missing or outside 1 to 5",
            },
        },
        "disclaimer": RATING_BASELINE_DISCLAIMER,
    }


def _label_or_unrated(value: float) -> str:
    """Return a group name, using 'unrated' when rating_group has no label."""
    if math.isnan(value):
        return "unrated"
    group = rating_group(float(value))
    return group if group is not None else "unrated"
