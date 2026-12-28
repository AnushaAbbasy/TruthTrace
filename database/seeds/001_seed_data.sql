-- =====================================================================
-- TruthTrace - seed data (demo + SQE test fixtures)
-- File: database/seeds/001_seed_data.sql
--
-- Safe to re-run: clears all TruthTrace data first, then reloads it
-- with explicit IDs so foreign-key references stay predictable.
-- Run AFTER database/schema/001_init.sql.
--
-- Dataset:
--   Product 1: AeroBlend Pro 900 Blender   (6 reviews, 1 duplicate pair)
--   Product 2: SoundCore Wireless X2       (6 reviews, promo cluster)
-- =====================================================================

USE truthtrace;

-- ---------------------------------------------------------------------
-- 1. Clean reset (children first; TRUNCATE also resets AUTO_INCREMENT)
-- ---------------------------------------------------------------------
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE reliability_reports;
TRUNCATE TABLE review_analysis;
TRUNCATE TABLE reviews;
TRUNCATE TABLE products;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- 2. Products
-- ---------------------------------------------------------------------
INSERT INTO products (id, name, sku, category) VALUES
  (1, 'AeroBlend Pro 900 Blender',     'ABP-900',  'Kitchen Appliances'),
  (2, 'SoundCore Wireless X2 Headphones', 'SCX-HP2', 'Audio Electronics');

-- ---------------------------------------------------------------------
-- 3. Reviews (12 total)
--    Reviews 4 and 5 are an exact duplicate pair (product 1).
--    Reviews 10 and 11 are a promotional near-duplicate pair (product 2).
-- ---------------------------------------------------------------------
INSERT INTO reviews
  (id, product_id, reviewer_name, rating, raw_text, cleaned_text, review_date, source_file)
VALUES
  -- Product 1: AeroBlend Pro 900
  (1, 1, 'Maria L.', 5,
   'Crushes ice in seconds and the jar is easy to clean. Best blender I have owned.',
   'crushes ice in seconds and the jar is easy to clean best blender i have owned',
   '2026-03-04', 'blender_reviews_2026_q1.csv'),
  (2, 1, 'Daniel K.', 2,
   'Motor overheated after the third smoothie and the lid cracked within a month. Very disappointed for the price.',
   'motor overheated after the third smoothie and the lid cracked within a month very disappointed for the price',
   '2026-03-06', 'blender_reviews_2026_q1.csv'),
  (3, 1, 'Priya S.', 1,
   'Leaks from the base every time I blend anything thick. Support never replied to my emails.',
   'leaks from the base every time i blend anything thick support never replied to my emails',
   '2026-03-07', 'blender_reviews_2026_q1.csv'),
  (4, 1, 'Tom H.', 5,
   'Great blender!!! Highly recommend to everyone!!!',
   'great blender highly recommend to everyone',
   '2026-03-08', 'blender_reviews_2026_q1.csv'),
  (5, 1, 'Anon User 88', 5,
   'Great blender!!! Highly recommend to everyone!!!',
   'great blender highly recommend to everyone',
   '2026-03-08', 'blender_reviews_2026_q1.csv'),
  (6, 1, 'Jenna W.', 3,
   'Works fine for smoothies but it is noisy and the pulse button feels cheap.',
   'works fine for smoothies but it is noisy and the pulse button feels cheap',
   '2026-03-10', 'blender_reviews_2026_q1.csv'),

  -- Product 2: SoundCore Wireless X2
  (7, 2, 'Omar R.', 5,
   'Battery lasts about 30 hours and noise cancelling is excellent on long flights.',
   'battery lasts about 30 hours and noise cancelling is excellent on long flights',
   '2026-03-05', 'headphones_reviews_2026_q1.csv'),
  (8, 2, 'Lena B.', 1,
   'Left earcup stopped charging after two weeks. Bluetooth keeps dropping when my phone is in my bag.',
   'left earcup stopped charging after two weeks bluetooth keeps dropping when my phone is in my bag',
   '2026-03-06', 'headphones_reviews_2026_q1.csv'),
  (9, 2, 'Chris P.', 2,
   'Bass sounds muddy and the ear pads started peeling after one month of normal use.',
   'bass sounds muddy and the ear pads started peeling after one month of normal use',
   '2026-03-09', 'headphones_reviews_2026_q1.csv'),
  (10, 2, 'Best Deals Store', 5,
   'Amazing headphones, amazing sound, amazing price. Buy now from our store link!',
   'amazing headphones amazing sound amazing price buy now from our store link',
   '2026-03-11', 'headphones_reviews_2026_q1.csv'),
  (11, 2, 'Happy Buyer 2291', 5,
   'Amazing headphones amazing sound amazing price buy now',
   'amazing headphones amazing sound amazing price buy now',
   '2026-03-11', 'headphones_reviews_2026_q1.csv'),
  (12, 2, 'Ana M.', 3,
   'Comfortable for long sessions and the case is compact, but pairing with the app took three tries.',
   'comfortable for long sessions and the case is compact but pairing with the app took three tries',
   '2026-03-12', 'headphones_reviews_2026_q1.csv');

-- ---------------------------------------------------------------------
-- 4. Review analysis (one row per review, same IDs as reviews)
--    complaint_topic is NULL for positive reviews with no complaint.
-- ---------------------------------------------------------------------
INSERT INTO review_analysis
  (id, review_id, sentiment_label, sentiment_score, is_repetitive,
   is_suspicious, repetition_score, complaint_topic)
VALUES
  (1,  1,  'positive', 0.880,  0, 0, 0.000, NULL),
  (2,  2,  'negative', -0.720, 0, 0, 0.000, 'Build Quality'),
  (3,  3,  'negative', -0.810, 0, 0, 0.000, 'Leakage'),
  (4,  4,  'positive', 0.750,  1, 0, 0.970, NULL),          -- duplicate pair
  (5,  5,  'positive', 0.750,  1, 1, 0.970, NULL),          -- duplicate pair, anonymous account
  (6,  6,  'neutral',  0.050,  0, 0, 0.000, 'Build Quality'),
  (7,  7,  'positive', 0.900,  0, 0, 0.000, NULL),
  (8,  8,  'negative', -0.850, 0, 0, 0.000, 'Connectivity'),
  (9,  9,  'negative', -0.540, 0, 0, 0.000, 'Build Quality'),
  (10, 10, 'positive', 0.920,  1, 1, 0.930, NULL),          -- promo cluster
  (11, 11, 'positive', 0.920,  1, 1, 0.930, NULL),          -- promo cluster
  (12, 12, 'neutral',  0.120,  0, 0, 0.000, 'Connectivity');

-- ---------------------------------------------------------------------
-- 5. Reliability reports (2 rows, one per product)
--    Counts match the analysis rows above.
--    Product 1: 3 positive, 1 neutral, 2 negative, 1 suspicious.
--    Product 2: 3 positive, 1 neutral, 2 negative, 2 suspicious.
-- ---------------------------------------------------------------------
INSERT INTO reliability_reports
  (id, product_id, total_reviews, positive_count, neutral_count,
   negative_count, suspicious_count, top_complaint, reliability_score, generated_at)
VALUES
  (1, 1, 6, 3, 1, 2, 1, 'Build Quality', 48.61, '2026-03-12 09:00:00'),
  (2, 2, 6, 3, 1, 2, 2, 'Connectivity',  38.89, '2026-03-12 09:05:00');
