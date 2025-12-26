import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../config/colors.js';

const ThroughputChart = ({ data }) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Format date for display (show just month/day)
  const chartData = data.map(item => ({
    ...item,
    displayDate: new Date(item.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }));

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
          <XAxis
            dataKey="displayDate"
            tick={{ fill: colors.textSecondary, fontSize: 11 }}
            axisLine={{ stroke: colors.border }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: colors.textSecondary, fontSize: 12 }}
            axisLine={{ stroke: colors.border }}
            allowDecimals={false}
            label={{
              value: 'Tasks Completed',
              angle: -90,
              position: 'insideLeft',
              fill: colors.textSecondary,
              fontSize: 12
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 8
            }}
            labelFormatter={(label) => `Date: ${label}`}
            formatter={(value) => [value, 'Completed']}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke={colors.status.DONE}
            strokeWidth={2}
            dot={{ fill: colors.status.DONE, strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: colors.status.DONE }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ThroughputChart;
