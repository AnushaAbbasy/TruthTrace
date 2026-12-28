"""
SQE API tests for TruthTrace (Step 3).

Uses only the standard library (unittest) and fastapi.testclient.TestClient.
Requires the MySQL database to be running and seeded
(database/schema/001_init.sql, then database/seeds/001_seed_data.sql).

Run from the backend/ directory:
    python -m unittest tests.test_api -v
"""
import sys
import unittest
from pathlib import Path

# Make the backend/ directory importable so `app` resolves when running from any location.
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

PRODUCT_KEYS = {"id", "name", "sku", "category", "created_at"}
REVIEW_KEYS = {
    "review_id",
    "reviewer_name",
    "rating",
    "raw_text",
    "review_date",
    "source_file",
    "sentiment_label",
    "sentiment_score",
    "is_repetitive",
    "is_suspicious",
    "repetition_score",
    "complaint_topic",
    "analyzed_at",
}
COMPLAINT_KEYS = {"complaint_topic", "mentions"}


class TruthTraceApiTests(unittest.TestCase):
    """Five SQE checks against the running API and seeded MySQL data."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def test_01_health_returns_ok(self) -> None:
        """GET /health returns 200 with status 'ok' when MySQL answers SELECT 1."""
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["database"], "connected")
        self.assertEqual(body["query"], "SELECT 1")

    def test_02_products_returns_at_least_one_product(self) -> None:
        """GET /products returns 200 with a list of at least one product in ProductOut shape."""
        response = self.client.get("/products")

        self.assertEqual(response.status_code, 200)
        products = response.json()
        self.assertIsInstance(products, list)
        self.assertGreaterEqual(len(products), 1)
        self.assertEqual(set(products[0].keys()), PRODUCT_KEYS)

    def test_03_product_reviews_returns_200(self) -> None:
        """GET /products/1/reviews returns 200 with a list of ReviewOut objects."""
        response = self.client.get("/products/1/reviews")

        self.assertEqual(response.status_code, 200)
        reviews = response.json()
        self.assertIsInstance(reviews, list)
        if reviews:
            self.assertEqual(set(reviews[0].keys()), REVIEW_KEYS)

    def test_04_product_complaints_returns_200(self) -> None:
        """GET /products/1/complaints returns 200 with a list of ComplaintOut objects."""
        response = self.client.get("/products/1/complaints")

        self.assertEqual(response.status_code, 200)
        complaints = response.json()
        self.assertIsInstance(complaints, list)
        if complaints:
            self.assertEqual(set(complaints[0].keys()), COMPLAINT_KEYS)

    def test_05_unknown_product_report_returns_404(self) -> None:
        """GET /products/9999/report returns 404 because the product does not exist."""
        response = self.client.get("/products/9999/report")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Product not found")


if __name__ == "__main__":
    unittest.main()
