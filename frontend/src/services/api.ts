import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PRODUCTS,
  INITIAL_REPORTS,
  INITIAL_REVIEWS,
  SENTIMENT_TRENDS,
} from '../data/mockData';
import {
  AnalysisReport,
  CreateAnalysisPayload,
  NotificationItem,
  ProductAnalysis,
  ReviewItem,
  SentimentLabel,
  TrendPoint,
} from '../data/types';

/**
 * API Service Layer for TruthTrace.
 *
 * Currently serves realistic demonstration data and simulates network latency.
 * When connecting a Python FastAPI backend + MySQL database, set
 * VITE_API_BASE_URL in `.env` (e.g., https://api.truthtrace.local/api/v1)
 * and switch `USE_MOCK_DATA` to `false` inside each endpoint method.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.toString().trim() || 'http://localhost:8000/api/v1';

// Toggle to `false` once FastAPI endpoints are deployed.
export const USE_MOCK_DATA = true;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifySentimentFromRating(rating: number): SentimentLabel {
  if (rating >= 4) return 'positive';
  if (rating <= 2) return 'negative';
  return 'neutral';
}

/**
 * Simple deterministic heuristic strictly for simulating flagged review examples
 * during the frontend-only upload preview workflow. Not a real ML/AI classifier.
 */
function simulateSuspiciousCheck(text: string): { isFlagged: boolean; reason?: string } {
  const normalized = text.toLowerCase();
  const promoPhrases = ['buy now', 'best product ever', 'five stars', 'guaranteed', 'amazing product'];
  const matches = promoPhrases.filter((phrase) => normalized.includes(phrase));
  if (matches.length >= 2 || (normalized.length < 45 && normalized.includes('best'))) {
    return {
      isFlagged: true,
      reason: `Demo heuristic: repetitive promotional phrasing detected ("${matches.slice(0, 2).join('", "') || 'generic praise'}").`,
    };
  }
  return { isFlagged: false };
}

export const truthTraceApi = {
  async fetchProducts(): Promise<ProductAnalysis[]> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/products`);
      if (!res.ok) throw new Error('Failed to fetch product analyses');
      return res.json();
    }
    await delay(180);
    return structuredClone(INITIAL_PRODUCTS);
  },

  async fetchReviews(): Promise<ReviewItem[]> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/reviews`);
      if (!res.ok) throw new Error('Failed to fetch reviews');
      return res.json();
    }
    await delay(180);
    return structuredClone(INITIAL_REVIEWS);
  },

  async fetchReports(): Promise<AnalysisReport[]> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/reports`);
      if (!res.ok) throw new Error('Failed to fetch reports');
      return res.json();
    }
    await delay(160);
    return structuredClone(INITIAL_REPORTS);
  },

  async fetchTrends(): Promise<TrendPoint[]> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/analytics/trends`);
      if (!res.ok) throw new Error('Failed to fetch sentiment trends');
      return res.json();
    }
    await delay(140);
    return structuredClone(SENTIMENT_TRENDS);
  },

  async fetchNotifications(): Promise<NotificationItem[]> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/notifications`);
      if (!res.ok) throw new Error('Failed to fetch notifications');
      return res.json();
    }
    return structuredClone(INITIAL_NOTIFICATIONS);
  },

  /**
   * Simulates uploading a CSV review batch and creating a new product analysis.
   * Future FastAPI endpoint: POST /api/v1/analyses (multipart/form-data)
   */
  async simulateAnalysis(payload: CreateAnalysisPayload): Promise<{
    product: ProductAnalysis;
    reviews: ReviewItem[];
    report: AnalysisReport;
  }> {
    if (!USE_MOCK_DATA) {
      const res = await fetch(`${API_BASE_URL}/analyses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to submit analysis');
      return res.json();
    }

    await delay(1100);

    const idSlug = payload.productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    const productId = `prod-${idSlug || 'custom'}-${Date.now().toString(36).slice(-4)}`;
    const today = new Date().toISOString().slice(0, 10);

    let positive = 0;
    let neutral = 0;
    let negative = 0;
    let suspiciousCount = 0;
    let ratingSum = 0;

    // Tally common keyword topics for the demo report summary
    const complaintBuckets: Record<string, number> = {
      'Battery problems': 0,
      'Poor build quality': 0,
      'Delivery delays': 0,
      'High pricing': 0,
      'Poor customer support': 0,
    };

    const generatedReviews: ReviewItem[] = payload.rows.map((row, index) => {
      const sentiment = classifySentimentFromRating(row.rating);
      if (sentiment === 'positive') positive += 1;
      else if (sentiment === 'neutral') neutral += 1;
      else negative += 1;

      ratingSum += row.rating;
      const lower = row.text.toLowerCase();
      if (lower.includes('battery') || lower.includes('charge') || lower.includes('drain')) {
        complaintBuckets['Battery problems'] += 1;
      }
      if (lower.includes('quality') || lower.includes('crack') || lower.includes('broken') || lower.includes('hinge')) {
        complaintBuckets['Poor build quality'] += 1;
      }
      if (lower.includes('delivery') || lower.includes('shipping') || lower.includes('delay') || lower.includes('late')) {
        complaintBuckets['Delivery delays'] += 1;
      }
      if (lower.includes('price') || lower.includes('expensive') || lower.includes('cost') || lower.includes('high')) {
        complaintBuckets['High pricing'] += 1;
      }
      if (lower.includes('support') || lower.includes('warranty') || lower.includes('ticket') || lower.includes('reply')) {
        complaintBuckets['Poor customer support'] += 1;
      }

      const check = simulateSuspiciousCheck(row.text);
      if (check.isFlagged) suspiciousCount += 1;

      return {
        id: `rev-${productId}-${index + 1}`,
        productId,
        productName: payload.productName.trim(),
        reviewerName: row.reviewer,
        rating: Math.min(5, Math.max(1, row.rating)) as 1 | 2 | 3 | 4 | 5,
        title: row.title,
        text: row.text,
        sentiment,
        suspiciousStatus: check.isFlagged ? 'potentially_suspicious' : 'normal',
        flagReason: check.reason,
        verifiedPurchase: !check.isFlagged,
        date: row.date || today,
      };
    });

    const totalReviews = generatedReviews.length;
    const averageRating = Number((ratingSum / Math.max(1, totalReviews)).toFixed(1));
    const dominantSentiment: SentimentLabel =
      positive >= neutral && positive >= negative
        ? 'positive'
        : negative >= neutral
        ? 'negative'
        : 'neutral';

    const complaints = Object.entries(complaintBuckets)
      .map(([label, count]) => ({
        label,
        count,
        percentage: Number(((count / Math.max(1, totalReviews)) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.count - a.count);

    const product: ProductAnalysis = {
      id: productId,
      name: payload.productName.trim(),
      sku: `CSV-${Math.floor(100 + Math.random() * 899)}`,
      category: payload.category,
      totalReviews,
      averageRating,
      sentimentDistribution: { positive, neutral, negative },
      dominantSentiment,
      suspiciousCount,
      analysisDate: today,
      complaints,
      positiveFeedback: [
        {
          theme: 'Positive star-rating share',
          mentions: positive,
          summary: `${positive} of ${totalReviews} uploaded rows carried 4 or 5-star ratings.`,
        },
        {
          theme: 'Dataset preview status',
          mentions: totalReviews - suspiciousCount,
          summary: 'Standard reviews parsed locally in browser simulation mode.',
        },
      ],
      negativeFeedback: [
        {
          theme: 'Critical ratings (1–2 stars)',
          mentions: negative,
          summary: `${negative} rows flagged for closer review of reported complaints.`,
        },
      ],
      reliabilityInsights: {
        summary: `This simulated summary was generated locally from "${payload.fileName}" (${totalReviews} rows). Connect the Python FastAPI backend to replace keyword-based demo heuristics with production NLP analysis.`,
        strengths: [
          `${Math.round((positive / Math.max(1, totalReviews)) * 100)}% of uploaded reviews reflect positive star ratings.`,
          'CSV schema validated and loaded cleanly into the interactive explorer.',
        ],
        weaknesses: [
          suspiciousCount > 0
            ? `${suspiciousCount} row(s) triggered demo repetitive-phrase screening and are marked Potentially Suspicious.`
            : 'No repetitive promotional phrasing matched the basic demo rules.',
          complaints[0]?.count > 0
            ? `Most frequently matched keyword topic: ${complaints[0].label}.`
            : 'No high-frequency complaint keywords were detected in this small sample.',
        ],
        improvements: [
          'Connect TruthTrace to the planned FastAPI endpoint for full text clustering.',
          'Review flagged entries manually before drawing final product decisions.',
        ],
      },
    };

    const report: AnalysisReport = {
      id: `rep-${Date.now().toString(36)}`,
      productId,
      productName: product.name,
      category: product.category,
      title: `Uploaded Batch Summary — ${product.name}`,
      generatedDate: today,
      totalReviews,
      suspiciousCount,
      dominantSentiment,
      averageRating,
      summary: `Simulated report created from ${payload.fileName} (${totalReviews} reviews parsed client-side).`,
    };

    return { product, reviews: generatedReviews, report };
  },
};
