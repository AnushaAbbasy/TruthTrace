import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '../context/AppContext';
import { ComplaintItem } from '../data/types';
import { formatNumber } from '../utils/formatters';

interface ComplaintsBarChartProps {
  data: ComplaintItem[];
  height?: number;
}

export function ComplaintsBarChart({ data, height = 240 }: ComplaintsBarChartProps) {
  const { resolvedTheme } = useAppContext();
  const isDark = resolvedTheme === 'dark';

  const barColor = isDark ? '#3b82f6' : '#0f172a';
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisTick = isDark ? '#cbd5e1' : '#334155';

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={145}
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisTick, fontSize: 12 }}
          />
          <Tooltip
            formatter={(value) => [
              formatNumber(Number(Array.isArray(value) ? value[0] : value ?? 0)),
              'Mentions',
            ]}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '0.5rem',
              color: isDark ? '#f8fafc' : '#0f172a',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
            cursor={{ fill: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(15,23,42,0.04)' }}
          />
          <Bar dataKey="count" fill={barColor} radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
