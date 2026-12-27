import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { formatNumber, formatPercent } from '../utils/formatters';

interface SentimentDonutChartProps {
  positive: number;
  neutral: number;
  negative: number;
  height?: number;
}

const COLORS = {
  positive: '#2563eb', // analytical blue
  neutral: '#94a3b8',  // calm cool slate
  negative: '#0f172a', // deep navy / slate contrast
};

const DARK_COLORS = {
  positive: '#3b82f6',
  neutral: '#64748b',
  negative: '#e11d48',
};

export function SentimentDonutChart({
  positive,
  neutral,
  negative,
  height = 220,
}: SentimentDonutChartProps) {
  const { resolvedTheme } = useAppContext();
  const isDark = resolvedTheme === 'dark';
  const palette = isDark ? DARK_COLORS : COLORS;

  const total = positive + neutral + negative;
  const data = [
    { name: 'Positive', value: positive, color: palette.positive },
    { name: 'Neutral', value: neutral, color: palette.neutral },
    { name: 'Negative', value: negative, color: palette.negative },
  ];

  const positivePct = total ? (positive / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="86%"
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => {
                const raw = Array.isArray(value) ? value[0] : value;
                const numeric = Number(raw ?? 0);
                const pct = total ? (numeric / total) * 100 : 0;
                return [`${formatNumber(numeric)} (${formatPercent(pct)})`, 'Reviews'];
              }}
              contentStyle={{
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
                borderRadius: '0.5rem',
                color: isDark ? '#f8fafc' : '#0f172a',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
              itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center KPI summary */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {formatPercent(positivePct)}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Positive share</span>
        </div>
      </div>

      {/* Clean horizontal legend below donut with exact counts & percentages */}
      <div className="mt-4 grid w-full grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
        {data.map((item) => {
          const pct = total ? (item.value / total) * 100 : 0;
          return (
            <div key={item.name} className="text-center">
              <div className="flex items-center justify-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {item.name}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatPercent(pct)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatNumber(item.value)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
