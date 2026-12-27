import { LucideIcon, TrendingDown, TrendingUp } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  trend: string;
  trendDirection: 'up' | 'down' | 'neutral';
  positiveTrendIsGood?: boolean;
  icon: LucideIcon;
  helperText?: string;
}

export function StatCard({
  label,
  value,
  trend,
  trendDirection,
  positiveTrendIsGood = true,
  icon: Icon,
  helperText,
}: StatCardProps) {
  const isFavorable =
    trendDirection === 'neutral'
      ? null
      : (trendDirection === 'up' && positiveTrendIsGood) ||
        (trendDirection === 'down' && !positiveTrendIsGood);

  const trendColorClass =
    isFavorable === null
      ? 'text-slate-500 dark:text-slate-400'
      : isFavorable
      ? 'text-emerald-700 dark:text-emerald-400'
      : 'text-amber-700 dark:text-amber-400';

  return (
    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-blue-300">
          <Icon className="h-4 w-4" strokeWidth={1.85} />
        </div>
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
        {value}
      </p>

      <div className="mt-2.5 flex items-center gap-1.5 text-xs">
        {trendDirection === 'up' && (
          <TrendingUp className={`h-3.5 w-3.5 shrink-0 ${trendColorClass}`} />
        )}
        {trendDirection === 'down' && (
          <TrendingDown className={`h-3.5 w-3.5 shrink-0 ${trendColorClass}`} />
        )}
        <span className={`font-medium tabular-nums ${trendColorClass}`}>{trend}</span>
        {helperText && (
          <span className="text-slate-500 dark:text-slate-400 truncate">· {helperText}</span>
        )}
      </div>
    </div>
  );
}
