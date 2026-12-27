/**
 * Core domain types for TruthTrace.
 * Structured to match expected JSON payloads from a future Python FastAPI + MySQL backend.
 */

export type SentimentLabel = 'positive' | 'neutral' | 'negative';

export type SuspiciousStatus = 'normal' | 'potentially_suspicious';

export type ProductCategory =
  | 'Audio & Headphones'
  | 'Home Appliances'
  | 'Smart Wearables'
  | 'Computing Accessories'
  | 'Kitchen & Coffee'
  | 'Mobile Power';

export interface ComplaintItem {
  label: string;
  count: number;
  percentage: number;
}

export interface FeedbackTheme {
  theme: string;
  mentions: number;
  summary: string;
}

export interface ReliabilityInsights {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
}

export interface ReviewItem {
  id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  text: string;
  sentiment: SentimentLabel;
  suspiciousStatus: SuspiciousStatus;
  flagReason?: string;
  verifiedPurchase: boolean;
  date: string; // ISO YYYY-MM-DD
}

export interface ProductAnalysis {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  totalReviews: number;
  averageRating: number;
  sentimentDistribution: {
    positive: number; // count
    neutral: number;  // count
    negative: number; // count
  };
  dominantSentiment: SentimentLabel;
  suspiciousCount: number;
  analysisDate: string; // ISO YYYY-MM-DD
  complaints: ComplaintItem[];
  positiveFeedback: FeedbackTheme[];
  negativeFeedback: FeedbackTheme[];
  reliabilityInsights: ReliabilityInsights;
}

export interface TrendPoint {
  month: string;
  positive: number;
  neutral: number;
  negative: number;
}

export interface AnalysisReport {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  title: string;
  generatedDate: string; // ISO YYYY-MM-DD
  totalReviews: number;
  suspiciousCount: number;
  dominantSentiment: SentimentLabel;
  averageRating: number;
  summary: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  organization: string;
  avatarUrl: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  date: string;
  read: boolean;
  linkTo: string;
}

export interface NotificationPreferences {
  analysisComplete: boolean;
  suspiciousSpikeAlert: boolean;
  weeklyDigest: boolean;
  reportExportReady: boolean;
}

export interface ParsedCsvRow {
  rowNumber: number;
  reviewer: string;
  rating: number;
  title: string;
  text: string;
  date: string;
}

export interface CreateAnalysisPayload {
  productName: string;
  category: ProductCategory;
  fileName: string;
  rows: ParsedCsvRow[];
}
