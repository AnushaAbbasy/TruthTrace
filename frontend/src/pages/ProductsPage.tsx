import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Package, Search, Star, UploadCloud } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SentimentLabelText } from '../components/StatusIndicator';
import { useAppContext } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/mockData';
import { SentimentLabel } from '../data/types';
import { formatDate, formatNumber, formatPercent } from '../utils/formatters';

export function ProductsPage() {
  const { products, globalSearch } = useAppContext();
  const navigate = useNavigate();

  const [localSearch, setLocalSearch] = useState(globalSearch);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | SentimentLabel>('all');
  const [sortBy, setSortBy] = useState<'date' | 'rating' | 'reviews' | 'suspicious'>('date');

  const query = localSearch.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const result = products.filter((p) => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query);
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesSentiment = sentimentFilter === 'all' || p.dominantSentiment === sentimentFilter;
      return matchesQuery && matchesCategory && matchesSentiment;
    });

    return result.sort((a, b) => {
      if (sortBy === 'rating') return b.averageRating - a.averageRating;
      if (sortBy === 'reviews') return b.totalReviews - a.totalReviews;
      if (sortBy === 'suspicious') return b.suspiciousCount - a.suspiciousCount;
      return b.analysisDate.localeCompare(a.analysisDate);
    });
  }, [products, query, categoryFilter, sentimentFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Products
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse all analyzed products, compare review sentiment, and inspect reliability insights.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Analyze New Product
        </Link>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by product name, SKU, or category..."
            className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white md:col-span-3 focus:border-blue-600 focus:outline-none"
        >
          <option value="all">All categories</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={sentimentFilter}
          onChange={(e) => setSentimentFilter(e.target.value as 'all' | SentimentLabel)}
          aria-label="Filter by sentiment"
          className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white md:col-span-2 focus:border-blue-600 focus:outline-none"
        >
          <option value="all">All sentiments</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'date' | 'rating' | 'reviews' | 'suspicious')
          }
          aria-label="Sort products"
          className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white md:col-span-2 focus:border-blue-600 focus:outline-none"
        >
          <option value="date">Newest analyzed</option>
          <option value="rating">Highest rated</option>
          <option value="reviews">Most reviews</option>
          <option value="suspicious">Most flagged</option>
        </select>
      </div>

      {/* Results grid */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No matching products found"
          description="Try clearing your search term or switching category and sentiment filters."
          actionLabel="Reset filters"
          onAction={() => {
            setLocalSearch('');
            setCategoryFilter('all');
            setSentimentFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => {
            const positivePct = product.totalReviews
              ? (product.sentimentDistribution.positive / product.totalReviews) * 100
              : 0;
            const suspiciousPct = product.totalReviews
              ? (product.suspiciousCount / product.totalReviews) * 100
              : 0;

            return (
              <div
                key={product.id}
                onClick={() => navigate(`/products/${product.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/products/${product.id}`);
                  }
                }}
                className="group flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs transition-all hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {product.category} <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono">{product.sku}</span>
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400 truncate">
                      {product.name}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {product.averageRating.toFixed(1)}
                  </span>
                </div>

                {/* Progress bar showing positive / neutral / negative ratio */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span>Sentiment split</span>
                    <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                      {formatPercent(positivePct)} positive
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="bg-blue-600 dark:bg-blue-500"
                      style={{
                        width: `${(product.sentimentDistribution.positive / Math.max(1, product.totalReviews)) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-slate-400 dark:bg-slate-500"
                      style={{
                        width: `${(product.sentimentDistribution.neutral / Math.max(1, product.totalReviews)) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-slate-900 dark:bg-rose-500"
                      style={{
                        width: `${(product.sentimentDistribution.negative / Math.max(1, product.totalReviews)) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-3.5 text-xs">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Reviews</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-white tabular-nums">
                      {formatNumber(product.totalReviews)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Flagged</p>
                    <p className="mt-0.5 font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                      {formatNumber(product.suspiciousCount)} ({formatPercent(suspiciousPct)})
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Sentiment</p>
                    <div className="mt-0.5">
                      <SentimentLabelText sentiment={product.dominantSentiment} />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Analyzed {formatDate(product.analysisDate)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400">
                    Open report
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
