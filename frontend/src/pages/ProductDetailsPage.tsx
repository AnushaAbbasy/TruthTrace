import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Printer,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { ComplaintsBarChart } from '../components/ComplaintsBarChart';
import { EmptyState } from '../components/EmptyState';
import { SentimentDonutChart } from '../components/SentimentDonutChart';
import { SuspiciousStatusBadge } from '../components/StatusIndicator';
import { useAppContext } from '../context/AppContext';
import { formatDate, formatNumber, formatPercent } from '../utils/formatters';

export function ProductDetailsPage() {
  const { productId } = useParams<{ productId: string }>();
  const { products, reviews, pushToast } = useAppContext();

  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <div className="space-y-4">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <EmptyState
          icon={AlertTriangle}
          title="Product analysis not found"
          description="The requested product report may have been removed or the URL is invalid."
        />
      </div>
    );
  }

  const flaggedReviews = reviews.filter(
    (r) => r.productId === product.id && r.suspiciousStatus === 'potentially_suspicious'
  );
  const suspiciousPct = product.totalReviews
    ? (product.suspiciousCount / product.totalReviews) * 100
    : 0;

  const handleDownloadPdf = () => {
    pushToast({
      type: 'info',
      title: 'Preparing printable PDF report',
      description: 'Use "Save as PDF" in the print dialog to export this analysis.',
    });
    window.setTimeout(() => window.print(), 180);
  };

  return (
    <div className="space-y-6 print-container">
      {/* Top breadcrumb & print button */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to={`/reviews?product=${encodeURIComponent(product.id)}`}
            className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Explore All Reviews
          </Link>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Product Overview header */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {product.category} <span aria-hidden="true">·</span> SKU{' '}
              <span className="font-mono">{product.sku}</span> <span aria-hidden="true">·</span>{' '}
              Analyzed {formatDate(product.analysisDate)}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {product.name}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-6 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-8 shrink-0">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Average Rating</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                {product.averageRating.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Reviews Analyzed</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatNumber(product.totalReviews)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Potentially Suspicious</p>
              <p className="mt-1 text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                {formatPercent(suspiciousPct)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sentiment Analysis + Common Complaints */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Sentiment Analysis
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Distribution of positive, neutral, and negative customer feedback
          </p>
          <div className="mt-5">
            <SentimentDonutChart
              positive={product.sentimentDistribution.positive}
              neutral={product.sentimentDistribution.neutral}
              negative={product.sentimentDistribution.negative}
              height={220}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 lg:col-span-7 flex flex-col">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Common Complaints
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Frequency of recurring customer complaint themes
            </p>
          </div>
          <div className="mt-5 flex-1">
            <ComplaintsBarChart data={product.complaints} height={240} />
          </div>
        </div>
      </section>

      {/* Suspicious Review Detection */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Suspicious Review Detection
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Flagged entries are marked as <strong>Potentially Suspicious</strong> for manual inspection—never as confirmed fake reviews.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-lg font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              {formatNumber(product.suspiciousCount)} flagged ({formatPercent(suspiciousPct)})
            </p>
          </div>
        </div>

        {flaggedReviews.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No individual review samples flagged in the current preview subset for this product.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {flaggedReviews.map((review) => (
              <div key={review.id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {review.reviewerName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {review.rating}.0
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDate(review.date)}
                    </span>
                  </div>
                  <SuspiciousStatusBadge status={review.suspiciousStatus} />
                </div>

                <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {review.title}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>

                {review.flagReason && (
                  <p className="mt-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/35 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-amber-900/60">
                    <span className="font-semibold">Why this was flagged:</span> {review.flagReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Positive & Negative Feedback */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2">
            <ThumbsUp className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Positive Feedback
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Features customers appreciate most
          </p>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {product.positiveFeedback.map((item) => (
              <div key={item.theme} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.theme}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {formatNumber(item.mentions)} mentions
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2">
            <ThumbsDown className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Negative Feedback
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Issues customers dislike most
          </p>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {product.negativeFeedback.map((item) => (
              <div key={item.theme} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.theme}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {formatNumber(item.mentions)} mentions
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Reliability Insights */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Product Reliability Insights
          </h2>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
            {product.reliabilityInsights.summary}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-100 dark:border-slate-800 pt-5 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Key Strengths</h3>
            <ul className="mt-3 space-y-2">
              {product.reliabilityInsights.strengths.map((point) => (
                <li key={point} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Key Weaknesses</h3>
            <ul className="mt-3 space-y-2">
              {product.reliabilityInsights.weaknesses.map((point) => (
                <li key={point} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Areas Requiring Improvement
            </h3>
            <ul className="mt-3 space-y-2 list-disc pl-4">
              {product.reliabilityInsights.improvements.map((point) => (
                <li key={point} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
