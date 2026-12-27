import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  MessageSquareText,
  Package,
  RefreshCw,
  Star,
  ThumbsUp,
  UploadCloud,
} from 'lucide-react';
import { ComplaintsBarChart } from '../components/ComplaintsBarChart';
import { SentimentDonutChart } from '../components/SentimentDonutChart';
import { StatCard } from '../components/StatCard';
import { SentimentLabelText } from '../components/StatusIndicator';
import { TrendsLineChart } from '../components/TrendsLineChart';
import { useAppContext } from '../context/AppContext';
import { GLOBAL_COMPLAINTS } from '../data/mockData';
import { formatDate, formatNumber, formatPercent } from '../utils/formatters';

export function DashboardPage() {
  const { loading, error, products, trends, userProfile, reloadData } = useAppContext();

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-80 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 lg:col-span-4" />
          <div className="h-80 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 lg:col-span-8" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-600 dark:text-rose-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
          Could not load dashboard data
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{error}</p>
        <button
          type="button"
          onClick={reloadData}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const totalProducts = products.length;
  const totalReviews = products.reduce((sum, p) => sum + p.totalReviews, 0);
  const totalPositive = products.reduce((sum, p) => sum + p.sentimentDistribution.positive, 0);
  const totalNeutral = products.reduce((sum, p) => sum + p.sentimentDistribution.neutral, 0);
  const totalNegative = products.reduce((sum, p) => sum + p.sentimentDistribution.negative, 0);
  const totalSuspicious = products.reduce((sum, p) => sum + p.suspiciousCount, 0);

  const positiveRate = totalReviews ? (totalPositive / totalReviews) * 100 : 0;
  const suspiciousRate = totalReviews ? (totalSuspicious / totalReviews) * 100 : 0;
  const firstName = userProfile.name.split(' ')[0];

  // Aggregate complaints across all analyzed products so newly added CSV analyses update the list.
  const complaintMap = new Map<string, number>();
  GLOBAL_COMPLAINTS.forEach((c) => complaintMap.set(c.label, 0));
  products.forEach((p) => {
    p.complaints.forEach((c) => {
      complaintMap.set(c.label, (complaintMap.get(c.label) ?? 0) + c.count);
    });
  });
  const totalComplaintMentions = Array.from(complaintMap.values()).reduce((a, b) => a + b, 0);
  const aggregatedComplaints = Array.from(complaintMap.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: totalComplaintMentions ? (count / totalComplaintMentions) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const recentProducts = [...products]
    .sort((a, b) => b.analysisDate.localeCompare(a.analysisDate))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Understand the truth behind customer reviews.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Analyze New Product
        </Link>
      </section>

      {/* Statistics cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Products Analyzed"
          value={formatNumber(totalProducts)}
          trend="+2 this month"
          trendDirection="up"
          icon={Package}
        />
        <StatCard
          label="Total Reviews Processed"
          value={formatNumber(totalReviews)}
          trend="+14.8%"
          trendDirection="up"
          helperText="vs last 30 days"
          icon={MessageSquareText}
        />
        <StatCard
          label="Positive Reviews"
          value={formatNumber(totalPositive)}
          trend={formatPercent(positiveRate)}
          trendDirection="up"
          helperText="of total"
          icon={ThumbsUp}
        />
        <StatCard
          label="Suspicious Reviews Detected"
          value={formatNumber(totalSuspicious)}
          trend={formatPercent(suspiciousRate)}
          trendDirection="down"
          positiveTrendIsGood={false}
          helperText="flagged rate"
          icon={AlertTriangle}
        />
      </section>

      {/* Sentiment Overview & Trends */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 lg:col-span-4 flex flex-col">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Sentiment Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Combined distribution across {formatNumber(totalReviews)} reviews
            </p>
          </div>
          <div className="mt-4 flex-1 flex flex-col justify-center">
            <SentimentDonutChart
              positive={totalPositive}
              neutral={totalNeutral}
              negative={totalNegative}
              height={210}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 lg:col-span-8 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Review Analysis Trends
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Monthly positive, neutral, and negative review volume (Jul–Dec 2026)
              </p>
            </div>
          </div>
          <div className="mt-5 flex-1">
            <TrendsLineChart data={trends} height={265} />
          </div>
        </div>
      </section>

      {/* Common Customer Complaints */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Common Customer Complaints
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Most frequently reported issue categories across analyzed products
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {formatNumber(totalComplaintMentions)} total mentions
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <ComplaintsBarChart data={aggregatedComplaints} height={220} />
          </div>
          <div className="lg:col-span-5 divide-y divide-slate-100 dark:divide-slate-800 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
            {aggregatedComplaints.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatNumber(item.count)}
                  </span>
                  <span className="w-12 text-right text-xs text-slate-500 dark:text-slate-400">
                    {formatPercent(item.percentage)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Product Analyses table */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Product Analyses
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest completed review audits across your catalog
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 whitespace-nowrap"
          >
            View all products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="px-6 py-3">Product Name</th>
                <th className="px-4 py-3 text-right">Total Reviews</th>
                <th className="px-4 py-3 text-right">Avg. Rating</th>
                <th className="px-4 py-3">Sentiment</th>
                <th className="px-4 py-3 text-right">Potentially Suspicious</th>
                <th className="px-4 py-3">Analysis Date</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentProducts.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-6 py-3.5">
                    <Link
                      to={`/products/${product.id}`}
                      className="font-medium text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {product.category}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {formatNumber(product.totalReviews)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    <span className="inline-flex items-center justify-end gap-1 font-medium text-slate-900 dark:text-white">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {product.averageRating.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <SentimentLabelText sentiment={product.dominantSentiment} />
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                    {formatNumber(product.suspiciousCount)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatDate(product.analysisDate)}
                  </td>
                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <Link
                      to={`/products/${product.id}`}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
