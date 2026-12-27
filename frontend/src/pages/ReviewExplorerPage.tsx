import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquareText, RotateCcw, Search, Star } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import {
  SentimentCategoryBadge,
  SuspiciousStatusBadge,
} from '../components/StatusIndicator';
import { useAppContext } from '../context/AppContext';
import { SentimentLabel, SuspiciousStatus } from '../data/types';
import { formatDate, formatNumber } from '../utils/formatters';

export function ReviewExplorerPage() {
  const { reviews, products, globalSearch } = useAppContext();
  const [searchParams] = useSearchParams();

  const [searchText, setSearchText] = useState(globalSearch);
  const [sentimentFilter, setSentimentFilter] = useState<'all' | SentimentLabel>('all');
  const [suspiciousFilter, setSuspiciousFilter] = useState<'all' | SuspiciousStatus>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>(
    searchParams.get('product') || 'all'
  );

  useEffect(() => {
    setSearchText(globalSearch);
  }, [globalSearch]);

  const filteredReviews = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return reviews.filter((review) => {
      const matchesQuery =
        !query ||
        review.text.toLowerCase().includes(query) ||
        review.title.toLowerCase().includes(query) ||
        review.productName.toLowerCase().includes(query) ||
        review.reviewerName.toLowerCase().includes(query);

      const matchesSentiment = sentimentFilter === 'all' || review.sentiment === sentimentFilter;
      const matchesSuspicious =
        suspiciousFilter === 'all' || review.suspiciousStatus === suspiciousFilter;
      const matchesRating = ratingFilter === 'all' || String(review.rating) === ratingFilter;
      const matchesProduct = productFilter === 'all' || review.productId === productFilter;

      return (
        matchesQuery &&
        matchesSentiment &&
        matchesSuspicious &&
        matchesRating &&
        matchesProduct
      );
    });
  }, [reviews, searchText, sentimentFilter, suspiciousFilter, ratingFilter, productFilter]);

  const hasActiveFilters =
    Boolean(searchText.trim()) ||
    sentimentFilter !== 'all' ||
    suspiciousFilter !== 'all' ||
    ratingFilter !== 'all' ||
    productFilter !== 'all';

  const resetFilters = () => {
    setSearchText('');
    setSentimentFilter('all');
    setSuspiciousFilter('all');
    setRatingFilter('all');
    setProductFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Review Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search and filter individual customer reviews by sentiment, suspicion status, rating, and product.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Showing {formatNumber(filteredReviews.length)} of {formatNumber(reviews.length)} reviews
        </span>
      </div>

      {/* Filters bar */}
      <div className="space-y-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search review text, title, or reviewer..."
              aria-label="Search review text"
              className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value as 'all' | SentimentLabel)}
            aria-label="Filter by sentiment"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white lg:col-span-2 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>

          <select
            value={suspiciousFilter}
            onChange={(e) => setSuspiciousFilter(e.target.value as 'all' | SuspiciousStatus)}
            aria-label="Filter by suspicious status"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white lg:col-span-2 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="potentially_suspicious">Potentially Suspicious</option>
            <option value="normal">Non-suspicious</option>
          </select>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter by star rating"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white lg:col-span-2 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>

          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            aria-label="Filter by product"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white lg:col-span-2 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Results table */}
      {filteredReviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews match your filters"
          description="Try broadening your search terms or clearing one of the active filter dropdowns."
          actionLabel="Clear filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3">Review</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-center">Rating</th>
                  <th className="px-4 py-3">Sentiment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredReviews.map((review) => (
                  <tr
                    key={review.id}
                    className="align-top transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                  >
                    <td className="px-6 py-4 max-w-lg">
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">
                        {review.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {review.text}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        By {review.reviewerName}
                        {review.verifiedPurchase ? ' · Verified purchase' : ' · Unverified'}
                      </p>
                      {review.flagReason && (
                        <p className="mt-1.5 text-[11px] text-amber-800 dark:text-amber-300">
                          Flag note: {review.flagReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Link
                        to={`/products/${review.productId}`}
                        className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                      >
                        {review.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {review.rating}.0
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <SentimentCategoryBadge sentiment={review.sentiment} />
                    </td>
                    <td className="px-4 py-4">
                      <SuspiciousStatusBadge status={review.suspiciousStatus} />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDate(review.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
