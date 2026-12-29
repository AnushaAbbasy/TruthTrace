
from itertools import combinations


def find_duplicate_reviews(reviews):
    """
    Finds identical reviews in a list.

    Normalization rules:
    1. Convert reviews to lowercase.
    2. Remove unnecessary spaces.
    3. Preserve punctuation.
    4. Ignore empty reviews.

    Returns pairs of indexes for duplicate reviews.
    """

    # Step 1: Create a dictionary to store normalized reviews
    review_groups = {}

    # Step 2: Go through every review
    for index, review in enumerate(reviews):

        # Step 3: Ignore missing or invalid text values
        if not isinstance(review, str):
            continue

        # Step 4: Normalize the review
        normalized_review = " ".join(review.lower().split())

        # Step 5: Ignore empty reviews
        if not normalized_review:
            continue

        # Step 6: Store the original index of each review
        if normalized_review not in review_groups:
            review_groups[normalized_review] = []

        review_groups[normalized_review].append(index)

    # Step 7: Find all pairs of duplicate review indexes
    duplicates = []

    for indexes in review_groups.values():

        if len(indexes) > 1:
            duplicates.extend(combinations(indexes, 2))

    # Step 8: Return duplicate pairs
    return duplicates
