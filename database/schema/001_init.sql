-- =====================================================================
-- TruthTrace - MySQL 8 schema initialization
-- File: database/schema/001_init.sql
--
-- Creates the truthtrace database (utf8mb4) and its normalized tables:
--   products -> reviews -> review_analysis   (1:N, then 1:1)
--   products -> reliability_reports          (1:N)
--
-- Requires MySQL 8.0.16+ (CHECK constraints are enforced from 8.0.16).
-- WARNING: this script drops existing TruthTrace tables. It is intended
-- for development and demo setup. Run the seed script afterwards.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS truthtrace
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE truthtrace;

-- Drop in child -> parent order so re-runs are clean.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reliability_reports;
DROP TABLE IF EXISTS review_analysis;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS products;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- products: the items being reviewed.
-- ---------------------------------------------------------------------
CREATE TABLE products (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name        VARCHAR(200)  NOT NULL,
  sku         VARCHAR(64)   NOT NULL,
  category    VARCHAR(100)  NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_sku (sku),          -- one row per SKU
  KEY idx_products_category (category)       -- category filtering
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- reviews: imported raw reviews. raw_text is kept as received;
-- cleaned_text is the normalized text used by the NLP engine.
-- ---------------------------------------------------------------------
CREATE TABLE reviews (
  id             BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  product_id     INT UNSIGNED     NOT NULL,
  reviewer_name  VARCHAR(100)     NULL,
  rating         TINYINT UNSIGNED NOT NULL,
  raw_text       TEXT             NOT NULL,
  cleaned_text   TEXT             NULL,
  review_date    DATE             NULL,
  source_file    VARCHAR(255)     NULL,      -- import file traceability
  created_at     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_product (product_id),
  KEY idx_reviews_product_date (product_id, review_date),
  KEY idx_reviews_source_file (source_file),
  CONSTRAINT fk_reviews_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON DELETE CASCADE,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- review_analysis: one analysis result per review (1:1 via UNIQUE).
-- sentiment_score ranges from -1.000 (very negative) to 1.000 (very positive).
-- repetition_score ranges from 0.000 (unique) to 1.000 (identical text).
-- complaint_topic is set for negative/neutral reviews with a complaint.
-- ---------------------------------------------------------------------
CREATE TABLE review_analysis (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  review_id         BIGINT UNSIGNED NOT NULL,
  sentiment_label   ENUM('positive','neutral','negative') NOT NULL,
  sentiment_score   DECIMAL(4,3)    NOT NULL,
  is_repetitive     TINYINT(1)      NOT NULL DEFAULT 0,   -- 0/1 (BOOLEAN)
  is_suspicious     TINYINT(1)      NOT NULL DEFAULT 0,   -- 0/1 (BOOLEAN)
  repetition_score  DECIMAL(4,3)    NOT NULL DEFAULT 0.000,
  complaint_topic   VARCHAR(100)    NULL,
  analyzed_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_analysis_review (review_id),       -- 1 analysis per review
  KEY idx_analysis_sentiment (sentiment_label),
  KEY idx_analysis_flags (is_suspicious, is_repetitive),
  KEY idx_analysis_topic (complaint_topic),
  CONSTRAINT fk_analysis_review
    FOREIGN KEY (review_id) REFERENCES reviews (id)
    ON DELETE CASCADE,
  CONSTRAINT chk_analysis_sentiment_score
    CHECK (sentiment_score BETWEEN -1.000 AND 1.000),
  CONSTRAINT chk_analysis_repetition_score
    CHECK (repetition_score BETWEEN 0.000 AND 1.000),
  CONSTRAINT chk_analysis_is_repetitive CHECK (is_repetitive IN (0, 1)),
  CONSTRAINT chk_analysis_is_suspicious CHECK (is_suspicious IN (0, 1))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- reliability_reports: point-in-time summary per product. Reports are
-- appended, not overwritten, so the history of a product can be shown.
-- reliability_score ranges from 0.00 to 100.00.
-- ---------------------------------------------------------------------
CREATE TABLE reliability_reports (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id        INT UNSIGNED    NOT NULL,
  total_reviews     INT UNSIGNED    NOT NULL DEFAULT 0,
  positive_count    INT UNSIGNED    NOT NULL DEFAULT 0,
  neutral_count     INT UNSIGNED    NOT NULL DEFAULT 0,
  negative_count    INT UNSIGNED    NOT NULL DEFAULT 0,
  suspicious_count  INT UNSIGNED    NOT NULL DEFAULT 0,
  top_complaint     VARCHAR(100)    NULL,
  reliability_score DECIMAL(5,2)    NOT NULL,
  generated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reports_product_generated (product_id, generated_at),
  CONSTRAINT fk_reports_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON DELETE CASCADE,
  CONSTRAINT chk_reports_score
    CHECK (reliability_score BETWEEN 0.00 AND 100.00),
  CONSTRAINT chk_reports_sentiment_counts
    CHECK (positive_count + neutral_count + negative_count <= total_reviews),
  CONSTRAINT chk_reports_suspicious
    CHECK (suspicious_count <= total_reviews)
) ENGINE=InnoDB;
