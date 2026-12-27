import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '../context/AppContext';
import { TrendPoint } from '../data/types';
import { formatNumber } from '../utils/formatters';

interface TrendsLineChartProps {
  data: TrendPoint[];
  height?: number;
}

export function TrendsLineChart({ data, height = 280 }: TrendsLineChartProps) {
  const { resolvedTheme } = useAppContext();
  const isDark = resolvedTheme === 'dark';

  const positiveStroke = isDark ? '#3b82f6' : '#2563eb';
  const neutralStroke = isDark ? '#94a3b8' : '#64748b';
  const negativeStroke = isDark ? '#fb7185' : '#0f172a';
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisTick = isDark ? '#94a3b8' : '#64748b';

  return (
    <div>
      <div className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: axisTick, fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: axisTick, fontSize: 12 }}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              formatter={(value, name) => {
                const raw = Array.isArray(value) ? value[0] : value;
                const label = typeof name === 'string' && name.length > 0
                  ? name.charAt(0).toUpperCase() + name.slice(1)
                  : String(name ?? '');
                return [formatNumber(Number(raw ?? 0)), label];
              }}
              contentStyle={{
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
                borderRadius: '0.5rem',
                color: isDark ? '#f8fafc' : '#0f172a',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
            />
            <Line
              type="monotone"
              dataKey="positive"
              name="Positive"
              stroke={positiveStroke}
              strokeWidth={2.25}
              dot={{ r: 3, fill: positiveStroke, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="neutral"
              name="Neutral"
              stroke={neutralStroke}
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={{ r: 2.5, fill: neutralStroke, strokeWidth: 0 }}
              activeDot={{ r: 4.5 }}
            />
            <Line
              type="monotone"
              dataKey="negative"
              name="Negative"
              stroke={negativeStroke}
              strokeWidth={2}
              dot={{ r: 3, fill: negativeStroke, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Inline series legend */}
      <div className="mt-3 flex flex-wrap items-center gap-5 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: positiveStroke }} />
          Positive
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="h-0.5 w-4 rounded-full border-t-2 border-dashed"
            style={{ borderColor: neutralStroke }}
          />
          Neutral
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: negativeStroke }} />
          Negative
        </span>
      </div>
    </div>
  );
}
