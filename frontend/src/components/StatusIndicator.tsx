import { AlertTriangle, CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { SentimentLabel, SuspiciousStatus } from '../data/types';

/**
 * Accessible sentiment label pairing semantic color with an explicit icon and text label.
 */
export function SentimentLabelText({ sentiment }: { sentiment: SentimentLabel }) {
  if (sentiment === 'positive') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        Positive
      </span>
    );
  }
  if (sentiment === 'negative') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Negative
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
      <MinusCircle className="h-3.5 w-3.5 shrink-0" />
      Neutral
    </span>
  );
}

/**
 * Always frames flagged reviews carefully as "Potentially Suspicious", never confirmed fake.
 */
export function SuspiciousStatusBadge({ status }: { status: SuspiciousStatus }) {
  if (status === 'potentially_suspicious') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300 ring-1 ring-inset ring-amber-200 dark:ring-amber-800/70 whitespace-nowrap">
        <AlertTriangle className="h-3 w-3 shrink-0" />
        Potentially Suspicious
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
      Standard
    </span>
  );
}

/**
 * Compact category badge used strictly in Review Explorer where the user requested badges to distinguish review categories.
 */
export function SentimentCategoryBadge({ sentiment }: { sentiment: SentimentLabel }) {
  const styles: Record<SentimentLabel, string> = {
    positive:
      'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70',
    neutral:
      'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    negative:
      'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/70',
  };

  const labels: Record<SentimentLabel, string> = {
    positive: 'Positive',
    neutral: 'Neutral',
    negative: 'Negative',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${styles[sentiment]}`}
    >
      {labels[sentiment]}
    </span>
  );
}
