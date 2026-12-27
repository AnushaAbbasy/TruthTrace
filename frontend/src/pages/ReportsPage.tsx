import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileBarChart2, Star } from 'lucide-react';
import { SentimentLabelText } from '../components/StatusIndicator';
import { useAppContext } from '../context/AppContext';
import { AnalysisReport } from '../data/types';
import { formatDate, formatNumber } from '../utils/formatters';

export function ReportsPage() {
  const { reports, products, pushToast } = useAppContext();
  const [printReport, setPrintReport] = useState<AnalysisReport | null>(null);

  const handleDownloadPdf = (report: AnalysisReport) => {
    setPrintReport(report);
    pushToast({
      type: 'info',
      title: 'Exporting report as PDF',
      description: `Choose "Save as PDF" in the print dialog for "${report.title}".`,
    });
    window.setTimeout(() => {
      window.print();
    }, 200);
  };

  const activeProductForPrint = printReport
    ? products.find((p) => p.id === printReport.productId)
    : undefined;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Access previously generated product review summaries and export them as PDF reports.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {formatNumber(reports.length)} saved reports
        </span>
      </div>

      {/* Reports list */}
      <div className="no-print grid grid-cols-1 gap-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="flex flex-col gap-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between transition-colors hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-blue-300">
                <FileBarChart2 className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                  {report.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  {report.summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{report.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Generated {formatDate(report.generatedDate)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatNumber(report.totalReviews)} reviews</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {report.averageRating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 dark:text-amber-400 font-medium">
                    {formatNumber(report.suspiciousCount)} potentially suspicious
                  </span>
                  <span aria-hidden="true">·</span>
                  <SentimentLabelText sentiment={report.dominantSentiment} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to={`/products/${report.productId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                Open Report
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => handleDownloadPdf(report)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Dedicated clean print-only report view used when exporting PDF */}
      {printReport && (
        <div className="hidden print-only p-8 text-slate-900 bg-white">
          <div className="border-b border-slate-300 pb-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              TruthTrace Product Review Analysis Report
            </p>
            <h1 className="mt-1 text-2xl font-bold">{printReport.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {printReport.productName} · {printReport.category} · Generated{' '}
              {formatDate(printReport.generatedDate)}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-b border-slate-200 pb-6 text-sm">
            <div>
              <p className="text-slate-500">Total Reviews</p>
              <p className="text-xl font-bold">{formatNumber(printReport.totalReviews)}</p>
            </div>
            <div>
              <p className="text-slate-500">Average Rating</p>
              <p className="text-xl font-bold">{printReport.averageRating.toFixed(1)} / 5.0</p>
            </div>
            <div>
              <p className="text-slate-500">Potentially Suspicious</p>
              <p className="text-xl font-bold">{formatNumber(printReport.suspiciousCount)}</p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-base font-bold">Executive Summary</h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {activeProductForPrint?.reliabilityInsights.summary ?? printReport.summary}
            </p>
          </div>

          {activeProductForPrint && (
            <div className="mt-6 grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold">Common Complaints</h3>
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {activeProductForPrint.complaints.map((c) => (
                    <li key={c.label}>
                      {c.label}: {formatNumber(c.count)} mentions ({c.percentage}%)
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold">Key Strengths</h3>
                <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-4">
                  {activeProductForPrint.reliabilityInsights.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <p className="mt-10 border-t border-slate-200 pt-3 text-xs text-slate-500">
            Note: Flagged reviews are categorized as &ldquo;Potentially Suspicious&rdquo; based on pattern screening and require human review.
          </p>
        </div>
      )}
    </div>
  );
}
