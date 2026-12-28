-- =====================================================================
-- TruthTrace - SQE verification queries
-- File: database/tests/verify_database.sql
--
-- Run after schema + seed:
--   mysql -u <user> -p < database/schema/001_init.sql
--   mysql -u <user> -p < database/seeds/001_seed_data.sql
--   mysql -u <user> -p < database/tests/verify_database.sql
--
-- Expected seed results are noted in each section.
-- =====================================================================

USE truthtrace;

-- ---------------------------------------------------------------------
-- Q1. Row counts per table
-- Expected: products 2, reviews 12, review_analysis 12, reliability_reports 2
-- ---------------------------------------------------------------------
SELECT 'products'            AS table_name, COUNT(*) AS row_count FROM products
UNION ALL
SELECT 'reviews',                            COUNT(*) FROM reviews
UNION ALL
SELECT 'review_analysis',                    COUNT(*) FROM review_analysis
UNION ALL
SELECT 'reliability_reports',                COUNT(*) FROM reliability_reports;

-- ---------------------------------------------------------------------
-- Q2. Product + review + sentiment + flags (join across all core tables)
-- Expected: 12 rows; review 5 and reviews 10-11 show is_suspicious = 1.
-- ---------------------------------------------------------------------
SELECT
  p.name             AS product,
  r.id               AS review_id,
  r.rating,
  a.sentiment_label,
  a.sentiment_score,
  a.is_repetitive,
  a.is_suspicious,
  a.repetition_score,
  a.complaint_topic
FROM reviews r
JOIN products p          ON p.id = r.product_id
JOIN review_analysis a   ON a.review_id = r.id
ORDER BY p.id, r.id;

-- ---------------------------------------------------------------------
-- Q3. Positive vs. negative breakdown per product
-- Expected: AeroBlend 3 positive / 2 negative (60.00% positive);
--           SoundCore 3 positive / 2 negative (50.00% positive).
-- ---------------------------------------------------------------------
SELECT
  p.name AS product,
  COUNT(*) AS total_reviews,
  SUM(CASE WHEN a.sentiment_label = 'positive' THEN 1 ELSE 0 END) AS positive_reviews,
  SUM(CASE WHEN a.sentiment_label = 'neutral'  THEN 1 ELSE 0 END) AS neutral_reviews,
  SUM(CASE WHEN a.sentiment_label = 'negative' THEN 1 ELSE 0 END) AS negative_reviews,
  ROUND(100 * SUM(CASE WHEN a.sentiment_label = 'positive' THEN 1 ELSE 0 END) / COUNT(*), 2)
        AS positive_pct,
  ROUND(100 * SUM(CASE WHEN a.sentiment_label = 'negative' THEN 1 ELSE 0 END) / COUNT(*), 2)
        AS negative_pct
FROM products p
JOIN reviews r         ON r.product_id = p.id
JOIN review_analysis a ON a.review_id = r.id
GROUP BY p.id, p.name
ORDER BY p.id;

-- ---------------------------------------------------------------------
-- Q4. Top complaint topics per product (ranked by mention count)
-- Expected: AeroBlend top topic = Build Quality (2 mentions);
--           SoundCore top topic = Connectivity (2 mentions).
-- ---------------------------------------------------------------------
SELECT
  p.name             AS product,
  a.complaint_topic,
  COUNT(*)           AS mentions
FROM review_analysis a
JOIN reviews r  ON r.id = a.review_id
JOIN products p ON p.id = r.product_id
WHERE a.complaint_topic IS NOT NULL
GROUP BY p.id, p.name, a.complaint_topic
ORDER BY p.id, mentions DESC, a.complaint_topic;

-- ---------------------------------------------------------------------
-- Q5. Reliability report summary (latest report per product),
--     reconciled against live counts from reviews/review_analysis.
-- Expected: stored and recalculated totals match; reliability scores
--           48.61 (AeroBlend) and 38.89 (SoundCore).
-- ---------------------------------------------------------------------
SELECT
  p.name                AS product,
  rr.total_reviews      AS report_total,
  (SELECT COUNT(*)
     FROM reviews r
    WHERE r.product_id = rr.product_id)            AS actual_total,
  rr.positive_count,
  rr.neutral_count,
  rr.negative_count,
  rr.suspicious_count,
  (SELECT COUNT(*)
     FROM reviews r
     JOIN review_analysis a ON a.review_id = r.id
    WHERE r.product_id = rr.product_id
      AND a.is_suspicious = 1)                     AS actual_suspicious,
  rr.top_complaint,
  rr.reliability_score,
  rr.generated_at
FROM reliability_reports rr
JOIN products p ON p.id = rr.product_id
WHERE rr.id IN (
  SELECT MAX(id) FROM reliability_reports GROUP BY product_id
)
ORDER BY p.id;
