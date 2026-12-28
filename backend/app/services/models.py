"""
SQLAlchemy 2.0 ORM models for TruthTrace.

These classes mirror the existing MySQL tables in
database/schema/001_init.sql. They map to tables that already exist;
they do not create or alter them. The database owns the schema.
"""
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    TIMESTAMP,
    Boolean,
    CheckConstraint,
    Date,
    Enum,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.mysql import BIGINT, INTEGER, TINYINT
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.services.db import Base

SENTIMENT_LABELS = ("positive", "neutral", "negative")


class Product(Base):
    """Products being reviewed (table: products)."""

    __tablename__ = "products"

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    sku: Mapped[str] = mapped_column(String(64), nullable=False)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )

    reviews: Mapped[list["Review"]] = relationship(
        back_populates="product", passive_deletes=True
    )
    reports: Mapped[list["ReliabilityReport"]] = relationship(
        back_populates="product", passive_deletes=True
    )

    __table_args__ = (
        UniqueConstraint("sku", name="uq_products_sku"),
        Index("idx_products_category", "category"),
    )


class Review(Base):
    """Imported raw reviews (table: reviews)."""

    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("products.id", ondelete="CASCADE", name="fk_reviews_product"),
        nullable=False,
    )
    reviewer_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    rating: Mapped[int] = mapped_column(TINYINT(unsigned=True), nullable=False)
    raw_text: Mapped[str] = mapped_column(Text, nullable=False)
    cleaned_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    review_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    source_file: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )

    product: Mapped["Product"] = relationship(back_populates="reviews")
    analysis: Mapped[Optional["ReviewAnalysis"]] = relationship(
        back_populates="review", uselist=False, passive_deletes=True
    )

    __table_args__ = (
        Index("idx_reviews_product", "product_id"),
        Index("idx_reviews_product_date", "product_id", "review_date"),
        Index("idx_reviews_source_file", "source_file"),
        CheckConstraint("rating BETWEEN 1 AND 5", name="chk_reviews_rating"),
    )


class ReviewAnalysis(Base):
    """Per-review NLP results, one row per review (table: review_analysis)."""

    __tablename__ = "review_analysis"

    id: Mapped[int] = mapped_column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)
    review_id: Mapped[int] = mapped_column(
        BIGINT(unsigned=True),
        ForeignKey("reviews.id", ondelete="CASCADE", name="fk_analysis_review"),
        nullable=False,
    )
    sentiment_label: Mapped[str] = mapped_column(
        Enum(*SENTIMENT_LABELS, name="sentiment_label", native_enum=True, validate_strings=True),
        nullable=False,
    )
    sentiment_score: Mapped[Decimal] = mapped_column(Numeric(4, 3), nullable=False)
    is_repetitive: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="0"
    )
    is_suspicious: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="0"
    )
    repetition_score: Mapped[Decimal] = mapped_column(
        Numeric(4, 3), nullable=False, default=Decimal("0.000"), server_default="0.000"
    )
    complaint_topic: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    analyzed_at: Mapped[datetime] = mapped_column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )

    review: Mapped["Review"] = relationship(back_populates="analysis")

    __table_args__ = (
        UniqueConstraint("review_id", name="uq_review_analysis_review"),
        Index("idx_analysis_sentiment", "sentiment_label"),
        Index("idx_analysis_flags", "is_suspicious", "is_repetitive"),
        Index("idx_analysis_topic", "complaint_topic"),
        CheckConstraint(
            "sentiment_score BETWEEN -1.000 AND 1.000",
            name="chk_analysis_sentiment_score",
        ),
        CheckConstraint(
            "repetition_score BETWEEN 0.000 AND 1.000",
            name="chk_analysis_repetition_score",
        ),
        CheckConstraint("is_repetitive IN (0, 1)", name="chk_analysis_is_repetitive"),
        CheckConstraint("is_suspicious IN (0, 1)", name="chk_analysis_is_suspicious"),
    )


class ReliabilityReport(Base):
    """Point-in-time product reliability summaries (table: reliability_reports)."""

    __tablename__ = "reliability_reports"

    id: Mapped[int] = mapped_column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("products.id", ondelete="CASCADE", name="fk_reports_product"),
        nullable=False,
    )
    total_reviews: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), nullable=False, default=0, server_default="0"
    )
    positive_count: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), nullable=False, default=0, server_default="0"
    )
    neutral_count: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), nullable=False, default=0, server_default="0"
    )
    negative_count: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), nullable=False, default=0, server_default="0"
    )
    suspicious_count: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), nullable=False, default=0, server_default="0"
    )
    top_complaint: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    reliability_score: Mapped[Decimal] = mapped_column(Numeric(5, 2), nullable=False)
    generated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )

    product: Mapped["Product"] = relationship(back_populates="reports")

    __table_args__ = (
        Index("idx_reports_product_generated", "product_id", "generated_at"),
        CheckConstraint(
            "reliability_score BETWEEN 0.00 AND 100.00",
            name="chk_reports_score",
        ),
        CheckConstraint(
            "positive_count + neutral_count + negative_count <= total_reviews",
            name="chk_reports_sentiment_counts",
        ),
        CheckConstraint(
            "suspicious_count <= total_reviews",
            name="chk_reports_suspicious",
        ),
    )
