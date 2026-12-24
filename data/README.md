# Data Directory

This folder stores the raw product review datasets and the processed data generated during analysis. Raw files are the original imports. Processed files are the cleaned and analyzed outputs produced from those imports.

## Folder Structure

- `raw/`: Contains original imported product review datasets.
- `processed/`: Contains cleaned and analyzed review data.

## Dataset: product_reviews.csv

`raw/product_reviews.csv` is the sample review dataset. Each row is one customer review.

| Column | Description |
| --- | --- |
| product_name | Name of the product being reviewed |
| rating | Customer rating from 1 to 5 |
| review_text | Actual written customer review |
| review_date | Date the review was submitted |

## Purpose

TruthTrace uses this dataset to study a product from its reviews:

- **Sentiment analysis.** `review_text` and `rating` show whether a review is positive, negative, or neutral.
- **Duplicate review detection.** Repeated `review_text` values mark reviews that were copied exactly.
- **Suspicious pattern identification.** Very similar wording, repeated scores, and clustered dates suggest reviews that may not be independent.
- **Common complaint extraction.** Negative and mixed reviews are grouped by theme, such as battery, sound quality, delivery, and build quality.
- **Positive and negative feedback comparison.** High-rated and low-rated reviews are set side by side to see what customers praise and what they complain about.
