"""
Read-only API routes for TruthTrace (Step 2).

Endpoints:
    GET /products
    GET /products/{product_id}/reviews      (LEFT JOIN review_analysis)
    GET /products/{product_id}/complaints   (grouped complaint_topic counts)
    GET /products/{product_id}/report       (latest reliability report)
"""
from datetime import date, datetime
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Path, Query
from pydantic import BaseModel
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.services.db import get_db
from app.services.models import ReliabilityReport, Product, Review, ReviewAnalysis

router = APIRouter(tags=["products"])

ProductId = Annotated[int, Path(ge=1, description="Product ID")]


# ---------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------
class ProductOut(BaseModel):
    id: int
    name: str
    sku: str
    category: Optional[str] = None
    created_at: datetime


class ReviewOut(BaseModel):
    review_id: int
    reviewer_name: Optional[str] = None
    rating: int
    raw_text: str
    review_date: Optional[date] = None
    source_file: Optional[str] = None
    # Analysis fields are null when the review has not been analyzed yet.
    sentiment_label: Optional[str] = None
    sentiment_score: Optional[float] = None
    is_repetitive: Optional[bool] = None
    is_suspicious: Optional[bool] = None
    repetition_score: Optional[float] = None
    complaint_topic: Optional[str] = None
    analyzed_at: Optional[datetime] = None


class ComplaintOut(BaseModel):
    complaint_topic: str
    mentions: int


class ReportOut(BaseModel):
    id: int
    product_id: int
    total_reviews: int
    positive_count: int
    neutral_count: int
    negative_count: int
    suspicious_count: int
    top_complaint: Optional[str] = None
    reliability_score: float
    generated_at: datetime


# ---------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------
def _require_product(db: Session, product_id: int) -> None:
    """Raise 404 when the product does not exist."""
    if db.get(Product, product_id) is None:
        raise HTTPException(status_code=404, detail="Product not found")


# ---------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------
@router.get("/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)) -> list[ProductOut]:
    """Return all products ordered by ID."""
    rows = db.execute(select(Product).order_by(Product.id)).scalars().all()
    return [
        ProductOut(
            id=p.id,
            name=p.name,
            sku=p.sku,
            category=p.category,
            created_at=p.created_at,
        )
        for p in rows
    ]


@router.get("/products/{product_id}/reviews", response_model=list[ReviewOut])
def list_product_reviews(
    product_id: ProductId,
    limit: int = Query(50, ge=1, le=200, description="Page size"),
    offset: int = Query(0, ge=0, description="Rows to skip"),
    db: Session = Depends(get_db),
) -> list[ReviewOut]:
    """Return a product's reviews with their analysis results (newest first)."""
    _require_product(db, product_id)

    stmt = (
        select(Review, ReviewAnalysis)
        .outerjoin(ReviewAnalysis, ReviewAnalysis.review_id == Review.id)
        .where(Review.product_id == product_id)
        .order_by(desc(Review.review_date), desc(Review.id))
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(stmt).all()

    results: list[ReviewOut] = []
    for review, analysis in rows:
        results.append(
            ReviewOut(
                review_id=review.id,
                reviewer_name=review.reviewer_name,
                rating=review.rating,
                raw_text=review.raw_text,
                review_date=review.review_date,
                source_file=review.source_file,
                sentiment_label=analysis.sentiment_label if analysis else None,
                sentiment_score=float(analysis.sentiment_score) if analysis else None,
                is_repetitive=bool(analysis.is_repetitive) if analysis else None,
                is_suspicious=bool(analysis.is_suspicious) if analysis else None,
                repetition_score=float(analysis.repetition_score) if analysis else None,
                complaint_topic=analysis.complaint_topic if analysis else None,
                analyzed_at=analysis.analyzed_at if analysis else None,
            )
        )
    return results


@router.get("/products/{product_id}/complaints", response_model=list[ComplaintOut])
def list_product_complaints(
    product_id: ProductId,
    db: Session = Depends(get_db),
) -> list[ComplaintOut]:
    """Return complaint topics for a product with mention counts (highest first)."""
    _require_product(db, product_id)

    mentions = func.count(ReviewAnalysis.id).label("mentions")
    stmt = (
        select(ReviewAnalysis.complaint_topic, mentions)
        .join(Review, Review.id == ReviewAnalysis.review_id)
        .where(
            Review.product_id == product_id,
            ReviewAnalysis.complaint_topic.is_not(None),
        )
        .group_by(ReviewAnalysis.complaint_topic)
        .order_by(desc("mentions"), ReviewAnalysis.complaint_topic)
    )
    rows = db.execute(stmt).all()
    return [
        ComplaintOut(complaint_topic=topic, mentions=int(count))
        for topic, count in rows
    ]


@router.get("/products/{product_id}/report", response_model=ReportOut)
def get_product_report(
    product_id: ProductId,
    db: Session = Depends(get_db),
) -> ReportOut:
    """Return the most recent reliability report for a product, or 404."""
    _require_product(db, product_id)

    stmt = (
        select(ReliabilityReport)
        .where(ReliabilityReport.product_id == product_id)
        .order_by(desc(ReliabilityReport.generated_at), desc(ReliabilityReport.id))
        .limit(1)
    )
    report = db.execute(stmt).scalar_one_or_none()
    if report is None:
        raise HTTPException(status_code=404, detail="No reliability report for this product")

    return ReportOut(
        id=report.id,
        product_id=report.product_id,
        total_reviews=report.total_reviews,
        positive_count=report.positive_count,
        neutral_count=report.neutral_count,
        negative_count=report.negative_count,
        suspicious_count=report.suspicious_count,
        top_complaint=report.top_complaint,
        reliability_score=float(report.reliability_score),
        generated_at=report.generated_at,
    )
